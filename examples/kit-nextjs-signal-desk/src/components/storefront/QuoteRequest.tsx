'use client';

import { useActionState } from 'react';
import { requestQuote, type QuoteState } from '../../app/[locale]/actions';
import { copy, type Locale } from '../../lib/content';
import { PendingButton } from './PendingButton';

export function QuoteRequest({ locale, reviewedCart, company, email, isPreview = false }: {
  locale: Locale; reviewedCart: string; company?: string; email?: string; isPreview?: boolean;
}) {
  const t = copy[locale];
  const initial: QuoteState = { status: 'ready', company: company ?? '', email: email ?? '', rooms: '', notes: '' };
  const [state, action] = useActionState(requestQuote.bind(null, locale, reviewedCart), initial);

  if (state.status === 'restricted') return <p role="alert">{t.businessAccess}</p>;
  if (state.status === 'cartChanged') return <p role="alert">{t.quoteCartChanged}</p>;

  return <form className="quote" action={isPreview ? undefined : action} inert={isPreview}>
    {state.status === 'invalid' && <p className="quote-form-wide" role="alert">{t.quoteInvalid}</p>}
    <label>{t.company}<input name="company" autoComplete="organization" defaultValue={state.company}
      required maxLength={120} /></label>
    <label>{t.workEmail}<input name="email" type="email" autoComplete="email" defaultValue={state.email}
      required maxLength={254} /></label>
    <label>{t.rooms}<input name="rooms" type="number" min={1} max={99} defaultValue={state.rooms} /></label>
    <label className="quote-form-wide">{t.projectNotes}<textarea name="notes" rows={3}
      maxLength={1000} defaultValue={state.notes} /></label>
    <div className="quote-form-wide">
      <PendingButton disabled={isPreview}>{t.submitQuote}</PendingButton>
    </div>
  </form>;
}
