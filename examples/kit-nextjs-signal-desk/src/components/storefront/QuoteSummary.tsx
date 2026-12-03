import { copy, formatPrice, type Locale } from '../../lib/content';
import { CartProductThumbnail, type CartProductLine } from './CartDetails';
import { NavigationLink } from './NavigationLink';

export function QuoteSummary({ locale, lines, total, isPreview }: {
  locale: Locale; lines: CartProductLine[]; total: number; isPreview: boolean;
}) {
  const t = copy[locale];
  const hasSubtotal = lines.every(({ product }) => product?.price !== undefined);

  return (
    <section className="quote-summary" aria-labelledby="quote-items-title">
      <div className="quote-summary-header">
        <h2 id="quote-items-title">{t.quoteItems}</h2>
        {!isPreview && <NavigationLink className="cart-shop-link" href={`/${locale}/cart`}>{t.editCart}</NavigationLink>}
      </div>
      <ul className="quote-lines">
        {lines.map(({ sku, count, product }) => {
          const price = product?.price;
          return (
            <li className="quote-line" key={sku}>
              <CartProductThumbnail product={product} sizes="(max-width: 420px) 56px, 76px" />
              <div className="quote-line-description">
                <h3>{product && !isPreview
                  ? <NavigationLink href={`/${locale}/${product.path}`}>{product.title}</NavigationLink>
                  : product?.title ?? sku}</h3>
                <p>{t.quantity} {count}</p>
              </div>
              {price !== undefined
                ? <strong className="quote-line-total">{formatPrice(locale, price * count)}</strong>
                : <span className="quote-line-status">{t.itemUnavailable}</span>}
            </li>
          );
        })}
      </ul>
      {hasSubtotal && <dl className="quote-subtotal">
        <dt>{t.estimatedSubtotal}</dt><dd>{formatPrice(locale, total)}</dd>
      </dl>}
    </section>
  );
}
