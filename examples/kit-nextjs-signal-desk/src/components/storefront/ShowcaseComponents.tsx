import { AppPlaceholder, Image, Link, RichText, Text, type ImageField, type LinkField } from '@sitecore-content-sdk/nextjs';
import type { ReactNode } from 'react';
import { readEditableText, readText } from '../../lib/sitecore';
import type { ContainerRenderingProps, DemoContentProps } from './DemoContent.props';
import { DismissibleAnnouncement, ShowcaseTabList } from './ShowcaseInteractions';
import { localizedLink } from './StandardContent';

type Placement = ContainerRenderingProps & DemoContentProps;

function placeholderName({ params, rendering }: ContainerRenderingProps, stem: string) {
  const dynamicName = `${stem}-${params?.DynamicPlaceholderId ?? '0'}`;
  const wildcard = `${stem}-{*}`;
  return rendering.placeholders?.[wildcard] && !rendering.placeholders[dynamicName] ? wildcard : dynamicName;
}

function hasContent(props: Placement, name: string) {
  return props.page.mode.isEditing || Boolean(props.rendering.placeholders?.[name]?.length);
}

function enabled(fields: DemoContentProps['fields'], key: string) {
  const field = fields?.[key];
  return field && 'value' in field && (field.value === true || field.value === '1' || field.value === 'true');
}

function Heading({ fields, page }: DemoContentProps) {
  const heading = readEditableText(fields, 'Heading');
  const intro = readEditableText(fields, 'Intro');
  return <>
    {heading && (page.mode.isEditing || heading.value) && <Text tag="h2" field={heading} />}
    {intro && (page.mode.isEditing || intro.value) && <RichText className="showcase-intro" field={intro} />}
  </>;
}

export function ShowcaseSection(props: Placement) {
  const { fields, page, rendering, componentMap } = props;
  const name = placeholderName(props, 'showcase-section-content');
  if (!hasContent(props, name) && !readText(fields, 'Heading', '') && !readText(fields, 'Intro', '')) return null;

  return <section className="showcase-section" data-muted={enabled(fields, 'Muted') || undefined}
    data-narrow={enabled(fields, 'Narrow') || undefined}>
    <div className="showcase-section-inner">
      <Heading fields={fields} page={page} />
      <div className="showcase-section-content">
        <AppPlaceholder name={name} rendering={rendering} page={page} componentMap={componentMap} />
      </div>
    </div>
  </section>;
}

export function ShowcaseTabs(props: Placement) {
  const { fields, page, rendering, componentMap } = props;
  const name = placeholderName(props, 'showcase-tabs-items');
  if (!hasContent(props, name)) return null;

  const defaultLabel = page.locale.startsWith('es') ? 'Pestañas de contenido' : 'Content tabs';
  const label = readText(fields, 'Heading', defaultLabel);
  return <section className="showcase-section">
    <Heading fields={fields} page={page} />
    <AppPlaceholder name={name} rendering={rendering} page={page} componentMap={componentMap}
      render={page.mode.isEditing ? undefined : (components, data) => {
        const tabs = data.flatMap((tab, index) => tab.componentName === 'ShowcaseTabPanel' ? [{
          id: tab.uid ?? String(index),
          label: readText(tab.fields, 'Heading', `${page.locale.startsWith('es') ? 'Pestaña' : 'Tab'} ${index + 1}`),
          content: components[index],
        }] : []);
        return tabs.length > 0 ? <ShowcaseTabList label={label} tabs={tabs} /> : null;
      }} />
  </section>;
}

export function ShowcaseTabPanel(props: Placement) {
  const { fields, page, rendering, componentMap } = props;
  const heading = readEditableText(fields, 'Heading');
  const name = placeholderName(props, 'showcase-tab-content');
  return <div className={page.mode.isEditing ? 'showcase-editor-item' : 'showcase-tab-content'}>
    {page.mode.isEditing && heading && <Text tag="h3" field={heading} />}
    <AppPlaceholder name={name} rendering={rendering} page={page} componentMap={componentMap} />
  </div>;
}

function ItemSection({ stem, listClass, ...props }: Placement & { stem: string; listClass: string }) {
  const { fields, page, rendering, componentMap } = props;
  const name = placeholderName(props, stem);
  if (!hasContent(props, name)) return null;
  return <section className="showcase-section">
    <Heading fields={fields} page={page} />
    <div className={listClass}>
      <AppPlaceholder name={name} rendering={rendering} page={page} componentMap={componentMap} />
    </div>
  </section>;
}

export function ShowcaseMetrics(props: Placement) {
  return <ItemSection {...props} stem="showcase-metrics-items" listClass="showcase-metric-grid" />;
}

export function ShowcaseMetric({ fields, page }: DemoContentProps) {
  const value = readEditableText(fields, 'Value');
  const label = readEditableText(fields, 'Label');
  const detail = readEditableText(fields, 'Detail');
  if (!page.mode.isEditing && (!value?.value || !label?.value)) return null;
  return <dl className="showcase-metric">
    {label && <Text tag="dt" field={label} />}
    <dd>
      {value && <Text tag="span" field={value} className="showcase-metric-value" />}
      {detail && (page.mode.isEditing || detail.value) && <Text tag="p" field={detail} />}
    </dd>
  </dl>;
}

