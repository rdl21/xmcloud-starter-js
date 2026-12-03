import { Link, RichText, Text, type Field, type ImageField, type LinkField } from '@sitecore-content-sdk/nextjs';
import { isLocale } from '../../lib/content';
import { readEditableText } from '../../lib/sitecore';
import type { ContainerRenderingProps, DemoContentProps } from './DemoContent.props';
import { Asset } from './Storefront';

type ContentProps = DemoContentProps & Pick<ContainerRenderingProps, 'params'>;
type QueryField<T> = T | { jsonValue: T };

function fieldValue<T>(field: QueryField<T> | undefined): T | undefined {
  return field && typeof field === 'object' && 'jsonValue' in field ? field.jsonValue : field;
}

function contentAttributes(params: ContentProps['params'], className: string) {
  return { id: params?.RenderingIdentifier, className: `component ${className} ${params?.styles ?? ''}`.trimEnd() };
}

function localHref(href: string, locale: string) {
  if (!href.startsWith('/') || href.startsWith('//')) return href;
  const [, first] = href.split(/[/?#]/);
  if (isLocale(first)) return href;
  if (first === 'en-US' || first === 'es-ES') return href.replace(first, first.slice(0, 2));
  const prefix = locale.startsWith('es') ? '/es' : '/en';
  return href === '/' ? prefix : `${prefix}${href}`;
}

export function localizedLink(field: LinkField, locale: string, editing: boolean): LinkField {
  const href = field.value?.href;
  return !editing && href ? { ...field, value: { ...field.value, href: localHref(href, locale) } } : field;
}

export function StorefrontRichText({ fields, page, params }: ContentProps) {
  const text = readEditableText(fields, 'Text');
  if (!text && !page.mode.isEditing) return null;
  return <div {...contentAttributes(params, 'rich-text storefront-rich-text')}>
    {text ? <RichText field={text} /> : <p>Rich Text</p>}
  </div>;
}

export function StorefrontPageContent({ fields, page, params }: ContentProps) {
  const routeFields = page.layout.sitecore.route?.fields;
  const content = readEditableText(fields, 'Content') ?? readEditableText(routeFields, 'Content') ??
    readEditableText(routeFields, 'Body');
  if (!content && !page.mode.isEditing) return null;
  return <div {...contentAttributes(params, 'content storefront-rich-text')}>
    {content ? <RichText field={content} /> : <p>Page Content</p>}
  </div>;
}

export function StorefrontTitle({ fields, page, params }: ContentProps) {
  const data = fields?.data as { datasource?: { field?: QueryField<Field<string>>; url?: { path?: string } } } | undefined;
  const title = fieldValue(data?.datasource?.field) ?? readEditableText(fields, 'Title') ??
    readEditableText(page.layout.sitecore.route?.fields, 'Title');
  if (!title && !page.mode.isEditing) return null;
  const href = data?.datasource?.url?.path;
  const heading = title ? <Text field={title} /> : 'Title';
  return <h2 {...contentAttributes(params, 'title storefront-component-title')}>
    {href && !page.mode.isEditing ? <a href={localHref(href, page.locale)}>{heading}</a> : heading}
  </h2>;
}

export function StorefrontPromo({ fields, page, params }: ContentProps) {
  if (!fields && !page.mode.isEditing) return null;
  const image = fieldValue(fields?.PromoIcon as QueryField<ImageField> | undefined);
  const text = fieldValue(fields?.PromoText as QueryField<Field<string>> | undefined);
  const secondaryText = fieldValue(fields?.PromoText2 as QueryField<Field<string>> | undefined);
  const link = fieldValue(fields?.PromoLink as QueryField<LinkField> | undefined);
  return <section {...contentAttributes(params, 'promo demo-promo')}>
    {image?.value && <Asset fields={{ Image: { ...image, value: image.value } }} editing={page.mode.isEditing} />}
    <div className="demo-promo-copy">
      {text && <RichText field={text} />}
      {secondaryText && <RichText field={secondaryText} />}
      {link && (link.value?.href || page.mode.isEditing) &&
        <Link className="button" field={localizedLink(link, page.locale, page.mode.isEditing)} />}
      {!fields && <p>Promo</p>}
    </div>
  </section>;
}

type LinkListSource = {
  field?: { title?: QueryField<Field<string>> };
  children?: { results?: Array<{ field?: { link?: QueryField<LinkField> } }> };
};

export function StorefrontLinkList({ fields, page, params }: ContentProps) {
  const data = fields?.data as { datasource?: LinkListSource } | undefined;
  const source = data?.datasource ?? fields as LinkListSource | undefined;
  const title = fieldValue(source?.field?.title);
  const links = (source?.children?.results ?? []).flatMap(({ field }) => {
    const link = fieldValue(field?.link);
    return link && (link.value?.href || page.mode.isEditing) ? [link] : [];
  });
  if (!title && !links.length && !page.mode.isEditing) return null;
  return <div {...contentAttributes(params, 'link-list storefront-link-list')}>
    {title && <Text tag="h2" className="storefront-component-title" field={title} />}
    {links.length > 0 && <ul>{links.map((link, index) => <li key={index}>
      <Link field={localizedLink(link, page.locale, page.mode.isEditing)} />
    </li>)}</ul>}
    {!source?.children && !title && <p>Link List</p>}
  </div>;
}

type NavigationItem = {
  Id?: string;
  DisplayName?: string;
  Title?: QueryField<Field<string>>;
  NavigationTitle?: QueryField<Field<string>>;
  Href: string;
  Querystring?: string;
  Children?: NavigationItem[];
  Styles?: string[];
};

function isNavigationItem(value: unknown): value is NavigationItem {
  return Boolean(value && typeof value === 'object' && 'Href' in value && typeof value.Href === 'string');
}

function NavigationItems({ items, locale }: { items: NavigationItem[]; locale: string }) {
  return <ul>{items.map((item, index) => {
    const name = fieldValue(item.NavigationTitle)?.value || fieldValue(item.Title)?.value || item.DisplayName;
    const href = localHref(item.Href, locale);
    const query = item.Querystring?.replace(/^\?/, '');
    return <li key={`${item.Id ?? item.Href}-${index}`} className={item.Styles?.join(' ')}>
      {href ? <a href={query ? `${href}${href.includes('?') ? '&' : '?'}${query}` : href}>{name}</a> : name}
      {Boolean(item.Children?.length) && <NavigationItems items={item.Children ?? []} locale={locale} />}
    </li>;
  })}</ul>;
}

export function StorefrontNavigation({ fields, page, params }: ContentProps) {
  const items = Object.values((fields ?? {}) as Record<string, unknown>).filter(isNavigationItem);
  if (!items.length && !page.mode.isEditing) return null;
  return <nav {...contentAttributes(params, 'navigation storefront-link-list')}
    aria-label={page.locale.startsWith('es') ? 'Navegación de la página' : 'Page navigation'}>
    {items.length ? <NavigationItems items={items} locale={page.locale} /> : <p>Navigation</p>}
  </nav>;
}
