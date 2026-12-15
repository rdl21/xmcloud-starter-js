import { SearchService, type QuerySuggestionItem, type SearchDocument } from '@sitecore-content-sdk/search';
import { cache } from 'react';
import { sitecoreLanguages, type Locale } from './content';
import { readCatalogProductImages } from './content-hub-catalog';
import { listProducts, productPrice, productSku } from './products';
import { readMappedSearchField, type SearchConfiguration } from './search-configuration';
import { getGuides, readImage } from './sitecore';

type SearchMatchFields = {
  path: string;
  title: string;
  description: string;
  imageSrc?: string;
  href?: string;
};

export type SearchMatch = SearchMatchFields & (
  { kind: 'product'; sku: string; price?: number } | { kind: 'guide' | 'page' | 'pdf' }
);

export const searchPageSize = 10;
export const searchPreviewSize = 4;

export type SearchIndexMetrics = { indexId: string; pageSize: number; totalResults: number };

function suggestionTerms(items: QuerySuggestionItem[] | undefined, term: string, locale: Locale) {
  return [...new Set(items?.map(({ queryPlusText }) => queryPlusText?.trim())
    .filter((query) => query && query.toLocaleLowerCase(locale) !== term.toLocaleLowerCase(locale)))].slice(0, 4);
}

export async function findSearchSuggestions(locale: Locale, indexId: string, query: unknown) {
  const contextId = process.env.SITECORE_EDGE_CONTEXT_ID;
  const term = typeof query === 'string' ? query.trim().slice(0, 100) : '';
  if (!contextId || term.length < 2) return [];

  const service = new SearchService({ contextId });
  const response = await service.suggest(
    { searchIndexId: indexId, locale: sitecoreLanguages[locale], keyphrase: term },
    { cache: 'no-store', signal: AbortSignal.timeout(4000) },
  ).catch(() => undefined);
  return suggestionTerms(response?.querySuggestions, term, locale);
}

// Signal & Desk Storefront (5ae38244-b65b-48e2-bb0f-e0a47e9235f3) crawls products, guides, and pages.
// DAM Documents is the PDF push source. Recommendations use the crawl index's localized product URLs.
export const findIndexedProducts = cache(async (locale: Locale) => {
  const indexId = process.env.SITECORE_SEARCH_INDEX_ID;
  const index = indexId ? await searchSitecore(locale, '', false, indexId) : undefined;
  return (index?.results ?? []).filter((match): match is Extract<SearchMatch, { kind: 'product' }> =>
    match.kind === 'product');
});

export async function findMatches(locale: Locale, term: string, {
  preview = false, page = 1, kind, configuration,
}: { preview?: boolean; page?: number; kind?: SearchMatch['kind']; configuration?: SearchConfiguration } = {}) {
  if (preview && !term) return { results: [], suggestions: [], source: 'none' as const, page: 1, pageCount: 0 };
  const primaryIndexId = configuration?.indexId ?? process.env.SITECORE_SEARCH_INDEX_ID;
  const pushIndexId = process.env.SITECORE_SEARCH_DOCUMENTS_INDEX_ID;
  const documentsIndexId = configuration && primaryIndexId === pushIndexId ? undefined : pushIndexId;
  const documentsOnly = kind === 'pdf' && (!configuration || Boolean(documentsIndexId));
  const [primary, documents] = await Promise.all([
    !documentsOnly && primaryIndexId
      ? searchSitecore(locale, term, preview, primaryIndexId, false, configuration?.fields) : undefined,
    (!kind || documentsOnly) && documentsIndexId
      ? searchSitecore(locale, term, preview, documentsIndexId, true) : undefined,
  ]);
  if (configuration && (documentsOnly ? !documents : !primary)) {
    throw new Error('Search source unavailable or returned no results with usable titles and URLs');
  }
  const source = documentsOnly ? (documents ? 'sitecore' : 'none') : (primary ? 'sitecore' : 'storefront');
  const primaryMatches = documentsOnly ? [] : primary?.results ?? await searchStorefront(locale, term);
  const filtered = [
    ...primaryMatches.filter((match) =>
      (!documentsIndexId || match.kind !== 'pdf') && (!kind || match.kind === kind)),
    ...(documents?.results ?? []),
  ];
  const pageSize = preview ? searchPreviewSize : searchPageSize;
  const pageCount = Math.ceil(filtered.length / pageSize);
  const currentPage = Math.min(page, Math.max(1, pageCount));
  const offset = (currentPage - 1) * pageSize;
  const visible = filtered.slice(offset, offset + pageSize);
  const results = configuration?.showImages === false
    ? visible.map((match) => ({ ...match, imageSrc: undefined }))
    : await addProductImages(visible, locale);
  const indexId = documentsOnly ? documentsIndexId : primaryIndexId;
  const missingDocuments = !kind && documentsIndexId && !documents;
  const indexMetrics: SearchIndexMetrics | undefined = source === 'sitecore' && indexId &&
    (filtered.length > 0 || !missingDocuments) ? { indexId, pageSize, totalResults: filtered.length } : undefined;
  return { results, suggestions: primary?.suggestions ?? [], source, page: currentPage, pageCount, indexMetrics };
}

