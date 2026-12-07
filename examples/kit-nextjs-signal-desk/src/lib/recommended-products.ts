import type { AccountAudience } from './auth';
import { readCatalogProductImages, readCatalogRecommendationTags } from './content-hub-catalog';
import type { Locale } from './content';
import { analyticsProfile, type Profile } from './profile';
import { findIndexedProducts } from './search';

type Decision = { audience: NonNullable<AccountAudience>; useCases: string[] };
type IndexedProduct = Awaited<ReturnType<typeof findIndexedProducts>>[number];

const limit = 6;
const tagPattern = /^[a-z]+(?:_[a-z]+)*$/;

export const isRecommendationExperience = (value: string) => /^[a-z0-9][a-z0-9_-]{0,99}$/i.test(value);

function readDecision(value: unknown, audience: NonNullable<AccountAudience>): Decision | undefined {
  if (!value || typeof value !== 'object' || !('schemaVersion' in value) || value.schemaVersion !== 1 ||
      !('audience' in value) || value.audience !== audience) return undefined;
  const useCases = 'useCases' in value ? value.useCases : [];
  if (!Array.isArray(useCases) || useCases.length > 8 ||
      !useCases.every(tag => typeof tag === 'string' && tagPattern.test(tag))) return undefined;
  return { audience, useCases: [...new Set(useCases)] };
}

async function getDecision(locale: Locale, experience: string, browserId: string,
  audience: NonNullable<AccountAudience>, profile: Profile) {
  const contextId = process.env.NEXT_PUBLIC_SITECORE_EDGE_CONTEXT_ID || process.env.SITECORE_EDGE_CONTEXT_ID;
  const site = process.env.NEXT_PUBLIC_DEFAULT_SITE_NAME;
  if (!contextId || !site || process.env.NEXT_PUBLIC_ENABLE_DEMO_ANALYTICS !== 'true' ||
      !isRecommendationExperience(experience) || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(browserId)) return undefined;
  const endpoint = new URL('https://edge-platform.sitecorecloud.io/v1/personalize/v2/callFlows');
  endpoint.searchParams.set('siteId', site);
  try {
    const { age_band } = analyticsProfile(profile);
    const response = await fetch(endpoint, {
      method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(2000),
      headers: { 'Content-Type': 'application/json', 'x-sitecore-contextid': contextId },
      body: JSON.stringify({
        browserId, friendlyId: experience, clientKey: '', pointOfSale: site, channel: 'WEB', currencyCode: 'USD',
        language: locale, params: { locale, shopper: { accountType: audience, workspace: profile.workspace, ageBand: age_band } },
      }),
    });
    return response.ok ? readDecision(await response.json(), audience) : undefined;
  } catch {
    return undefined;
  }
}

async function matchProducts(locale: Locale, products: IndexedProduct[], { audience, useCases }: Decision) {
  // The mixed crawler index has no product or recommendation facets. Search provides the product URL,
  // and the catalog owns audience and use-case tags. Join them by SKU before applying the carousel limit.
  const tags = await readCatalogRecommendationTags(locale).catch(() => undefined);
  return products.filter(({ sku }) => {
    const product = tags?.get(sku);
    return product?.audiences.includes(audience) &&
      (!useCases.length || product.useCases.some(tag => useCases.includes(tag)));
  });
}

async function recommendationCards(locale: Locale, products: IndexedProduct[]) {
  const cards = products.slice(0, limit);
  const missingImages = cards.filter(product => !product.imageSrc).map(({ sku }) => sku);
  const images = await readCatalogProductImages(locale, missingImages).catch(() => new Map<string, string>());
  return cards.map(({ sku, title, description, path, price, imageSrc }) => {
    const image = imageSrc || images.get(sku);
    return { sku, title, path, summary: description, price, image: image ? { src: image, alt: title } : undefined };
  });
}

export async function getRecommendationPreview(locale: Locale, decision: Decision) {
  const products = await findIndexedProducts(locale);
  return recommendationCards(locale, await matchProducts(locale, products, decision));
}

export async function getRecommendedProducts(locale: Locale, experience: string, browserId: string,
  audience: NonNullable<AccountAudience>, profile: Profile) {
  const [products, decision] = await Promise.all([
    findIndexedProducts(locale), getDecision(locale, experience, browserId, audience, profile),
  ]);
  const matches = decision && products.length ? await matchProducts(locale, products, decision) : [];
  const items = await recommendationCards(locale, matches.length ? matches : products);
  return { items, personalized: matches.length > 0 };
}
