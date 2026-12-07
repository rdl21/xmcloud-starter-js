import { cookies } from 'next/headers';
import { getAccount } from '../../lib/auth';
import { localizeProduct, productPath, products } from '../../lib/products';
import { getRecommendationPreview, getRecommendedProducts, isRecommendationExperience } from '../../lib/recommended-products';
import { readText } from '../../lib/sitecore';
import { CarouselTrack } from './CarouselTrack';
import type { DemoContentProps } from './DemoContent.props';
import { RecommendationBrowser } from './RecommendationBrowser';
import { ListingCard } from './Storefront';

function lookupNames(field: unknown) {
  const value = field && typeof field === 'object' && 'value' in field ? field.value : field;
  const items = Array.isArray(value) ? value : [value];
  return items.flatMap(item => {
    const name = typeof item === 'string' ? item : item?.name;
    return typeof name === 'string' && /^[a-z]+(?:_[a-z]+)*$/.test(name) ? [name] : [];
  });
}

export async function RecommendedProducts({ page, fields }: DemoContentProps) {
  const spanish = page.locale === 'es-ES';
  const locale = spanish ? 'es' : 'en';
  const recommended = spanish ? 'Productos recomendados' : 'Recommended products';
  const experience = readText(fields, 'PersonalizeFriendlyId', '').trim();
  const preview = page.mode.isEditing || page.mode.isPreview;

  if (preview) {
    const [audience] = lookupNames(fields?.PreviewAudience);
    const useCases = lookupNames(fields?.PreviewUseCases);
    const hasAudience = audience === 'consumer' || audience === 'business_buyer';
    const samples = hasAudience ? await getRecommendationPreview(locale, { audience, useCases })
      : products.map(product => {
        const sample = localizeProduct(product, locale);
        return { ...sample, path: productPath(sample.sku, sample.title) };
      });
    const cards = samples.map(product => <ListingCard key={product.sku} {...product} locale={locale} fields={undefined} />);
    return <section className="collection recommended-products">
      <h2>{recommended}</h2>
      {page.mode.isEditing && !isRecommendationExperience(experience) && <p className="panel">{spanish
        ? 'Selecciona un origen de datos e introduce el Friendly ID de la experiencia Headless.'
        : 'Select a datasource and enter the Headless experience Friendly ID.'}</p>}
      {cards.length > 1 ? <CarouselTrack spanish={spanish} label={recommended}>{cards}</CarouselTrack>
        : cards[0] ?? <p className="panel">{spanish
          ? 'No hay productos para la selección de vista previa.'
          : 'No products match the preview selection.'}</p>}
    </section>;
  }

  if (!isRecommendationExperience(experience)) return null;
  const account = await getAccount();
  if (!account) return null;
  const browserId = (await cookies()).get('sc_cid')?.value ?? '';
  const { items, personalized } = await getRecommendedProducts(locale, experience, browserId, account.audience, account.profile);
  const bootstrap = !browserId && <RecommendationBrowser />;
  if (!items.length) return bootstrap || null;
  const heading = personalized ? recommended : spanish ? 'Productos destacados' : 'Featured products';
  return <section className="collection recommended-products">
    {bootstrap}
    {personalized && <p className="personalized-content-label">{spanish ? 'Contenido personalizado' : 'Personalized content'}</p>}
    <h2>{heading}</h2>
    {items.length > 1 ? <CarouselTrack spanish={spanish} label={heading}>
      {items.map(item => <ListingCard key={item.sku} {...item} locale={locale} fields={undefined} />)}
    </CarouselTrack> : <ListingCard {...items[0]} locale={locale} fields={undefined} />}
  </section>;
}
