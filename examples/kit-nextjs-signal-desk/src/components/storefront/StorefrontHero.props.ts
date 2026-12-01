import type { Page } from '@sitecore-content-sdk/nextjs';
import type { Locale } from '../../lib/content';
import type { CmsFields } from '../../lib/sitecore';

export type StorefrontHeroProps = {
  page?: Page;
  fields?: CmsFields;
  heroDefaults: {
    locale: Locale;
    eyebrow: string;
    title: string;
    summary: string;
    cta: string;
    href: string;
  };
};
