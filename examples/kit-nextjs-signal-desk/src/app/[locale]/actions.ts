'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { randomInt, randomUUID } from 'node:crypto';
import { getAccount } from '../../lib/auth';
import { cartCookie, maxCartQuantity, parseCart, parseQuantity, quoteCartKey } from '../../lib/cart';
import { cartEventReporter, demoCartAbandonmentEnabled } from '../../lib/cart-events';
import { isLocale } from '../../lib/content';
import { listProducts, productPrice, resolveProduct } from '../../lib/products';
import { availableStock, completeStockCheckout } from '../../lib/demo-inventory';

export async function editCart(
  locale: string, operation: 'add' | 'update' | 'remove' | 'complete',
  sku: string | undefined, checkoutRevision: string | undefined, data: FormData,
) {
  if (!isLocale(locale)) return;
  const jar = await cookies();
  const { items: cart, revision } = parseCart(jar.get(cartCookie)?.value);
  const reportCart = cartEventReporter(jar.get('sc_cid')?.value, locale);
  if (operation === 'complete') {
    if (!checkoutRevision || (revision && revision !== checkoutRevision)) redirect(`/${locale}/cart`);
    const lines = Object.entries(cart).map(([sku, quantity]) => ({ sku, quantity }));
    if (!lines.length) redirect(`/${locale}/cart`);
    const catalog = await listProducts(locale);
    const catalogBySku = new Map(catalog.map(product => [product.sku, product]));
    const orderLines = lines.flatMap(({ sku, quantity }) => {
      const product = catalogBySku.get(sku);
      return product?.price === undefined ? [] : [{ sku, quantity, title: product.title, price: product.price }];
    });
    if (orderLines.length !== lines.length) redirect(`/${locale}/cart?stock=1`);
    if (!completeStockCheckout(checkoutRevision, lines)) redirect(`/${locale}/cart?stock=1`);
    jar.delete(cartCookie);
    await reportCart?.({ type: 'checkout', reference: checkoutRevision, lines: orderLines });
    redirect(`/${locale}/checkout?complete=1`);
  }
  if (operation === 'add' || operation === 'update') {
    if (operation === 'update' && (!sku || !cart[sku])) redirect(`/${locale}/cart`);
    const product = sku && await resolveProduct(sku, locale);
    if (!product || product.price === undefined) redirect(`/${locale}/cart?stock=1`);
    const selection = data.get('quantity');
    const selected = typeof selection === 'string' ? parseQuantity(selection) : 0;
    const quantity = operation === 'add' ? (cart[product.sku] ?? 0) + selected : selected;
    if (!selected || quantity > Math.min(availableStock(product.sku), maxCartQuantity)) {
      const path = operation === 'add' ? product.path : 'cart';
      redirect(`/${locale}/${path}?stock=1`);
    }
    cart[product.sku] = quantity;
    await reportCart?.({
      type: 'line', line: { sku: product.sku, title: product.title, price: product.price, quantity },
    });
  }
  if (operation === 'remove' && sku && cart[sku]) {
    delete cart[sku];
    if (reportCart) {
      const lines = await Promise.all(Object.entries(cart).map(async ([sku, quantity]) => {
        const product = await resolveProduct(sku, locale).catch(() => undefined);
        return { sku, quantity, title: product?.title ?? sku, price: productPrice(sku)! };
      }));
      await reportCart({ type: 'replace', lines });
    }
  }
  if (!Object.keys(cart).length) {
    jar.delete(cartCookie);
  } else {
    jar.set(cartCookie, JSON.stringify({ items: cart, revision: randomUUID() }), {
      httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7,
      secure: process.env.APP_BASE_URL?.startsWith('https://'),
    });
  }
  redirect(`/${locale}/cart`);
}

export type QuoteState = {
  status: 'ready' | 'invalid' | 'cartChanged' | 'restricted';
  company: string;
  email: string;
  rooms: string;
  notes: string;
};

export async function requestQuote(
  locale: string, reviewedCart: string, previous: QuoteState, data: FormData,
): Promise<QuoteState> {
  if (!isLocale(locale) || (await getAccount())?.audience !== 'business_buyer') {
    return { ...previous, status: 'restricted' };
  }
  const jar = await cookies();
  const cart = parseCart(jar.get(cartCookie)?.value);
  const quantities = Object.values(cart.items);
  if (!quantities.length || quoteCartKey(cart) !== reviewedCart) return { ...previous, status: 'cartChanged' };

  const readField = (key: string, maxLength: number) => {
    const value = data.get(key);
    return typeof value === 'string' ? value.trim().slice(0, maxLength + 1) : '';
  };
  const company = readField('company', 120);
  const email = readField('email', 254);
  const rooms = readField('rooms', 2);
  const notes = readField('notes', 1000);
  if (!company || company.length > 120 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      (rooms && (!/^\d{1,2}$/.test(rooms) || !parseQuantity(rooms))) || notes.length > 1000) {
    return { status: 'invalid', company, email, rooms, notes };
  }

  const report = cartEventReporter(jar.get('sc_cid')?.value, locale);
  jar.delete(cartCookie);
  await report?.({ type: 'quote', lineCount: quantities.length, itemCount: quantities.reduce((sum, count) => sum + count, 0) });
  redirect(`/${locale}/quote?complete=1`);
}

export async function simulateCartAbandonment(locale: string) {
  if (!demoCartAbandonmentEnabled || !isLocale(locale)) return;
  const cartPath = `/${locale}/cart`;
  const jar = await cookies();
  const { items } = parseCart(jar.get(cartCookie)?.value);
  const itemCount = Object.values(items).reduce((total, quantity) => total + quantity, 0);
  if (!itemCount) redirect(`${cartPath}?abandonment=empty`);
  const reportCart = cartEventReporter(jar.get('sc_cid')?.value, locale);
  if (!reportCart) redirect(`${cartPath}?abandonment=unavailable`);
  const cartId = `demo-cart-${randomInt(100_000_000, 1_000_000_000)}`;
  const sent = await reportCart({ type: 'demo-abandon', cartId, itemCount });
  if (!sent) redirect(`${cartPath}?abandonment=failed`);

  jar.delete(cartCookie);
  await reportCart({ type: 'replace', lines: [] });
  redirect(`${cartPath}?abandonment=sent&demoCartId=${cartId}`);
}
