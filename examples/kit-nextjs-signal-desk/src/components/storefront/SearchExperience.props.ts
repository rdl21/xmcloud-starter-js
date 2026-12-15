import type { ComponentRendering } from '@sitecore-content-sdk/content/layout';
import type { Locale } from '../../lib/content';
import type { DemoContentProps } from './DemoContent.props';

export type SearchRequest = {
  path: string;
  query: Record<string, string | string[] | undefined>;
};

export type SearchExperienceProps = DemoContentProps & {
  rendering: ComponentRendering;
  searchRequest: SearchRequest;
};

export type SearchExperienceViewProps = {
  locale: Locale;
  request: SearchRequest;
  editor?: boolean;
  datasource?: { id?: string; field: unknown };
};
