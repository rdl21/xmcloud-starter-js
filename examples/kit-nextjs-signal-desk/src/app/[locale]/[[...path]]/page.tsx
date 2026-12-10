import type { Metadata } from 'next';
import { AppPlaceholder, CdpHelper, normalizePersonalizedRewrite, RichText, Text } from '@sitecore-content-sdk/nextjs';
import { NavigationLink } from '../../../components/storefront/NavigationLink';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { randomUUID } from 'node:crypto';
import { DemoAnalytics } from '../../../components/storefront/DemoAnalytics';
import { AccountDetails } from '../../../components/storefront/AccountDetails';
import { SitecorePageContext } from '../../../components/storefront/EditingPreview';
import { LocationsMap } from '../../../components/storefront/LocationsMap';
import { SearchResults } from '../../../components/storefront/SearchResults';
import { ShopCatalog } from '../../../components/storefront/ShopCatalog';
import { SetupAssistant } from '../../../components/storefront/SetupAssistant';
import { PendingButton } from '../../../components/storefront/PendingButton';
import { CartDetails } from '../../../components/storefront/CartDetails';
import { QuoteRequest } from '../../../components/storefront/QuoteRequest';
import { QuoteSummary } from '../../../components/storefront/QuoteSummary';
import { QuantitySelect } from '../../../components/storefront/QuantitySelect';
import { Asset, ListingCard, Storefront } from '../../../components/storefront/Storefront';
import { ResourcesListing } from '../../../components/storefront/ResourcesListing';
import { StorefrontHero } from '../../../components/storefront/StorefrontHero';
import { auth, authLink, getAccount } from '../../../lib/auth';
import { getCart, maxCartQuantity, quoteCartKey } from '../../../lib/cart';
import { listShopCategories } from '../../../lib/content-hub-catalog';
import { accountPage, commercePages, copy, formatPrice, isGuidePath, isLocale, productDetailsPage, sitecoreLanguages, storefrontPaths } from '../../../lib/content';
import { availableStock } from '../../../lib/demo-inventory';
import { getShopPage, products, productSku, resolveProduct } from '../../../lib/products';
import { analyticsProfile } from '../../../lib/profile';
import { getCmsPage, getCmsPreview, getGuideKind, getGuideTree, getHeroFields, getPageBuilderNavigationLinks, getResourceEditingFields, getResourcePage, readEditableText, readImage, readText } from '../../../lib/sitecore';
import { findMatches } from '../../../lib/search';
import { storefrontComponents } from '../../../lib/storefront-renderings';
import { editCart } from '../actions';
import sitecoreConfig from '../../../../sitecore.config';

