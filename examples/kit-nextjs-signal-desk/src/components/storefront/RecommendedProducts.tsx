import { Text } from '@sitecore-content-sdk/nextjs';
import { cookies } from 'next/headers';
import { getAccount } from '../../lib/auth';
import { localizeProduct, productPath, products } from '../../lib/products';
import { getRecommendationPreview, getRecommendedProducts, isRecommendationExperience } from '../../lib/recommended-products';
import { readEditableText, readText } from '../../lib/sitecore';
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
  const editing = page.mode.isEditing;
  const preview = editing || page.mode.isPreview;
  const headingField = readEditableText(fields, 'Heading');
  const headingText = headingField?.value.trim();
  const subheadingField = readEditableText(fields, 'Subheading');
  const subheading = subheadingField && (editing || subheadingField.value.trim()) &&
    <Text field={subheadingField} tag="p" className="recommendation-subheading" editable={editing} />;

  if (preview) {
    const [audience] = lookupNames(fields?.PreviewAudience);
    const useCases = lookupNames(fields?.PreviewUseCases);
    const hasAudience = audience === 'consumer' || audience === 'business_buyer';
    const matches = hasAudience ? await getRecommendationPreview(locale, { audience, useCases }) : [];
    const showSamples = !hasAudience || (editing && !matches.length);
    const previewProducts = showSamples ? products.map(product => {
      const sample = localizeProduct(product, locale);
      return { ...sample, path: productPath(sample.sku, sample.title) };
    }) : matches;
    const cards = previewProducts.map(product =>
      <ListingCard key={product.sku} {...product} locale={locale} fields={undefined} />);
    const heading = headingText || recommended;
    return <section className="collection recommended-products">
      {editing && headingField ? <Text field={headingField} tag="h2" /> : <h2>{heading}</h2>}
      {subheading}
      {editing && !isRecommendationExperience(experience) && <p className="panel">{spanish
        ? 'Selecciona un origen de datos e introduce el Friendly ID de la experiencia Headless.'
        : 'Select a datasource and enter the Headless experience Friendly ID.'}</p>}
      {hasAudience && !matches.length && <p className="panel">
        {spanish ? 'No hay productos para la selección de vista previa.' : 'No products match the preview selection.'}
        {editing && (spanish ? ' Se muestran productos de ejemplo.' : ' Showing sample products.')}
      </p>}
      {cards.length > 1 ? <CarouselTrack spanish={spanish} label={heading}>{cards}</CarouselTrack>
        : cards[0]}
    </section>;
  }

  if (!isRecommendationExperience(experience)) return null;
  const account = await getAccount();
  if (!account) return null;
  const browserId = (await cookies()).get('sc_cid')?.value ?? '';
  if (!browserId) return <RecommendationBrowser />;
  const items = await getRecommendedProducts(locale, experience, browserId, account.audience, account.profile);
  if (!items.length) return null;
  const heading = headingText || recommended;
  return <section className="collection recommended-products">
    <p className="personalized-content-label">{spanish ? 'Contenido personalizado' : 'Personalized content'}</p>
    <h2>{heading}</h2>
    {subheading}
    {items.length > 1 ? <CarouselTrack spanish={spanish} label={heading}>
      {items.map(item => <ListingCard key={item.sku} {...item} locale={locale} fields={undefined} />)}
    </CarouselTrack> : <ListingCard {...items[0]} locale={locale} fields={undefined} />}
  </section>;
}
