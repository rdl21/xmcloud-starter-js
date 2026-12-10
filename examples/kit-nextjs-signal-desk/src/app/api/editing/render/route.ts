import { createEditingRenderRouteHandlers } from '@sitecore-content-sdk/nextjs/route-handler';
import type { NextRequest } from 'next/server';
import { isLocale, sitecoreLanguages } from '../../../../lib/content';
import { editingPreflight } from '../../../../lib/editing-preflight';

const handlers = createEditingRenderRouteHandlers({});
export const OPTIONS = editingPreflight(handlers.OPTIONS);

export function GET(request: NextRequest) {
  if (!process.env.SITECORE_EDITING_SECRET) return new Response(null, { status: 404 });

  const query = request.nextUrl.searchParams;
  const language = query.get('sc_lang');
  const locale = language === sitecoreLanguages.es ? 'es' : language;
  const route = query.get('route');
  if (!locale || !isLocale(locale) || !route?.startsWith('/')) {
    return new Response('Unsupported storefront preview route', { status: 400 });
  }

  // The editor supplies a path relative to the Sitecore home item.
  const segments = route.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  if (isLocale(segments[0] ?? '') || segments[0] === sitecoreLanguages.es) segments.shift();
  if (segments[0]?.toLowerCase() === 'home') segments.shift();
  if (segments.some((segment) => segment.includes('\\') || /^(?:\.|%2e){1,2}$/i.test(segment))) {
    return new Response('Unsupported storefront preview route', { status: 400 });
  }
  const path = segments.join('/');
  if (path === 'checkout') return new Response(null, { status: 404 });

  const pageUrl = new URL(request.nextUrl.origin);
  pageUrl.pathname = path ? `/${locale}/${path}` : `/${locale}`;

  return createEditingRenderRouteHandlers({
    resolvePageUrl: () => pageUrl.pathname,
  }).GET(request);
}