async function searchStorefront(locale: Locale, term: string) {
  const [guides, products] = await Promise.all([
    getGuides(locale),
    listProducts(locale).catch(() => {
      console.error('Unable to load products for storefront search');
      return [];
    }),
  ]);
  const productEntries = products.map(({ path, title, summary, sku, price, asset, image }) => ({
    path, title, description: summary, sku, price, kind: 'product' as const,
    imageSrc: image?.src ?? (asset && `/images/${asset}.webp`),
  }));
  const entries: SearchMatch[] = [...productEntries, ...guides.map(({ path, title, summary, fields }) => ({
    path, title, kind: 'guide' as const, description: summary, imageSrc: readImage(fields)?.src,
  }))];
  const words = term.toLocaleLowerCase(locale).split(/\s+/);
  return entries.filter((entry) => {
    const text = `${entry.title} ${entry.description} ${entry.kind === 'product' ? entry.sku : ''}`
      .toLocaleLowerCase(locale);
    return words.every((word) => text.includes(word));
  });
}

async function searchSitecore(
  locale: Locale, term: string, preview: boolean, searchIndexId: string,
  documentsOnly = false, fields?: SearchConfiguration['fields'],
) {
  const { SITECORE_EDGE_CONTEXT_ID: contextId, NEXT_PUBLIC_SITE_URL: siteUrl } = process.env;
  const origin = siteUrl && URL.parse(siteUrl)?.origin;
  if (!contextId || !origin) return undefined;
  const service = new SearchService({ contextId });
  const index = { searchIndexId, locale: sitecoreLanguages[locale] };
  const params = { ...index, ...(term && { keyphrase: term }) };
  const options = { cache: 'no-store' as const, signal: AbortSignal.timeout(4000) };
  let documents: SearchDocument[];
  let suggestions: string[] = [];
  try {
    const suggest = preview && !documentsOnly
      ? await service.suggest({ ...index, keyphrase: term }, options).catch(() => undefined) : undefined;
    suggestions = suggestionTerms(suggest?.querySuggestions, term, locale);
    if (suggest?.previewResults.length) {
      documents = suggest.previewResults;
    } else {
      const limit = preview ? searchPreviewSize : 100;
      const first = await service.search({ ...params, limit }, options);
      documents = [...first.results];
      // Result kinds are derived from URLs, so filter the index hits before slicing a UI page.
      while (!preview && documents.length < first.total) {
        const batch = await service.search({ ...params, limit, offset: documents.length }, options);
        if (!batch.results.length) break;
        documents.push(...batch.results);
      }
    }
    if (!documentsOnly && !fields && !documents.length) {
      if (!term) return undefined;
      // An empty locale index can return HTTP 200 before its first successful crawl.
      const readinessOptions = { next: { revalidate: 60 }, signal: AbortSignal.timeout(2500) };
      const { total } = await service.search({ ...index, limit: 1 }, readinessOptions);
      if (total === 0) return undefined;
    }
  } catch (error) {
    const response = error && typeof error === 'object' && 'response' in error ? error.response : undefined;
    const status = response && typeof response === 'object' && 'status' in response ? response.status : undefined;
    console.error('SitecoreAI Search is unavailable', {
      searchIndexId, locale: index.locale, status, reason: error instanceof Error ? error.message : undefined,
    });
    return undefined;
  }

  const matches = new Map<string, SearchMatch>();
  for (const document of documents) {
    if (documentsOnly && document.mime_type !== 'application/pdf') continue;
    const match = readIndexedMatch(document, origin, locale, fields);
    if (match && (!documentsOnly || match.kind === 'pdf')) {
      const key = match.href ?? match.path;
      if (!matches.has(key)) matches.set(key, match);
    }
  }
  if (fields && documents.length && !matches.size) return undefined;
  const results = [...matches.values()];
  return { results, suggestions };
}

