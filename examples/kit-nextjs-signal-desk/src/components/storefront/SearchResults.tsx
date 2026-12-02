import Image from 'next/image';
import { MenuIcon } from './MenuIcon';
import { NavigationLink } from './NavigationLink';
import { formatPrice, type Locale } from '../../lib/content';
import type { SearchMatch } from '../../lib/search';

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

export function SearchResults({ locale, results, onSelect }: {
  locale: Locale;
  results: SearchMatch[];
  onSelect?: () => void;
}) {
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
      return <li key={result.path}>
        {result.kind === 'pdf'
          ? <a className={className} href={result.path} onClick={onSelect}>{card}</a>
          : <NavigationLink className={className} href={`/${locale}${result.path ? '/' + result.path : ''}`}
            onNavigate={onSelect}>{card}</NavigationLink>}
      </li>;
    })}
  </ul>;
}
