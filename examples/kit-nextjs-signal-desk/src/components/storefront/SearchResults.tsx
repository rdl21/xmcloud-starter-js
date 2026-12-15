'use client';

import Image from 'next/image';
import { MenuIcon } from './MenuIcon';
import { NavigationLink } from './NavigationLink';
import { formatPrice, type Locale } from '../../lib/content';
import type { SearchMatch } from '../../lib/search';
import { useSearchAnalytics, type SearchAnalyticsContext } from './useSearchAnalytics';

const labels = {
  en: { product: 'Product', guide: 'Guide', page: 'Page', pdf: 'PDF' },
  es: { product: 'Producto', guide: 'Guía', page: 'Página', pdf: 'PDF' },
};

const resultIcons = {
  product: 'shop',
  guide: 'document',
  page: 'document',
  pdf: 'download',
} as const;

export function SearchResults({ locale, results, analytics, onSelectAction }: {
  locale: Locale;
  results: SearchMatch[];
  analytics?: SearchAnalyticsContext;
  onSelectAction?: () => void;
}) {
  const recordClick = useSearchAnalytics(locale, results.length, analytics);
  if (!results.length) return null;

  return <ul className="search-results">
    {results.map((result) => {
      const className = result.imageSrc ? 'search-result' : 'search-result search-result-without-image';
      const card = <>
          {result.imageSrc && <Image className="search-result-image" src={result.imageSrc} alt="" width={112} height={88}
            unoptimized={result.imageSrc.startsWith('https://')} />}
          <div className="search-result-copy">
            <span className="search-result-kind" data-kind={result.kind}>
              <MenuIcon name={resultIcons[result.kind]} />
              {labels[locale][result.kind]}
            </span>
            <strong>{result.title}</strong>
            {result.description && <p>{result.description}</p>}
          </div>
          {result.kind === 'product' && result.price !== undefined &&
            <span className="search-result-price">{formatPrice(locale, result.price)}</span>}
      </>;
      const href = result.href ?? (result.kind === 'pdf' ? result.path : `/${locale}${result.path ? '/' + result.path : ''}`);
      return <li key={result.href ?? result.path}>
        {result.kind === 'pdf' || !href.startsWith('/')
          ? <a className={className} href={href} onClick={() => {
            recordClick();
            onSelectAction?.();
          }}>{card}</a>
          : <NavigationLink className={className} href={href}
            onClick={recordClick} onNavigate={onSelectAction}>{card}</NavigationLink>}
      </li>;
    })}
  </ul>;
}