export function ShowcaseComparison(props: Placement) {
  const { fields, page, rendering, componentMap } = props;
  const name = placeholderName(props, 'showcase-comparison-rows');
  if (!hasContent(props, name)) return null;
  const spanish = page.locale.startsWith('es');
  const label = readText(fields, 'Heading', spanish ? 'Comparación' : 'Comparison');
  const attributes = readEditableText(fields, 'RowHeading');
  const columns = ['FirstHeading', 'SecondHeading', 'ThirdHeading'].map((key) => readEditableText(fields, key));
  const editing = page.mode.isEditing;
  const thirdColumn = Boolean(columns[2]?.value.trim());
  const columnCount = editing || thirdColumn ? 3 : 2;
  const rows = <AppPlaceholder name={name} rendering={rendering} page={page} componentMap={componentMap}
    passThroughComponentProps={{ thirdColumn }} />;

  return <section className="showcase-section">
    <Heading fields={fields} page={page} />
    <div className="showcase-table-scroll" role="region" aria-label={label} tabIndex={0}>
      <table className="showcase-table">
        <caption className="showcase-sr-only">{label}</caption>
        <thead><tr>
          <th scope="col">{attributes && (editing || attributes.value) ? <Text field={attributes} />
            : spanish ? 'Característica' : 'Feature'}</th>
          {columns.slice(0, columnCount).map((column, index) => <th key={index} scope="col">
            {column && (editing || column.value) ? <Text field={column} /> : `${spanish ? 'Opción' : 'Option'} ${index + 1}`}
          </th>)}
        </tr></thead>
        {!editing && <tbody>{rows}</tbody>}
      </table>
    </div>
    {editing && <div className="showcase-comparison-editor">{rows}</div>}
  </section>;
}

export function ShowcaseComparisonRow({ fields, page, thirdColumn }: DemoContentProps & { thirdColumn?: boolean }) {
  const label = readEditableText(fields, 'Label');
  const values = ['FirstValue', 'SecondValue', 'ThirdValue'].map((key) => readEditableText(fields, key));
  if (page.mode.isEditing) return <div className="showcase-editor-item showcase-comparison-row">
    {label && <Text tag="strong" field={label} />}
    {values.map((value, index) => value && <Text key={index} tag="span" field={value} />)}
  </div>;
  if (!label?.value) return null;
  return <tr><th scope="row"><Text field={label} /></th>
    {values.slice(0, thirdColumn ? 3 : 2).map((value, index) => <td key={index}>
      {value?.value ? <Text field={value} /> : '—'}
    </td>)}
  </tr>;
}

export function ShowcaseTestimonial({ fields, page }: DemoContentProps) {
  const quote = readEditableText(fields, 'Quote');
  const name = readEditableText(fields, 'Name');
  const detail = readEditableText(fields, 'Detail');
  const editing = page.mode.isEditing;
  if (!editing && !quote?.value) return null;
  return <figure className="showcase-testimonial">
    {quote && <blockquote><RichText field={quote} /></blockquote>}
    {(editing || name?.value || detail?.value) && <figcaption>
      {name && <Text tag="strong" field={name} />}
      {detail && <Text tag="span" field={detail} />}
    </figcaption>}
  </figure>;
}

export function ShowcaseLogos(props: Placement) {
  return <ItemSection {...props} stem="showcase-logo-items" listClass="showcase-logo-strip" />;
}

export function ShowcaseLogo({ fields, page }: DemoContentProps) {
  const image = fields?.Image as ImageField | undefined;
  const name = readEditableText(fields, 'Name');
  const link = fields?.Action as LinkField | undefined;
  const editing = page.mode.isEditing;
  const imageAlt = image?.value?.alt;
  const alt = name?.value.trim() || (typeof imageAlt === 'string' ? imageAlt.trim() : '') || link?.value?.text?.trim() || '';
  const content = image && (editing || image.value?.src) ?
    <Image field={image} alt={alt} loading="lazy" /> : name && <Text field={name} />;
  if (!editing && !content) return null;
  return <div className="showcase-logo">
    {!editing && alt && link?.value?.href ? <Link field={localizedLink(link, page.locale, false)}>{content}</Link> : content}
    {editing && <>
      {name && image && <Text tag="p" field={name} />}
      {link && <Link field={link} renderChildrenWhenEmpty>{page.locale.startsWith('es') ? 'Editar enlace' : 'Edit link'}</Link>}
    </>}
  </div>;
}

export function ShowcaseAnnouncement({ fields, page }: DemoContentProps) {
  const heading = readEditableText(fields, 'Heading');
  const body = readEditableText(fields, 'Intro');
  const link = fields?.Action as LinkField | undefined;
  const editing = page.mode.isEditing;
  if (!editing && !heading?.value && !body?.value) return null;
  const content: ReactNode = <>
    {heading && (editing || heading.value) && <Text tag="h2" field={heading} />}
    {body && (editing || body.value) && <RichText field={body} />}
    {link && (editing || link.value?.href) && <Link field={localizedLink(link, page.locale, editing)}
      className="button" renderChildrenWhenEmpty={editing}>
      {editing && !link.value?.href && (page.locale.startsWith('es') ? 'Añadir enlace' : 'Add link')}
    </Link>}
  </>;
  return editing || !enabled(fields, 'Dismissible') ? <aside className="showcase-announcement"><div>{content}</div></aside>
    : <DismissibleAnnouncement label={page.locale.startsWith('es') ? 'Cerrar aviso' : 'Dismiss announcement'}>
      {content}
    </DismissibleAnnouncement>;
}
