import { copy, isLocale } from '../../lib/content';
import { findMatches, findSearchSuggestions } from '../../lib/search';
import { readSearchConfiguration } from '../../lib/search-configuration';
import { NavigationLink } from './NavigationLink';
import { SearchResults } from './SearchResults';
import { SearchExperienceForm } from './SearchExperienceForm';
import type { SearchExperienceProps, SearchExperienceViewProps } from './SearchExperience.props';

export function SearchExperience({ page, fields, rendering, searchRequest }: SearchExperienceProps) {
  const language = page.locale.split('-')[0];
  return <SearchExperienceView
    locale={isLocale(language) ? language : 'en'}
    request={searchRequest}
    editor={page.mode.isEditing || page.mode.isPreview}
    datasource={{ id: rendering.dataSource, field: fields?.search }}
  />;
}

export async function SearchExperienceView({ locale, request, editor, datasource }: SearchExperienceViewProps) {
  const { path, query } = request;
  const t = copy[locale];
  const spanish = locale === 'es';
  const filters = [
    { label: t.all, type: 'all' },
    { label: t.products, type: 'products', kind: 'product' },
    { label: t.guides, type: 'guides', kind: 'guide' },
    { label: spanish ? 'Documentos' : 'Documents', type: 'documents', kind: 'pdf' },
  ] as const;
  const filter = filters.find(({ type }) => type === query.type) ?? filters[0];
  const kind = 'kind' in filter ? filter.kind : undefined;
  const submitted = typeof query.q === 'string';
  const term = typeof query.q === 'string' ? query.q.trim().slice(0, 100) : '';
  const requestedPage = typeof query.page === 'string' && /^\d+$/.test(query.page) ? Number(query.page) : 1;
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const searchHref = (type: string, pageNumber = 1) => {
    const params = new URLSearchParams({ q: term });
    if (type !== 'all') params.set('type', type);
    if (pageNumber > 1) params.set('page', String(pageNumber));
    return `${path}?${params}`;
  };

  let configuration: ReturnType<typeof readSearchConfiguration>;
  let configurationError = false;
  try {
    const field = datasource?.field;
    if (datasource?.id && (!field || typeof field !== 'object' || !('value' in field))) {
      throw new Error('The search field is missing from the rendering datasource');
    }
    configuration = readSearchConfiguration(field && typeof field === 'object' && 'value' in field ? field.value : undefined);
  } catch (error) {
    configurationError = true;
    console.error('Invalid Search Experience configuration', { locale, datasource: datasource?.id, error });
  }

  const autocompleteIndex = !editor && configuration?.autocompleteEnabled ? configuration.indexId : undefined;
  async function suggestAction(value: string) {
    'use server';
    return autocompleteIndex ? findSearchSuggestions(locale, autocompleteIndex, value) : [];
  }

  let matches: Awaited<ReturnType<typeof findMatches>> | undefined;
  let unavailable = false;
  if (submitted && !editor && !configurationError) {
    try {
      matches = await findMatches(locale, term, { page, kind, configuration });
    } catch (error) {
      unavailable = true;
      console.error('Search Experience query failed', { locale, indexId: configuration?.indexId, error });
    }
  }

  return <section className="collection search-page" data-search-source={matches?.source}
    data-search-index={matches?.indexMetrics?.indexId}>
    <h1>{t.search}</h1>
    <SearchExperienceForm key={term} locale={locale} path={path} term={term} filter={kind ? filter.type : undefined}
      editor={editor} suggestAction={autocompleteIndex ? suggestAction : undefined} />
    {editor ? <p className="search-page-message">
      {configurationError
        ? spanish ? 'Revisa el origen de datos y la asignación del título.' : 'Check the datasource and the Title mapping.'
        : configuration
          ? spanish ? 'Prueba la búsqueda en la página publicada.' : 'Try search on the published page.'
          : spanish ? 'Selecciona un origen y asigna los campos en Configuración de búsqueda.'
            : 'Select a source and map its fields in Search Configuration.'}
    </p> : <>
      <nav className="markets" aria-label={t.search}>
        {filters.map(({ label, type }) =>
          <NavigationLink key={type} href={searchHref(type)}
            aria-current={filter.type === type ? 'true' : undefined}>{label}</NavigationLink>)}
      </nav>
      {matches && <SearchResults locale={locale} results={matches.results}
        analytics={term && matches.indexMetrics ? {
          ...matches.indexMetrics, keyword: term, surface: 'results', resultSet: `${filter.type}:${matches.page}`,
        } : undefined} />}
      {configurationError || unavailable
        ? <p className="search-page-message" role="alert">{spanish
          ? 'La búsqueda no está disponible. Revisa el origen y los campos configurados.'
          : 'Search is unavailable. Check the configured source and field mappings.'}</p>
        : !matches?.results.length && <p className="search-page-message">{matches ? t.noResults : t.searchStart}</p>}
      {matches && matches.pageCount > 1 && <nav className="search-pagination"
        aria-label={spanish ? 'Páginas de resultados' : 'Search results pages'}>
        {matches.page > 1 && <NavigationLink className="button" prefetch={false}
          href={searchHref(filter.type, matches.page - 1)} rel="prev">
          {spanish ? 'Anterior' : 'Previous'}
        </NavigationLink>}
        <span>{spanish ? `Página ${matches.page} de ${matches.pageCount}`
          : `Page ${matches.page} of ${matches.pageCount}`}</span>
        {matches.page < matches.pageCount && <NavigationLink className="button" prefetch={false}
          href={searchHref(filter.type, matches.page + 1)} rel="next">
          {spanish ? 'Siguiente' : 'Next'}
        </NavigationLink>}
      </nav>}
    </>}
  </section>;
}
