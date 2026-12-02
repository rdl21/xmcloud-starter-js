import type { MetadataRoute } from 'next';
import { locales, sitecoreLanguages, storefrontPaths, type Locale } from '../lib/content';
import { getGuideTree, readText } from '../lib/sitecore';
import { listProducts } from '../lib/products';

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = process.env.NEXT_PUBLIC_SITE_URL;
  if (!origin) return [];
  const routes = new Map<string, Set<Locale>>(
    storefrontPaths.map((path) => [path, new Set(locales)]),
  );
  const productUrls = new Map<string, Record<string, string>>();
  const catalog = await Promise.all(locales.map(async (locale) => ({ locale, products: await listProducts(locale) })));
  for (const { locale, products } of catalog) {
    for (const { sku, path } of products) {
      const languages = productUrls.get(sku) ?? {};
      languages[sitecoreLanguages[locale]] = new URL(`/${locale}/${path}`, origin).href;
      productUrls.set(sku, languages);
    }
  }
  const productPages = [...productUrls.values()].flatMap((languages) =>
    Object.values(languages).map((url) => ({ url, alternates: { languages } })));
  const localizedGuides = await Promise.all(locales.map(async (locale) => {
    const { categories, articles } = await getGuideTree(locale);
    return { locale, guides: [...categories, ...articles], articles };
  }));
  for (const { locale, guides } of localizedGuides) {
    for (const { path } of guides) {
      const languages = routes.get(path) ?? new Set<Locale>();
      languages.add(locale);
      routes.set(path, languages);
    }
  }
  const damOrigin = URL.parse(process.env.CONTENT_HUB_ORIGIN ?? '')?.origin;
  const documents = new Set(localizedGuides.flatMap(({ articles }) => articles.flatMap(({ fields }) =>
    worksheetUrls(readText(fields, 'Body', ''), damOrigin))));
  return [...productPages, ...[...routes].flatMap(([path, availableLocales]) => {
    const suffix = path ? '/' + path : '';
    const languages = Object.fromEntries([...availableLocales].map((locale) => [
      sitecoreLanguages[locale], new URL(`/${locale}${suffix}`, origin).href,
    ]));
    return Object.values(languages).map((url) => ({ url, alternates: { languages } }));
  }), ...[...documents].map((url) => ({ url }))];
}

function worksheetUrls(body: string, damOrigin?: string) {
  if (!damOrigin) return [];
  return [...body.matchAll(/<a\s+[^>]*>/gi)].flatMap(([anchor]) => {
    const href = anchor.match(/\shref\s*=\s*(["'])(.*?)\1/i)?.[2];
    if (!href) return [];
    const url = URL.parse(href.replaceAll('&amp;', '&'));
    if (url?.protocol !== 'https:' || url.origin !== damOrigin || url.username || url.password ||
      !/^\/api\/public\/content\/[a-z\d.-]+$/i.test(url.pathname)) return [];
    const type = anchor.match(/\stype\s*=\s*(["'])(.*?)\1/i)?.[2];
    if (type?.toLowerCase() !== 'application/pdf' && !url.pathname.toLowerCase().endsWith('.pdf')) return [];
    url.hash = '';
    return [url.href];
  });
}
