import 'server-only';

import type { Locale } from './content';

type CartLine = { sku: string; title: string; price: number; quantity: number };
type CartChange =
  | { type: 'line'; line: CartLine }
  | { type: 'replace'; lines: CartLine[] }
  | { type: 'checkout'; lines: CartLine[]; reference: string }
  | { type: 'quote'; lineCount: number; itemCount: number }
  | { type: 'demo-abandon'; cartId: string; itemCount: number };

export const demoCartAbandonmentEnabled = process.env.ENABLE_DEMO_CART_ABANDONMENT === 'true' &&
  process.env.NEXT_PUBLIC_ENABLE_DEMO_ANALYTICS === 'true';

export function cartEventReporter(browserId: string | undefined, locale: Locale) {
  const contextId = process.env.NEXT_PUBLIC_SITECORE_EDGE_CONTEXT_ID;
  const siteName = process.env.NEXT_PUBLIC_DEFAULT_SITE_NAME;
  if (process.env.NEXT_PUBLIC_ENABLE_DEMO_ANALYTICS !== 'true' || !contextId || !siteName ||
      !browserId || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(browserId)) return;

  const endpoint = new URL('https://edge-platform.sitecorecloud.io/v1/events/v1.2/events');
  endpoint.searchParams.set('siteId', siteName);
  const headers = { 'Content-Type': 'application/json', 'x-sitecore-contextid': contextId };
  return async (change: CartChange) => {
    const requestedAt = new Date().toISOString();
    const signal = AbortSignal.timeout(3500);
    const page = change.type === 'quote' ? 'quote' : change.type === 'checkout' ? 'checkout' : 'cart';

    async function send(type: string, payload?: Record<string, unknown>) {
      const result = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          type, channel: 'WEB', currency: 'USD', language: locale.toUpperCase(), page,
          pos: siteName, client_key: '', browser_id: browserId, requested_at: requestedAt,
          ...payload,
        }),
        signal,
      });
      if (!result.ok) throw new Error(`${type} returned HTTP ${result.status}`);
    }

    function addLine({ sku, title, price, quantity }: CartLine) {
      const referenceId = change.type === 'checkout' ? `${change.reference}-${sku}` : sku;
      return send('ADD', {
        product: {
          type: 'PRODUCT', item_id: sku, referenceId, productId: sku, name: title,
          orderedAt: requestedAt, quantity, price, currency: 'USD',
        },
      });
    }

    try {
      if (change.type === 'quote' || change.type === 'demo-abandon') {
        const type = change.type === 'quote' ? 'SIGNAL_DESK.DEMO_QUOTE_COMPLETE' : 'SIGNAL_DESK.cart_abandoned';
        const customData = change.type === 'quote'
          ? { locale, lineCount: change.lineCount, itemCount: change.itemCount, demo: true }
          : { cartId: change.cartId, locale, itemCount: change.itemCount, demo: true, source: 'cart-demo' };
        const result = await fetch(new URL('/v1/events/api/dp/v1/events', endpoint), {
          method: 'POST',
          headers,
          body: JSON.stringify({
            type,
            clientKey: '',
            clientId: browserId,
            siteId: siteName,
            channel: 'WEB',
            language: locale.toUpperCase(),
            name: page,
            customData,
          }),
          signal,
        });
        if (!result.ok) throw new Error(`${type} returned HTTP ${result.status}`);
        return true;
      }
      if (change.type === 'line') {
        await addLine(change.line);
        return true;
      }
      if (change.type === 'replace') await send('CLEAR_CART');
      for (const line of change.lines) await addLine(line);
      if (change.type === 'checkout') {
        await send('CONFIRM', { product: change.lines.map(({ sku }) => ({ item_id: sku })) });
        await send('CHECKOUT', { reference_id: change.reference.toUpperCase(), status: 'PURCHASED' });
      }
      return true;
    } catch (error) {
      console.warn('Signal & Desk cart event delivery failed', error);
      return false;
    }
  };
}
