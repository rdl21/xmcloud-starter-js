import { Form, type ComponentMap } from '@sitecore-content-sdk/nextjs';
import { createElement } from 'react';
import { ArticleSection, PromoTile } from '../components/storefront/DemoContent';
import type { ContainerRenderingProps } from '../components/storefront/DemoContent.props';
import { PromoCarousel, PromoGrid } from '../components/storefront/PromoLayouts';
import { ResourcesListing } from '../components/storefront/ResourcesListing';
import { StorefrontHero } from '../components/storefront/StorefrontHero';
import { FeaturedProduct } from '../components/storefront/FeaturedProduct';
import { FeaturedArticle } from '../components/storefront/FeaturedArticle';
import { TilesContainer } from '../components/storefront/TilesContainer';

function StorefrontForm({ params, rendering, page }: ContainerRenderingProps) {
  if (params?.FormId) return createElement(Form, { rendering, params: { ...params, FormId: params.FormId } });
  return page.mode.isEditing ? createElement('p', { className: 'panel' },
    page.locale === 'es-ES' ? 'Selecciona un formulario de Sitecore.' : 'Select a Sitecore form.') : null;
}

export const storefrontComponents = new Map<string, NonNullable<ReturnType<ComponentMap['get']>>>([
  ['StorefrontHero', StorefrontHero],
  ['ResourcesListing', ResourcesListing],
  ['PromoTile', PromoTile],
  ['PromoGrid', PromoGrid],
  ['PromoCarousel', PromoCarousel],
  ['ArticleSection', ArticleSection],
  ['FeaturedProduct', FeaturedProduct],
  ['FeaturedArticle', FeaturedArticle],
  ['TilesContainer', TilesContainer],
  ['Form', StorefrontForm],
]);
