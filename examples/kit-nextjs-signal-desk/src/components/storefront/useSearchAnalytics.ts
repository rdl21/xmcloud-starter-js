'use client';

import { event } from '@sitecore-content-sdk/events';
import { useEffect, useRef } from 'react';
import type { Locale } from '../../lib/content';
import type { SearchIndexMetrics } from '../../lib/search';
import { initializeDemoAnalytics } from './DemoAnalytics';

export type SearchAnalyticsContext = SearchIndexMetrics & {
  keyword: string;
  surface: 'results' | 'dialog';
  resultSet: string;
};

export function useSearchAnalytics(locale: Locale, numResults: number, context?: SearchAnalyticsContext) {
  const view = useRef<{ key: string; sent: Promise<void> } | undefined>(undefined);
  const { keyword, surface, resultSet, indexId, pageSize, totalResults } = context ?? {};
  const componentId = surface && `signal-desk-search-${surface}`;
  const key = keyword && JSON.stringify([locale, keyword, surface, resultSet, indexId, pageSize, numResults, totalResults]);

  async function send(type: 'SC_SEARCH_WIDGET_VIEW' | 'SC_SEARCH_WIDGET_CLICK') {
    if (!keyword || !componentId || !indexId || !await initializeDemoAnalytics()) return;
    await event({
      type, page: 'search', channel: 'web', language: locale.toUpperCase(),
      searchData: { request: { keyword, num_requested: pageSize, num_results: numResults, total_results: totalResults } },
      sc_aisearch: { metadata: { version: '1.0' }, data: { componentId, configId: indexId } },
    });
  }

  function recordView() {
    if (!key) {
      view.current = undefined;
      return;
    }
    if (view.current?.key !== key) {
      view.current = { key, sent: send('SC_SEARCH_WIDGET_VIEW').catch(reportFailure) };
    }
    return view.current.sent;
  }

  useEffect(() => {
    void recordView();
    // Key includes all fields sent with the impression and its visible result set.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return function recordClick() {
    if (key) void recordView()?.then(() => send('SC_SEARCH_WIDGET_CLICK')).catch(reportFailure);
  };
}

function reportFailure(error: unknown) {
  console.debug('Signal & Desk could not send search analytics', error);
}
