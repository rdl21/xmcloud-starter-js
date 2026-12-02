import { AppPlaceholder } from '@sitecore-content-sdk/nextjs';
import type { ContainerRenderingProps } from './DemoContent.props';
import { CarouselTrack } from './CarouselTrack';

function PromoLayout({ page, params, rendering, componentMap, carousel }: ContainerRenderingProps & { carousel?: boolean }) {
  const key = 'signal-desk-promo-items';
  const dynamicName = `${key}-${params?.DynamicPlaceholderId ?? '0'}`;
  const name = rendering.placeholders?.[`${key}-{*}`] && !rendering.placeholders[dynamicName]
    ? `${key}-{*}` : dynamicName;
  const children = rendering.placeholders?.[name] ?? [];
  const editing = page.mode.isEditing;
  if (!children.length && !editing) return null;

  const content = <AppPlaceholder name={name} rendering={rendering} page={page} componentMap={componentMap}
    passThroughComponentProps={{ compact: true }} />;

  return carousel && !editing && children.length > 1
    ? <CarouselTrack spanish={page.locale === 'es-ES'}>{content}</CarouselTrack>
    : <div className="demo-promo-grid">{content}</div>;
}

export function PromoGrid(props: ContainerRenderingProps) {
  return <PromoLayout {...props} />;
}

export function PromoCarousel(props: ContainerRenderingProps) {
  return <PromoLayout {...props} carousel />;
}
