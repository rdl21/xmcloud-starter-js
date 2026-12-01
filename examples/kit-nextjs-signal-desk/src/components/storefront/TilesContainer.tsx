import { AppPlaceholder, Text } from '@sitecore-content-sdk/nextjs';
import { readEditableText } from '../../lib/sitecore';
import type { ContainerRenderingProps, DemoContentProps } from './DemoContent.props';

export function TilesContainer({ page, fields, params, rendering, componentMap }:
  ContainerRenderingProps & Pick<DemoContentProps, 'fields'>) {
  const heading = readEditableText(fields, 'Heading');
  const subheading = readEditableText(fields, 'Subheading');
  const editing = page.mode.isEditing;
  const key = 'signal-desk-tile-items';
  const dynamicName = `${key}-${params?.DynamicPlaceholderId ?? '0'}`;
  const name = rendering.placeholders?.[`${key}-{*}`] && !rendering.placeholders[dynamicName]
    ? `${key}-{*}` : dynamicName;

  if (!editing && !rendering.placeholders?.[name]?.length) return null;

  return <section className="collection">
    {heading && (editing || heading.value) && <Text field={heading} tag="h2" />}
    {subheading && (editing || subheading.value) && <Text field={subheading} tag="p" className="tiles-subheading" />}
    <div className="cards tiles-cards">
      <AppPlaceholder name={name} rendering={rendering} page={page} componentMap={componentMap} />
    </div>
  </section>;
}
