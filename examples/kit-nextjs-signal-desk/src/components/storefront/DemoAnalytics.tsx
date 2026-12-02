'use client';

import { useEffect, useRef } from 'react';
import { initContentSdk } from '@sitecore-content-sdk/nextjs';
import { analyticsBrowserAdapter, analyticsPlugin } from '@sitecore-content-sdk/analytics-core';
import { event, eventsPlugin, identity, pageView } from '@sitecore-content-sdk/events';
import type { Locale } from '../../lib/content';

const contextId = process.env.NEXT_PUBLIC_SITECORE_EDGE_CONTEXT_ID;
const siteName = process.env.NEXT_PUBLIC_DEFAULT_SITE_NAME;
const enabled = process.env.NEXT_PUBLIC_ENABLE_DEMO_ANALYTICS === 'true';
const identityKey = 'signal-desk-reported-identity';
let boot: Promise<unknown> | undefined;

export async function initializeDemoAnalytics() {
  if (!enabled || !contextId || !siteName) return false;
  boot ??= initContentSdk({
    config: { contextId, siteName },
    plugins: [
      analyticsPlugin({ options: { enableCookie: true }, adapter: analyticsBrowserAdapter() }),
      eventsPlugin(),
    ],
  }).catch((error: unknown) => {
    boot = undefined;
    throw error;
  });
  await boot;
  return true;
}

export function DemoAnalytics({ locale, page, cmsPageView, visitorId, traits, signal, sku }: {
  locale: Locale;
  page: string;
  cmsPageView?: { page: string; language: string; pageVariantId: string };
  visitorId?: string;
  traits?: Record<string, string>;
  signal?: string;
  sku?: string;
}) {
  const lastPage = useRef('');
  const identitySignature = visitorId ? `${visitorId}:${JSON.stringify(traits ?? {})}` : undefined;
  const signature = `${locale}:${page}:${cmsPageView?.pageVariantId ?? ''}:${signal ?? ''}:${identitySignature ?? ''}`;

  async function report() {
    if (!contextId || !siteName || lastPage.current === signature) return;
    lastPage.current = signature;
    try {
      if (!await initializeDemoAnalytics()) return;
      const context = { channel: 'WEB', currency: 'USD', language: locale, page } as const;
      if (visitorId && identitySignature && sessionStorage.getItem(identityKey) !== identitySignature) {
        await identity({
          ...context,
          identifiers: [{ provider: 'SignalDeskAuth0', id: visitorId }],
          ...(traits && { extensionData: traits }),
        });
        sessionStorage.setItem(identityKey, identitySignature);
      }
      await pageView({ ...context, ...cmsPageView });
      if (signal) await event({
        ...context,
        type: `SIGNAL_DESK:${signal}`,
        ...(sku && { extensionData: { sku } }),
      });
    } catch (error) {
      console.debug('Signal & Desk demo analytics could not send an event', error);
    }
  }

  useEffect(() => {
    if (enabled) void report();
    // Only route or identity changes warrant a new page view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  return null;
}