async function addProductImages(matches: SearchMatch[], locale: Locale) {
  const missing = matches.flatMap(match => match.kind === 'product' && !match.imageSrc ? [match.sku] : []);
  try {
    const images = await readCatalogProductImages(locale, missing);
    return matches.map(match => match.kind === 'product' && !match.imageSrc
      ? { ...match, imageSrc: images.get(match.sku) } : match);
  } catch (error) {
    console.warn('Unable to load DAM previews for Search', error instanceof Error ? error.message : '');
    return matches;
  }
}

function readIndexedMatch(
  document: SearchDocument, origin: string, locale: Locale, mapping?: SearchConfiguration['fields'],
): SearchMatch | undefined {
  const title = mapping ? readMappedSearchField(document, mapping.title) : document.title;
  const description = mapping ? readMappedSearchField(document, mapping.description) : document.description;
  const image = mapping ? readMappedSearchField(document, mapping.images) : document.image_url;
  const urlValue = mapping?.link ? readMappedSearchField(document, mapping.link) : document.sc_url ?? document.url;
  if (typeof title !== 'string' || !title.trim() || typeof urlValue !== 'string' || !urlValue.trim()) return;
  const url = URL.parse(urlValue, origin);
  if (!url || (url.protocol !== 'https:' && url.protocol !== 'http:') || url.username || url.password) return;
  const imageUrl = typeof image === 'string' && image.trim() ? URL.parse(image, origin) : null;
  const fields = { title: title.trim(), description: typeof description === 'string' ? description : '',
    imageSrc: imageUrl?.protocol === 'https:' && !imageUrl.username && !imageUrl.password ? imageUrl.href : undefined };
  const damOrigin = URL.parse(process.env.CONTENT_HUB_ORIGIN ?? '')?.origin;
  if (url.protocol === 'https:' && url.origin === damOrigin && /^\/api\/public\/content\/[a-z\d.-]+$/i.test(url.pathname)) {
    return { ...fields, kind: 'pdf', path: url.href };
  }
  if (mapping && (document.mime_type === 'application/pdf' || /\.pdf$/i.test(url.pathname))) {
    return { ...fields, kind: 'pdf', path: url.href };
  }
  const [, language, ...segments] = url.pathname.replace(/\/$/, '').split('/');
  if (url.origin !== origin || language !== locale) {
    return mapping ? { ...fields, kind: 'page', path: url.href, href: url.href } : undefined;
  }
  const destination = mapping ? { ...fields, href: url.pathname + url.search + url.hash } : fields;
  const path = segments.join('/');
  const sku = productSku(path);
  if (sku) return { ...destination, kind: 'product', path, sku, price: productPrice(sku) };
  return { ...destination, kind: path.startsWith('resources/') && segments.length >= 3 ? 'guide' : 'page', path };
}
