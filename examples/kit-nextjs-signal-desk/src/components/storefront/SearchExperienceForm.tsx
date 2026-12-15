'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { copy, type Locale } from '../../lib/content';
import { NavigationLink } from './NavigationLink';

export function SearchExperienceForm({ locale, path, term, filter, editor, suggestAction }: {
  locale: Locale;
  path: string;
  term: string;
  filter?: string;
  editor?: boolean;
  suggestAction?: (value: string) => Promise<string[]>;
}) {
  const t = copy[locale];
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [value, setValue] = useState(term);
  const [open, setOpen] = useState(false);
  const [response, setResponse] = useState<{ query: string; terms: string[] }>();
  const query = value.trim();
  const suggestions = open && response?.query === query ? response.terms : [];

  useEffect(() => {
    if (!suggestAction || !open || query.length < 2) return;
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const terms = await suggestAction(query);
        if (active) setResponse({ query, terms });
      } catch {
        if (active) setResponse({ query, terms: [] });
      }
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [open, query, suggestAction]);

  return <div onBlur={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }} onKeyDown={(event) => {
    if (event.key === 'Escape' && suggestions.length) {
      event.preventDefault();
      input.current?.focus();
      setOpen(false);
    }
  }}>
    <form className="lookup" role="search" action={path}>
      <input ref={input} type="search" name="q" aria-label={t.search} placeholder={t.searchPlaceholder}
        aria-controls={suggestions.length ? listId : undefined} autoComplete="off"
        value={value} maxLength={100} disabled={editor} onFocus={() => setOpen(true)}
        onChange={(event) => { setValue(event.target.value); setOpen(true); }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' && suggestions.length) {
            event.preventDefault();
            list.current?.querySelector('a')?.focus();
          }
        }} />
      {filter && <input type="hidden" name="type" value={filter} />}
      <button className="button" type="submit" disabled={editor}>{t.search}</button>
    </form>
    {suggestions.length > 0 && <ul ref={list} id={listId} className="search-suggestions markets"
      aria-label={locale === 'es' ? 'Sugerencias de búsqueda' : 'Search suggestions'}>
      {suggestions.map((suggestion) => {
        const params = new URLSearchParams({ q: suggestion });
        if (filter) params.set('type', filter);
        return <li key={suggestion}>
          <NavigationLink className="button" prefetch={false} href={`${path}?${params}`}>{suggestion}</NavigationLink>
        </li>;
      })}
    </ul>}
  </div>;
}
