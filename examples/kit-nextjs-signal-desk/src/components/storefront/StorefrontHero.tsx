import { Link, Text, type LinkField } from '@sitecore-content-sdk/nextjs';
import { isLocale } from '../../lib/content';
import { readEditableText, readText } from '../../lib/sitecore';
import { NavigationLink } from './NavigationLink';
import { Asset } from './Storefront';
import type { StorefrontHeroProps } from './StorefrontHero.props';

export function StorefrontHero({ page, fields, heroDefaults: defaults }: StorefrontHeroProps) {
  const editing = page?.mode.isEditing;
  const cta = fields?.CtaLink as LinkField | undefined;
  const href = cta?.value?.href;
  const internal = href?.startsWith('/') && !href.startsWith('//') && !href.includes('\\');
  const hrefLocale = href?.split(/[/?#]/)[1] ?? '';
  const localizedHref = internal && !isLocale(hrefLocale) && hrefLocale !== 'es-ES'
    ? `/${defaults.locale}${href === '/' ? '' : href}`
    : internal && hrefLocale === 'es-ES' ? href?.replace(/^\/es-ES(?=\/|\?|#|$)/, '/es') : href;
  const allowedLink = internal || (href && /^https?:\/\//i.test(href));
  const label = cta?.value?.text?.trim() || readText(fields, 'CtaText', defaults.cta);
  const text = (key: string, fallback: string, Tag: 'p' | 'h1' | 'span', className?: string) => {
    const field = editing ? readEditableText(fields, key) : undefined;
    return field ? <Text field={field} tag={Tag} className={className} />
      : <Tag className={className}>{readText(fields, key, fallback)}</Tag>;
  };
  return <section className="hero">
    <div className="hero-copy">
      {text('HeroEyebrow', defaults.eyebrow, 'p', 'eyebrow')}
      {text('Title', defaults.title, 'h1')}
      {text('Summary', defaults.summary, 'p')}
      {editing && cta ? <Link field={cta} className="button" />
        : editing ? <span className="button">{text('CtaText', defaults.cta, 'span')}</span>
          : cta && allowedLink ? <Link field={{ value: { ...cta.value, href: localizedHref, text: label } }} className="button" />
            : <NavigationLink className="button" href={defaults.href}>{label}</NavigationLink>}
    </div>
    <Asset fields={fields} kind="workspace" editing={editing} eager />
  </section>;
}
