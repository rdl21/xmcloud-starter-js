import { Form, type ComponentMap } from '@sitecore-content-sdk/nextjs';
import { createElement } from 'react';
import { ArticleSection, CallToAction, PromoRow, PromoTile } from '../components/storefront/DemoContent';
import type { ContainerRenderingProps } from '../components/storefront/DemoContent.props';
import { PromoCarousel, PromoGrid } from '../components/storefront/PromoLayouts';
import { ResourcesListing } from '../components/storefront/ResourcesListing';
import { SearchExperience } from '../components/storefront/SearchExperience';
import { StorefrontHero } from '../components/storefront/StorefrontHero';
import { StorefrontFaq, StorefrontFaqQuestion } from '../components/storefront/StorefrontFaq';
import { FeaturedProduct } from '../components/storefront/FeaturedProduct';
import { RecommendedProducts } from '../components/storefront/RecommendedProducts';
import { FeaturedArticle } from '../components/storefront/FeaturedArticle';
import { TilesContainer } from '../components/storefront/TilesContainer';
import {
  ShowcaseAnnouncement, ShowcaseComparison, ShowcaseComparisonRow, ShowcaseLogo, ShowcaseLogos,
  ShowcaseMetric, ShowcaseMetrics, ShowcaseSection, ShowcaseTabPanel, ShowcaseTabs, ShowcaseTestimonial,
} from '../components/storefront/ShowcaseComponents';
import { StorefrontLinkList, StorefrontNavigation, StorefrontPageContent, StorefrontPromo,
  StorefrontRichText, StorefrontTitle } from '../components/storefront/StandardContent';
import { StorefrontColumnSplitter, StorefrontContainer, StorefrontRowSplitter } from '../components/storefront/StandardLayout';

function StorefrontForm({ params, rendering, page }: ContainerRenderingProps) {
  if (params?.FormId) return createElement(Form, { rendering, params: { ...params, FormId: params.FormId } });
  return page.mode.isEditing ? createElement('p', { className: 'panel' },
    page.locale === 'es-ES' ? 'Selecciona un formulario de Sitecore.' : 'Select a Sitecore form.') : null;
}

export const storefrontComponents = new Map<string, NonNullable<ReturnType<ComponentMap['get']>>>([
  ['StorefrontHero', StorefrontHero],
  ['StorefrontFaq', StorefrontFaq],
  ['StorefrontFaqQuestion', StorefrontFaqQuestion],
  ['ResourcesListing', ResourcesListing],
  ['SearchExperience', SearchExperience],
  ['PromoTile', PromoTile],
  ['PromoRow', PromoRow],
  ['CallToAction', CallToAction],
  ['PromoGrid', PromoGrid],
  ['PromoCarousel', PromoCarousel],
  ['ArticleSection', ArticleSection],
  ['FeaturedProduct', FeaturedProduct],
  ['RecommendedProducts', RecommendedProducts],
  ['FeaturedArticle', FeaturedArticle],
  ['TilesContainer', TilesContainer],
  ['ShowcaseSection', ShowcaseSection],
  ['ShowcaseTabs', ShowcaseTabs],
  ['ShowcaseTabPanel', ShowcaseTabPanel],
  ['ShowcaseMetrics', ShowcaseMetrics],
  ['ShowcaseMetric', ShowcaseMetric],
  ['ShowcaseComparison', ShowcaseComparison],
  ['ShowcaseComparisonRow', ShowcaseComparisonRow],
  ['ShowcaseTestimonial', ShowcaseTestimonial],
  ['ShowcaseLogos', ShowcaseLogos],
  ['ShowcaseLogo', ShowcaseLogo],
  ['ShowcaseAnnouncement', ShowcaseAnnouncement],
  ['SignalDeskRichText', StorefrontRichText],
  ['Form', StorefrontForm],
  ['Navigation', StorefrontNavigation],
  ['LinkList', StorefrontLinkList],
  ['PageContent', StorefrontPageContent],
  ['Promo', StorefrontPromo],
  ['RichText', StorefrontRichText],
  ['Title', StorefrontTitle],
  ['Container', StorefrontContainer],
  ['ColumnSplitter', StorefrontColumnSplitter],
  ['RowSplitter', StorefrontRowSplitter],
]);
