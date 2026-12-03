import type { NextRequest } from 'next/server';
import { isLocale } from '../../../lib/content';
import { findMatches } from '../../../lib/search';

export async function GET(request: NextRequest) {
  const locale = request.nextUrl.searchParams.get('locale');
  if (!locale || !isLocale(locale)) return Response.json({ error: 'Invalid locale' }, { status: 400 });

  const term = request.nextUrl.searchParams.get('q')?.trim().slice(0, 100) ?? '';
  const { results, suggestions, source, indexMetrics } = await findMatches(locale, term.length >= 2 ? term : '', { preview: true });
  return Response.json({ results, suggestions, source, indexMetrics });
}
