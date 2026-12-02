import { Link, RichText, Text, type LinkField } from '@sitecore-content-sdk/nextjs';
import { isLocale } from '../../lib/content';
import { readEditableText, readText } from '../../lib/sitecore';
import { NavigationLink } from './NavigationLink';
import { Asset } from './Storefront';
import type { DemoContentProps } from './DemoContent.props';

function Promo({ page, fields, compact, variant = 'tile' }: DemoContentProps & { variant?: 'tile' | 'row' | 'cta' }) {
  if (!fields && !page.mode.isEditing) return null;
  const editing = page.mode.isEditing;
  const label = readEditableText(fields, 'PromoLabel');
  const marked = Boolean(label?.value.trim());
  const title = readEditableText(fields, 'Title');
  const summary = readEditableText(fields, 'Summary');
  const body = variant === 'row' ? readEditableText(fields, 'PromoBody') : undefined;
  const link = fields?.Action as LinkField | undefined;
  const href = link?.value?.href?.trim();
  if (variant === 'cta' && !editing && !title?.value.trim() && !summary?.value.trim() && !href) return null;
  const locale = page.locale === 'es-ES' ? 'es' : 'en';
  const internalHref = href?.startsWith('/') && !href.startsWith('//')
    ? isLocale(href.split('/')[1]) ? href : `/${locale}${href === '/' ? '' : href}`
    : undefined;
  const Tag = compact ? 'h3' : 'h2';
  const tone = readText(fields, 'PromoTone', '').toLowerCase().trim();
  const toneClass = tone === 'paper' || tone === 'olive' || tone === 'ink' ? ` demo-promo-tone-${tone}` : '';
  const imageLeft = readText(fields, 'PromoImageSide', '').toLowerCase().trim() === 'left';
  const variantClass = variant === 'row' ? ` demo-promo-row${imageLeft ? ' demo-promo-image-left' : ''}`
    : variant === 'cta' ? ' demo-promo-cta' : '';

  return <section className={`demo-promo${compact ? ' demo-promo-compact' : ''}${variantClass}${toneClass}${marked ? ' demo-promo-marked' : ''}`}>
    {variant !== 'cta' && <Asset fields={fields} editing={editing} />}
    <div className="demo-promo-copy">
      {marked && <Text field={label} tag="span" className="personalized-content-label" />}
      {title && (editing || title.value) && <Text field={title} tag={Tag} />}
      {summary && (editing || summary.value) && <Text field={summary} tag="p" />}
      {body && (editing || body.value) && <RichText field={body} />}
      {editing && link ? <Link field={link} className="button" renderChildrenWhenEmpty>
          {!href && (locale === 'es' ? 'Añadir enlace' : 'Add link')}
        </Link>
        : internalHref ? <NavigationLink href={internalHref} className="button">{link?.value.text || readText(fields, 'Title', '')}</NavigationLink>
          : href && link && <Link field={link} className="button" />}
    </div>
  </section>;
}

export function PromoTile(props: DemoContentProps) {
  return <Promo {...props} />;
}

export function PromoRow(props: DemoContentProps) {
  return <Promo {...props} variant="row" />;
}

export function CallToAction(props: DemoContentProps) {
  return <Promo {...props} variant="cta" />;
}

export function ArticleSection({ page, fields }: DemoContentProps) {
  const heading = readEditableText(fields, 'Title');
  const body = readEditableText(fields, 'SectionBody');
  const editing = page.mode.isEditing;
  if (!fields && !editing) return null;

  return <section className="demo-article-section">
    {heading && (editing || heading.value) && <Text field={heading} tag="h2" />}
    <Asset fields={fields} editing={editing} />
    {body && (editing || body.value) && <RichText field={body} />}
  </section>;
}
