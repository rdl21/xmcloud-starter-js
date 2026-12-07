'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getClientId } from '@sitecore-content-sdk/analytics-core';
import { initializeDemoAnalytics } from './DemoAnalytics';

export function RecommendationBrowser() {
  const router = useRouter();
  useEffect(() => {
    let active = true;
    void initializeDemoAnalytics().then(ready => {
      if (active && ready && getClientId() && document.cookie.split('; ').some(cookie => cookie.startsWith('sc_cid='))) {
        router.refresh();
      }
    }).catch(() => undefined);
    return () => { active = false; };
  }, [router]);
  return null;
}
