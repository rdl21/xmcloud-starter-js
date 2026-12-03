import { PersonalizeProxy } from '@sitecore-content-sdk/nextjs/proxy';
import { normalizePersonalizedRewrite } from '@sitecore-content-sdk/nextjs';
import { NextRequest, NextResponse } from 'next/server';
import sitecoreConfig from '../sitecore.config';
import { auth } from './lib/auth';
import { isLocale, sitecoreLanguages } from './lib/content';

const personalizedPagePaths = new Set(['', 'shop', 'resources', 'business', 'support', 'about']);

const personalize = sitecoreConfig && process.env.NEXT_PUBLIC_ENABLE_DEMO_ANALYTICS === 'true'
  ? new PersonalizeProxy({
    ...sitecoreConfig.api.edge,
    ...sitecoreConfig.personalize,
    enabled: true,
    sites: [{ name: sitecoreConfig.defaultSite, hostName: '*', language: 'en' }],
    skip: () => false,
  }) : undefined;

export async function proxy(request: NextRequest) {
  const response = await auth?.middleware(request) ?? NextResponse.next();
  const pathname = request.nextUrl.pathname;
  const [, locale, ...segments] = pathname.replace(/\/$/, '').split('/');
  if (!isLocale(locale) || request.method !== 'GET') return response;
  if (normalizePersonalizedRewrite(pathname) !== pathname) return new NextResponse(null, { status: 404 });
  const path = segments.join('/');
  if (!personalize || !personalizedPagePaths.has(path) ||
      response.status !== 200 || response.headers.get('x-middleware-next') !== '1' ||
      request.cookies.has('__prerender_bypass')) return response;

  // Sitecore resolves the CMS path and language. Next.js renders the localized storefront URL.
  const cmsUrl = request.nextUrl.clone();
  cmsUrl.pathname = `/${path}`;
  const originalLocale = response.headers.get('x-sc-locale');
  response.headers.set('x-sc-locale', sitecoreLanguages[locale]);
  response.headers.set('x-sc-rewrite', pathname);
  const result = await personalize.handle(new NextRequest(cmsUrl, { headers: request.headers }), response);
  for (const outgoing of [response, result]) {
    outgoing.headers.delete('x-sc-rewrite');
    if (originalLocale) outgoing.headers.set('x-sc-locale', originalLocale);
    else outgoing.headers.delete('x-sc-locale');
  }
  return result;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|images/|favicon.ico|sitemap.xml|robots.txt).*)'],
};
