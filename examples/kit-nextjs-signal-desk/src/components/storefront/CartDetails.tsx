import { editCart } from '../../app/[locale]/actions';
import { copy, formatPrice, type Locale } from '../../lib/content';
import { demoCartAbandonmentEnabled } from '../../lib/cart-events';
import type { resolveProduct } from '../../lib/products';
import { NavigationLink } from './NavigationLink';
import { CartAbandonmentDemo, CartAbandonmentFeedback } from './CartAbandonmentDemo';
import { PendingButton } from './PendingButton';
import { QuantitySelect } from './QuantitySelect';
import { Asset, CartIcon } from './Storefront';

export type CartProductLine = {
  sku: string;
  count: number;
  product: Awaited<ReturnType<typeof resolveProduct>>;
};

export function CartProductThumbnail({ product, sizes }: { product: CartProductLine['product']; sizes: string }) {
  return <div className="cart-thumbnail" aria-hidden="true">
    {product?.asset || product?.image
      ? <Asset fields={undefined} kind={product.asset} image={product.image} sizes={sizes} />
      : <CartIcon />}
  </div>;
}

export function CartDetails({ locale, lines, total, businessBuyer, stockShortage, showStockMessage, abandonmentStatus, demoCartId }: {
  locale: Locale; lines: (CartProductLine & { maxQuantity: number })[]; total: number;
  businessBuyer: boolean; stockShortage: boolean; showStockMessage: boolean;
  abandonmentStatus?: string | string[];
  demoCartId?: string | string[];
}) {
  const t = copy[locale];
  const shop = `/${locale}/shop`;

  return (
    <section className="cart-details">
      <div className="cart-heading">
        <h1>{t.cart}</h1>
        {lines.length > 0 && <NavigationLink className="cart-shop-link" href={shop}>{t.continueShopping}</NavigationLink>}
      </div>
      {showStockMessage && <p className="cart-notice" role="status">{businessBuyer ? t.quoteStockNotice : t.stockChanged}</p>}
      {lines.length ? <div className="cart-layout">
        <ul className="cart-lines">
          {lines.map(({ sku, count, maxQuantity, product }) => {
            const title = product?.title ?? sku;
            const price = product?.price;
            return (
              <li className="cart-line" key={sku}>
                <CartProductThumbnail product={product} sizes="(max-width: 420px) 64px, 112px" />
                <div className="cart-item">
                  <h2>{product ? <NavigationLink href={`/${locale}/${product.path}`}>{title}</NavigationLink> : title}</h2>
                  <p>{price === undefined ? t.itemUnavailable : `${formatPrice(locale, price)} ${t.unitPrice}`}</p>
                  <div className="cart-item-actions">
                    {price !== undefined && maxQuantity > 0 ? (
                      <form className="cart-quantity" action={editCart.bind(null, locale, 'update', sku, undefined)}>
                        <QuantitySelect label={t.quantity} value={count} max={maxQuantity} />
                        <PendingButton className="cart-update" aria-label={`${t.updateQuantity} ${title}`}>{t.updateQuantity}</PendingButton>
                      </form>
                    ) : <span>{t.quantity} {count}</span>}
                    <form action={editCart.bind(null, locale, 'remove', sku, undefined)}>
                      <PendingButton className="cart-remove" aria-label={`${t.remove} ${title}`}>{t.remove}</PendingButton>
                    </form>
                  </div>
                </div>
                {price !== undefined && <strong className="cart-line-total">{formatPrice(locale, price * count)}</strong>}
              </li>
            );
          })}
        </ul>
        <aside className="cart-summary">
          <h2>{t.orderSummary}</h2>
          <dl><dt>{businessBuyer ? t.estimatedSubtotal : t.total}</dt><dd>{formatPrice(locale, total)}</dd></dl>
          {(businessBuyer || !stockShortage) && <NavigationLink className="button cart-checkout"
            href={`/${locale}/${businessBuyer ? 'quote' : 'checkout'}`}>{businessBuyer ? t.quote : t.checkout}</NavigationLink>}
          {demoCartAbandonmentEnabled && <CartAbandonmentDemo locale={locale} status={abandonmentStatus} />}
        </aside>
      </div> : (
        <div className="cart-empty">
          <CartIcon />
          {demoCartAbandonmentEnabled && <CartAbandonmentFeedback locale={locale} status={abandonmentStatus} cartId={demoCartId} />}
          <p>{t.empty}</p>
          <NavigationLink className="button cart-checkout" href={shop}>{t.continueShopping}</NavigationLink>
        </div>
      )}
    </section>
  );
}
