import { products, resolveProduct } from '../../lib/products';
import { readText } from '../../lib/sitecore';
import { ListingCard } from './Storefront';
import type { DemoContentProps } from './DemoContent.props';

export async function FeaturedProduct({ page, fields, params }: DemoContentProps & { params?: Record<string, string> }) {
  const locale = page.locale === 'es-ES' ? 'es' : 'en';
  const sku = (fields ? readText(fields, 'ProductSku', '') : params?.Product)?.trim().toUpperCase();
  const product = sku ? await resolveProduct(sku, locale).catch((error: unknown) => {
    console.error('Featured product lookup failed', error);
    return undefined;
  }) : undefined;
  if (!product) {
    return page.mode.isEditing ? <p className="panel">{locale === 'es'
      ? 'Introduce un SKU válido del catálogo en la pestaña Contenido.'
      : 'Enter a valid catalog SKU on the Content tab.'}</p> : null;
  }
  const localAsset = product.image ? undefined : products.find((fixture) => fixture.sku === product.sku)?.asset;
  return <ListingCard {...product} asset={product.asset ?? localAsset} locale={locale} fields={undefined} />;
}