type PageProps = {
  params: Promise<{ locale: string; path?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function route(params: PageProps['params'], { metadata = false } = {}) {
  const { locale, path: rewrittenPath = [] } = await params;
  const cmsPath = rewrittenPath.join('/');
  const slug = normalizePersonalizedRewrite(`/${cmsPath}`).slice(1);
  const path = slug ? slug.split('/') : [];
  const guidePath = isGuidePath(slug);
  const resourceRoute = slug === 'resources' || guidePath;
  if (!isLocale(locale)) notFound();
  const sku = productSku(slug);
  const commercePage = sku ? productDetailsPage : commercePages.includes(slug) ? slug : undefined;
  const contentRoute = storefrontPaths.includes(slug) || guidePath || Boolean(commercePage);
  const preview = slug === 'checkout' ? undefined : await getCmsPreview(locale);
  if (!contentRoute && slug !== 'checkout' && !preview) notFound();
  if (slug === accountPage && preview && preview.layout.sitecore.route?.name.toLowerCase() !== accountPage) notFound();
  if (slug === productDetailsPage && !preview) notFound();
  const product = sku || slug === productDetailsPage
    ? await resolveProduct(sku ?? products[0].sku, locale) : undefined;
  if (sku && !product) notFound();
  const resource = resourceRoute && !preview ? await getResourcePage(locale, slug) : undefined;
  const page = preview ?? (contentRoute && (metadata || slug !== 'quote')
    ? await getCmsPage(locale, sku ? productDetailsPage : metadata ? slug : cmsPath) : undefined);
  const item = page?.layout.sitecore.route;
  const kind = guidePath ? resource?.kind ?? getGuideKind(item?.templateId) : undefined;
  if (guidePath && ((!kind && !preview) || (kind === 'category' && path.length !== 2))) notFound();
  const fields = resource?.fields ?? item?.fields;
  const guide = kind ? {
    kind,
    title: readText(fields, 'Title', resource?.name || item?.displayName || item?.name || slug),
    summary: readText(fields, 'Summary', ''),
    body: readText(fields, 'Body', ''),
  } : undefined;
  return { locale, slug, fields, preview, page, product, guide, commercePage };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug, fields, preview, product, guide } = await route(params, { metadata: true });
  const t = copy[locale];
  if (slug === accountPage) {
    return { title: `${readText(fields, 'Title', t.account)} | Signal & Desk`, robots: { index: false, follow: false } };
  }
  const titles: Record<string, string> = { '': t.title, shop: t.shop, resources: t.resources,
    business: t.business, about: t.about, support: t.support, contact: t.contact, locations: t.locations,
    search: t.search, cart: t.cart, checkout: t.checkout, quote: t.quote, [productDetailsPage]: t.productDetails };
  const pageTitle = (product ? [product.title] : [readText(fields, 'SeoTitle', ''), readText(fields, 'Title', ''), guide?.title])
    .map((value) => value?.trim())
    .find((value) => value && value !== '$name') ?? titles[slug] ?? t.title;
  const brand = 'Signal & Desk';
  const title = pageTitle.toLowerCase().includes(brand.toLowerCase()) ? pageTitle : `${pageTitle} | ${brand}`;
  const summaries: Record<string, string> = { business: t.businessIntro, about: t.aboutIntro, support: t.supportIntro,
    contact: t.contactIntro, locations: t.locationsIntro, search: t.searchStart, checkout: t.checkoutNote,
    quote: t.quoteReviewIntro };
  const summary = guide?.summary || summaries[slug] || t.intro;
  const description = product
    ? product.summary.trim() || product.details.trim() || product.title
    : readText(fields, 'SeoDescription', readText(fields, 'Summary', summary)).trim();
  const keywords = product ? [product.title, product.sku]
    : readText(fields, 'SeoKeywords', '').split(/[,\r\n]+/).map((keyword) => keyword.trim()).filter(Boolean);
  const origin = URL.parse(process.env.NEXT_PUBLIC_SITE_URL ?? '')?.origin;
  const suffix = product ? '/' + product.path : slug ? '/' + slug : '';
  const indexable = !preview && (Boolean(product || guide) || storefrontPaths.includes(slug));
  const metadata: Metadata = { title, description, robots: { index: indexable, follow: true } };
  if (keywords.length) metadata.keywords = keywords;
  if (indexable && product?.recommendationTags) {
    const { audiences, useCases } = product.recommendationTags;
    metadata.other = {
      ...(audiences.length && { 'signal-desk-recommendation-audiences': audiences }),
      ...(useCases.length && { 'signal-desk-recommendation-use-cases': useCases }),
    };
  }
  if (!origin || !indexable) return metadata;

  const localizedUrl = (language: typeof locale, path = suffix) => new URL(`/${language}${path}`, origin).href;
  const canonical = localizedUrl(locale);
  const alternate = locale === 'en' ? 'es' : 'en';
  let alternateUrl: string | undefined;
  if (product) {
    const alternateProduct = await resolveProduct(product.sku, alternate);
    if (alternateProduct) alternateUrl = localizedUrl(alternate, '/' + alternateProduct.path);
  } else if (guide) {
    const translation = await getGuideTree(alternate);
    const translated = [...translation.articles, ...translation.categories]
      .some(({ path }) => localizedUrl(alternate, '/' + path) === localizedUrl(alternate));
    if (translated) alternateUrl = localizedUrl(alternate);
  } else {
    alternateUrl = localizedUrl(alternate);
  }

  const pageImage = product ? product.image : readImage(fields);
  const fallbackImage = product ? product.asset : 'workspace';
  const image = pageImage ? { url: pageImage.src, alt: pageImage.alt } : fallbackImage && {
    url: new URL(`/images/${fallbackImage}.webp`, origin).href,
    alt: product?.title ?? brand,
  };
  const images = image ? [image] : undefined;
  const socialLocale = (language: typeof locale) => language === 'es' ? 'es_ES' : 'en_US';
  return {
    ...metadata,
    alternates: {
      canonical,
      languages: {
        [sitecoreLanguages[locale]]: canonical,
        ...(alternateUrl && { [sitecoreLanguages[alternate]]: alternateUrl }),
        ...(!product && !guide && { 'x-default': localizedUrl('en') }),
      },
    },
    openGraph: {
      title, description, images, url: canonical, siteName: brand, locale: socialLocale(locale),
      alternateLocale: alternateUrl ? [socialLocale(alternate)] : undefined,
      type: guide?.kind === 'article' ? 'article' : 'website',
    },
    twitter: { card: images ? 'summary_large_image' : 'summary', title, description, images },
  };
}

export default async function Page({ params, searchParams }: PageProps) {
  const { locale, slug, fields, preview, page, product, guide, commercePage } = await route(params);
  const t = copy[locale];
  const isAccount = slug === accountPage;
  if (isAccount && !preview && !auth) notFound();
  const [query, account, cartState] = await Promise.all([
    searchParams, isAccount && preview ? undefined : getAccount(), getCart(),
  ]);
  if (isAccount && !preview && !account) redirect(authLink(locale, false, accountPage));
  const audience = account?.audience ?? 'guest';
  const businessBuyer = audience === 'business_buyer';
  const { items: cart, revision } = cartState;
  const setupPreview = process.env.NODE_ENV === 'development' && !preview &&
    (query.setupPreview === 'meeting-room' || query.setupPreview === 'desk' || query.setupPreview === 'chooser')
    ? query.setupPreview : undefined;
  const link = (path: string) => `/${locale}/${path}`;
  if (product && !preview && slug !== product.path) {
    permanentRedirect(link(product.path) + (query.stock === '1' ? '?stock=1' : ''));
  }
  const search = typeof query.q === 'string' ? query.q.trim().slice(0, 100) : '';
  const searchFilters = [
    { label: t.all, type: 'all' },
    { label: t.products, type: 'products', kind: 'product' },
    { label: t.guides, type: 'guides', kind: 'guide' },
    { label: locale === 'es' ? 'Documentos' : 'Documents', type: 'documents', kind: 'pdf' },
  ] as const;
  const searchFilter = searchFilters.find(({ type }) => type === query.type) ?? searchFilters[0];
  const searchKind = 'kind' in searchFilter ? searchFilter.kind : undefined;
  const requestedPage = typeof query.page === 'string' && /^\d+$/.test(query.page) ? Number(query.page) : 1;
  const searchPage = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const searchHref = (type: string, pageNumber = 1) => {
    const params = new URLSearchParams({ q: search });
    if (type !== 'all') params.set('type', type);
    if (pageNumber > 1) params.set('page', String(pageNumber));
    return link(`search?${params}`);
  };
  const isCartPage = slug === 'cart' || slug === 'checkout' || (slug === 'quote' && businessBuyer);
  const quotePreview = slug === 'quote' && Boolean(preview);
  const cartEntries: [string, number][] = quotePreview
    ? [[products[0].sku, 2], [products[1].sku, 1]]
    : isCartPage ? Object.entries(cart) : [];
  const cartLines = await Promise.all(cartEntries.map(async ([sku, count]) => ({
    sku, count, maxQuantity: Math.min(maxCartQuantity, availableStock(sku)),
    product: await resolveProduct(sku, locale).catch(error => {
      console.error('Unable to load cart product', sku, error);
      return undefined;
    }),
  })));
  const fallbackTiles = slug === '' && !page?.layout.sitecore.route
    ? (await Promise.all(products.map(({ sku }) => resolveProduct(sku, locale).catch((error: unknown) => {
      console.error('Unable to load a featured product', sku, error);
      return undefined;
    })))).flatMap((item) => item ? [{ ...item, fields: undefined }] : []) : [];
  const [guideCards, matches, heroFields, shopPage, shopCategories, editorLinks] = await Promise.all([
    slug === 'resources' || guide?.kind === 'category'
      ? getGuideTree(locale, Boolean(preview)).then(({ categories, uncategorized }) =>
        slug === 'resources' ? [...categories, ...uncategorized]
          : categories.find(({ path }) => path === slug)?.articles ?? [])
      : [],
    slug === 'search' && typeof query.q === 'string'
      ? findMatches(locale, search, { page: searchPage, kind: searchKind }) : undefined,
    slug === '' ? getHeroFields(locale) : undefined,
    slug === 'shop' ? getShopPage(locale).catch(error => { console.error('Unable to load Shop products', error); }) : undefined,
    slug === 'shop' ? listShopCategories(locale).catch(error => {
      console.error('Unable to load Shop categories', error);
      return [];
    }) : [],
    preview?.mode.isEditing ? getPageBuilderNavigationLinks(locale) : undefined,
  ]);
  const productStock = product ? availableStock(product.sku) : 0;
  const addLimit = product ? Math.min(productStock, maxCartQuantity) - (cart[product.sku] ?? 0) : 0;
  const stockShortage = cartLines.some(line => line.product?.price === undefined || line.count > line.maxQuantity);
  const checkoutRevision = slug === 'checkout' && cartLines.length ? revision ?? randomUUID() : undefined;
  const quoteComplete = slug === 'quote' && businessBuyer && !quotePreview && query.complete === '1' && !cartLines.length;
  const quantity = Object.values(cart).reduce((sum, count) => sum + count, 0);
  const total = cartLines.reduce((sum, line) => sum + (line.product?.price ?? 0) * line.count, 0);
  const heading = readText(fields, 'Title', t.title);
  const origin = process.env.NEXT_PUBLIC_SITE_URL;
  const productImage = product?.image?.src ?? (product?.asset && origin && new URL(`/images/${product.asset}.webp`, origin).href);
  const productSchema = product && {
    '@context': 'https://schema.org', '@type': 'Product', name: product.title, sku: product.sku,
    description: product.summary, ...(productImage && { image: productImage }),
    ...(product.price !== undefined && { offers: { '@type': 'Offer', priceCurrency: 'USD', price: product.price } }),
  };

  const signal = product ? 'PRODUCT_VIEW'
    : guide?.kind === 'article' ? 'ARTICLE_VIEW'
    : guide?.kind === 'category' ? 'RESOURCE_CATEGORY_VIEW'
    : slug === 'checkout' && query.complete === '1' ? 'DEMO_CHECKOUT_COMPLETE'
    : undefined;

  const editableText = (key: string, value: string, Tag: 'h1' | 'p' | 'span') => {
    const field = preview?.mode.isEditing ? readEditableText(fields, key) : undefined;
    return field ? <Text field={field} tag={Tag} /> : <Tag>{value}</Tag>;
  };
  const renderCards = (entries: (typeof fallbackTiles[number] | typeof guideCards[number])[]) =>
    entries.map((entry) => <ListingCard key={entry.path} locale={locale} {...entry} />);
  const resourceCards = slug === 'resources' && preview?.mode.isEditing
    ? await Promise.all(guideCards.map(async (card) => ({
      ...card, fields: await getResourceEditingFields(locale, card.id) ?? card.fields,
    })))
    : guideCards;
  const resourceListing = { locale, cards: resourceCards, pageFields: fields };
  const heroDefaults = {
    locale, eyebrow: t.visitor, title: heading, summary: readText(fields, 'Summary', t.intro),
    cta: t.feature, href: link('shop'),
  };
  const layoutRoute = page?.layout.sitecore.route;
  const cmsLanguage = layoutRoute?.itemLanguage || sitecoreLanguages[locale];
  const cmsPageView = layoutRoute?.itemId ? {
    page: layoutRoute.name,
    language: cmsLanguage,
    pageVariantId: CdpHelper.getPageVariantId(
      layoutRoute.itemId,
      cmsLanguage,
      page?.layout.sitecore.context.variantId as string ?? '',
      sitecoreConfig?.personalize?.scope,
    ),
  } : undefined;
  const renderPlaceholder = (region: 'header' | 'main' | 'footer') => {
    if (!layoutRoute || !page) return null;
    const key = `signal-desk-${region}`;
    const legacyKey = `headless-${region}`;
    const name = key in layoutRoute.placeholders || !(legacyKey in layoutRoute.placeholders) ? key : legacyKey;
    const configured = layoutRoute.placeholders[name]?.some((component) =>
      'componentName' in component && storefrontComponents.has(component.componentName));
    return configured || preview?.mode.isEditing
      ? <AppPlaceholder name={name} rendering={layoutRoute} page={page} componentMap={storefrontComponents}
        passThroughComponentProps={{ heroDefaults, resourceListing }} />
      : null;
  };
  const primaryContent = renderPlaceholder('main');
  const bottomContent = renderPlaceholder('footer');
  const genericPreview = preview && !storefrontPaths.includes(slug) && !commercePage && !guide;
  const articleBody = guide?.kind === 'article' ? readEditableText(fields, 'Body') : undefined;
  const footerRenderings = layoutRoute?.placeholders['signal-desk-footer'] ?? layoutRoute?.placeholders['headless-footer'];
  const legacyFeaturedTiles = footerRenderings?.length && footerRenderings.every((rendering) =>
    'componentName' in rendering && ['FeaturedProduct', 'FeaturedArticle'].includes(rendering.componentName));

  const storefront = (
    <Storefront locale={locale} path={slug} audience={audience} avatar={account?.avatar} quantity={quantity} editorLinks={editorLinks}
      isPreview={Boolean(preview)}>
      {renderPlaceholder('header')}
      {genericPreview && primaryContent}
      {commercePage && slug !== 'quote' && primaryContent}
      {isAccount && <AccountDetails locale={locale} account={account} fields={fields} editing={preview?.mode.isEditing} />}
      {slug === 'shop' && !preview && businessBuyer && query.quote === '1' && <p role="status">{t.quoteCartIntro}</p>}
      {slug === '' && <>
        {primaryContent ?? <StorefrontHero fields={heroFields} heroDefaults={heroDefaults} />}
        {legacyFeaturedTiles || fallbackTiles.length > 0
          ? <section className="collection"><h2>{t.shortlist}</h2>
            <div className="cards">{bottomContent ?? renderCards(fallbackTiles)}</div>
          </section>
          : bottomContent}
      </>}

      {slug === 'shop' && <ShopCatalog key={locale} locale={locale} title={readText(fields, 'Title', t.shop)}
        categories={shopCategories} initialPage={shopPage || undefined} />}
      {slug === 'resources' && (primaryContent ?? <ResourcesListing resourceListing={resourceListing} />)}
      {slug === 'about' && <div className="about-page">
        <section className="about-intro">
          <div className="about-intro-copy">
            {editableText('Title', readText(fields, 'Title', t.about), 'h1')}
            {editableText('Summary', readText(fields, 'Summary', t.aboutIntro), 'p')}
          </div>
          <Asset fields={fields} editing={preview?.mode.isEditing} eager />
        </section>
        <div className="about-story">{primaryContent}</div>
      </div>}
      {(slug === 'support' || slug === 'contact' || slug === 'locations') && <>
        <section className="collection">
          {editableText('Title', readText(fields, 'Title', t[slug]), 'h1')}
          {editableText('Summary', readText(fields, 'Summary', t[`${slug}Intro`]), 'p')}
        </section>
        {slug === 'support' ? <div id="faq">{primaryContent}</div> : primaryContent}
        {slug === 'locations' && <LocationsMap locale={locale} />}
      </>}
      {guide?.kind === 'category' && <section className="collection">
        {editableText('Title', readText(fields, 'Title', guide?.title ?? t.resources), 'h1')}
        {(guide?.summary || readText(fields, 'Summary', '') || preview?.mode.isEditing) &&
          editableText('Summary', readText(fields, 'Summary', ''), 'p')}
        <Asset fields={fields} category editing={preview?.mode.isEditing} eager />
        {guideCards.length ? <div className="cards article-cards">{renderCards(guideCards)}</div> : <p>{t.noGuides}</p>}
        {primaryContent}
      </section>}
      {product && <section className={product.asset || product.image ? 'detail' : 'detail detail-without-image'}>
        <Asset fields={undefined} kind={product.asset} image={product.image} eager />
        <div><p className="eyebrow">{product.sku}</p><h1>{product.title}</h1><p>{product.summary}</p>
          <p>{product.details}</p>
          {product.price !== undefined && <p className="price">{formatPrice(locale, product.price)}</p>}
          <p>{productStock ? `${t.demoStock} · ${productStock.toLocaleString(locale)}` : t.outOfStock}</p>
          {query.stock === '1' && <p role="status">{t.stockChanged}</p>}
          {!preview && product.price !== undefined && <form className="product-purchase"
            action={editCart.bind(null, locale, 'add', product.sku, undefined)}>
            {addLimit > 0 && <QuantitySelect label={t.quantity} max={addLimit} />}
            <PendingButton className="purchase-button" disabled={addLimit <= 0}>{t.add}</PendingButton>
          </form>}
        </div>
        {!preview && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema).replace(/</g, '\\u003c') }} />}
      </section>}
      {guide?.kind === 'article' && <article className="article">
        {editableText('Title', guide.title, 'h1')}
        {(guide.summary || preview?.mode.isEditing) &&
          <div className="article-summary">{editableText('Summary', guide.summary, 'p')}</div>}
        <Asset fields={fields} editing={preview?.mode.isEditing} eager />
        <div className="article-body">
          {articleBody && (preview?.mode.isEditing || /^\s*<[a-z]/i.test(guide.body))
            ? <RichText field={articleBody} /> :
            guide.body.split(/\r?\n/).map((paragraph, index) => paragraph.trim() && <p key={index}>{paragraph}</p>)}
        </div>
        {primaryContent}
        <NavigationLink className="article-back" href={link('resources')}>
          <span aria-hidden="true">←</span> {t.resources}
        </NavigationLink>
      </article>}
      {slug === 'search' && <section className="collection search-page" data-search-source={matches?.source}><h1>{t.search}</h1>
        <form className="lookup" role="search" action={link('search')}>
          <input type="search" name="q" aria-label={t.search} placeholder={t.searchPlaceholder}
            defaultValue={search} maxLength={100} />
          {searchKind && <input type="hidden" name="type" value={searchFilter.type} />}
          <button className="button" type="submit">{t.search}</button>
        </form>
        <nav className="markets" aria-label={t.search}>
          {searchFilters.map(({ label, type }) =>
            <NavigationLink key={type} href={searchHref(type)}
              aria-current={searchFilter.type === type ? 'true' : undefined}>{label}</NavigationLink>)}
        </nav>
        {matches && <SearchResults locale={locale} results={matches.results}
          analytics={!preview && search && matches.indexMetrics ? {
            ...matches.indexMetrics, keyword: search, surface: 'results', resultSet: `${searchFilter.type}:${matches.page}`,
          } : undefined} />}
        {!matches?.results.length && <p className="search-page-message">{matches ? t.noResults : t.searchStart}</p>}
        {matches && matches.pageCount > 1 && <nav className="search-pagination"
          aria-label={locale === 'es' ? 'Páginas de resultados' : 'Search results pages'}>
          {matches.page > 1 && <NavigationLink className="button" prefetch={false}
            href={searchHref(searchFilter.type, matches.page - 1)} rel="prev">
            {locale === 'es' ? 'Anterior' : 'Previous'}
          </NavigationLink>}
          <span>{locale === 'es' ? `Página ${matches.page} de ${matches.pageCount}`
            : `Page ${matches.page} of ${matches.pageCount}`}</span>
          {matches.page < matches.pageCount && <NavigationLink className="button" prefetch={false}
            href={searchHref(searchFilter.type, matches.page + 1)} rel="next">
            {locale === 'es' ? 'Siguiente' : 'Next'}
          </NavigationLink>}
        </nav>}
      </section>}
      {slug === 'cart' && <CartDetails locale={locale} lines={cartLines} total={total}
        abandonmentStatus={query.abandonment} demoCartId={query.demoCartId}
        businessBuyer={businessBuyer} stockShortage={stockShortage} showStockMessage={query.stock === '1' || stockShortage} />}
      {slug === 'quote' && <section className="quote-page">
        {!quoteComplete && <h1>{t.quote}</h1>}
        {quoteComplete ? (
          <div className="submission-confirmation">
            <span className="submission-confirmation-icon" aria-hidden="true" />
            <div>
              <div role="status">
                <h1>{t.quoteDoneTitle}</h1>
                <p>{t.quoteDone}</p>
              </div>
              <NavigationLink className="button" href={link('shop')}>{t.continueShopping}</NavigationLink>
            </div>
          </div>
        ) : (businessBuyer || quotePreview) ? cartLines.length ? <>
          <p>{t.quoteReviewIntro}</p>
          <QuoteSummary locale={locale} lines={cartLines} total={total} isPreview={quotePreview} />
          <section className="quote-details" aria-labelledby="quote-details-title">
            <h2 id="quote-details-title">{t.quoteDetails}</h2>
            <QuoteRequest key={quoteCartKey(cartState)} locale={locale} reviewedCart={quoteCartKey(cartState)}
              company={quotePreview ? undefined : account?.profile.company}
              email={quotePreview ? undefined : account?.email} isPreview={quotePreview} />
          </section>
        </> : <>
          <p>{t.quoteCartIntro}</p>
          <NavigationLink className="button" href={link('shop?quote=1')}>{t.continueShopping}</NavigationLink>
        </> : <>
          <p>{auth ? t.businessAccess : t.authUnavailable}</p>
          {auth && audience === 'guest' && <a className="button" href={authLink(locale, false, 'quote')}>{t.signIn}</a>}
        </>}
      </section>}
      {slug === 'checkout' && <section className="panel">
        <h1>{t.checkout}</h1>
        {query.complete === '1' ? <p role="status">{t.confirmation}</p>
          : quantity ? <>
            {(query.stock === '1' || stockShortage) && <p role="status">{t.stockChanged}</p>}
            {cartLines.map(({ sku, count, product: item }) => <div className="actions" key={sku}>
              <p>{item ? <NavigationLink href={link(item.path)}>{item.title}</NavigationLink> : sku} · {t.quantity} {count}</p>
            </div>)}
            <p className="price">{t.total} {formatPrice(locale, total)}</p>
            <p>{t.checkoutNote}</p>
            <form action={editCart.bind(null, locale, 'complete', undefined, checkoutRevision)}>
              <PendingButton disabled={stockShortage}>{t.complete}</PendingButton>
            </form>
            {stockShortage && <NavigationLink href={link('cart')}>{t.cart}</NavigationLink>}
          </> : <p>{t.empty}</p>}
        <NavigationLink href={link('shop')}>{t.shop}</NavigationLink>
      </section>}
      {slug === 'business' && <><section className="detail">
        <Asset fields={fields} kind="workspace" eager />
        <div>{editableText('Title', readText(fields, 'Title', t.businessTitle), 'h1')}
          {editableText('Summary', readText(fields, 'Summary', t.businessIntro), 'p')}
          <p><NavigationLink href={link('resources')}>{t.resources}</NavigationLink></p>
          {!preview && <SetupAssistant locale={locale} scenario={setupPreview} />}
          {!preview && (businessBuyer
            ? <NavigationLink className="button" href={link(quantity ? 'quote' : 'shop?quote=1')}>{t.startQuote}</NavigationLink>
            : <><p>{auth ? t.businessAccess : t.authUnavailable}</p>
              {auth && audience === 'guest' && <a className="button" href={authLink(locale, false, 'quote')}>{t.signIn}</a>}
            </>)}
        </div>
      </section>{primaryContent}</>}
      {slug !== '' && bottomContent}
      {!preview && <DemoAnalytics locale={locale} page={slug || 'home'} visitorId={account?.visitorId}
        cmsPageView={cmsPageView} traits={account && { ...analyticsProfile(account.profile),
          ...(isAccount && { account_type: account.audience }) }} signal={signal} sku={product?.sku} />}
    </Storefront>
  );
  const hasForm = layoutRoute && Object.values(layoutRoute.placeholders).some((region) =>
    region.some((component) => 'componentName' in component && component.componentName === 'Form'));
  return page && (preview || hasForm)
    ? <SitecorePageContext page={page} editing={Boolean(preview)}>{storefront}</SitecorePageContext> : storefront;
}
