import { AppPlaceholder } from '@sitecore-content-sdk/nextjs';
import type { CSSProperties } from 'react';
import type { ContainerRenderingProps } from './DemoContent.props';

export function StorefrontContainer({ componentMap, page, params, rendering }: ContainerRenderingProps) {
  const name = `container-${params?.DynamicPlaceholderId ?? '0'}`;
  const placeholder = rendering.placeholders?.['container-{*}'] && !rendering.placeholders[name]
    ? 'container-{*}' : name;
  const image = params?.BackgroundImage?.match(/mediaurl="([^"]*)"/i)?.[1];
  const style = image ? { backgroundImage: `url(${JSON.stringify(image)})` } : undefined;
  return <div className={`component container-default ${params?.styles ?? ''}`.trimEnd()}
    id={params?.RenderingIdentifier} style={style}>
    <AppPlaceholder name={placeholder} rendering={rendering} page={page} componentMap={componentMap} />
  </div>;
}

function columnSpans(width: string, fallback: number): CSSProperties {
  const spans: Record<string, number> = {};
  for (const match of width.matchAll(/(?:^|\s)col-(?:(sm|md|lg|xl|xxl)-)?(1[0-2]|[1-9])(?=\s|$)/g)) {
    spans[`--column-span${match[1] ? `-${match[1]}` : ''}`] = Number(match[2]);
  }
  spans['--column-span'] ??= Object.keys(spans).length ? 12 : fallback;
  return spans;
}

function Splitter({ componentMap, page, params, rendering, direction }: ContainerRenderingProps & {
  direction: 'row' | 'column';
}) {
  const enabled = params?.EnabledPlaceholders?.split(',').map(value => value.trim());
  const placeholderNumbers = enabled?.filter(value => /^[1-8]$/.test(value)) ?? [];
  const isColumn = direction === 'column';
  return <div className={`component ${direction}-splitter storefront-${direction}-splitter ${params?.styles ?? ''}`.trimEnd()}
    id={params?.RenderingIdentifier}>
    {placeholderNumbers.map((number, index) => {
      const fallbackSpan = Math.floor(12 / placeholderNumbers.length) + (index < 12 % placeholderNumbers.length ? 1 : 0);
      const stem = `${direction}-${number}`;
      const resolvedName = `${stem}-${params?.DynamicPlaceholderId ?? '0'}`;
      const placeholder = rendering.placeholders?.[resolvedName] ? resolvedName : `${stem}-{*}`;
      return <div key={number} className={params?.[`Styles${number}`]?.trim()}
        style={isColumn ? columnSpans(params?.[`ColumnWidth${number}`] ?? '', fallbackSpan) : undefined}>
        <AppPlaceholder name={placeholder} rendering={rendering} page={page} componentMap={componentMap} />
      </div>;
    })}
  </div>;
}

export function StorefrontColumnSplitter(props: ContainerRenderingProps) {
  return <Splitter {...props} direction="column" />;
}

export function StorefrontRowSplitter(props: ContainerRenderingProps) {
  return <Splitter {...props} direction="row" />;
}
