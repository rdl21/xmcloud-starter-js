import Image from 'next/image';
import { Image as SitecoreImage, Text, type ImageField } from '@sitecore-content-sdk/nextjs';
import { NavigationLink, SitePageLink } from './NavigationLink';
import type { ReactNode } from 'react';
import { auth, authLink, type AccountAudience } from '../../lib/auth';
import { copy, formatPrice, type AssetName, type Locale } from '../../lib/content';
import { readEditableText, readImage, type CmsFields } from '../../lib/sitecore';
import { SearchDialog } from './SearchDialog';
import { AccountMenu } from './AccountMenu';
import { MobileMenu } from './MobileMenu';
import { MenuIcon } from './MenuIcon';

function BrandLink({ locale, editorHref }: { locale: Locale; editorHref?: string }) {
  return <SitePageLink className="wordmark" href={`/${locale}`} editorHref={editorHref}>
    <Image src="/images/signal-desk-logo.svg" alt="Signal & Desk" width={132} height={25} unoptimized />
  </SitePageLink>;
}

export function CartIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 4h2l2.4 10.4a1 1 0 0 0 1 .8h9.1a1 1 0 0 0 1-.8L20 7H6" />
    <circle cx="9" cy="19" r="1" /><circle cx="17" cy="19" r="1" />
  </svg>;
}

export function Asset({ fields, kind, eager, category, editing, image: suppliedImage, sizes }: {
  fields: CmsFields; kind?: AssetName; eager?: boolean; category?: boolean; editing?: boolean;
  image?: { src: string; alt: string }; sizes?: string;
}) {
  const image = readImage(fields);
  const src = suppliedImage?.src ?? image?.src ?? (kind && `/images/${kind}.webp`);
  const editableImage = editing && !readEditableText(fields, 'DamCover')?.value
    ? fields?.Image as ImageField | undefined : undefined;
  if (!src && !editableImage) return null;
  const fitIcon = category && image?.width && image.height && image.width / image.height < 1.25;
  const variant = category ? `category-art${fitIcon ? ' category-art-icon' : ''}` : kind ? `asset-${kind}` : '';
  return (
    <div className={`asset ${variant}`.trimEnd()}>
      {editableImage ? <SitecoreImage field={image ? { ...editableImage, value: { ...editableImage.value, src: image.src } } : editableImage}
        className="editable-asset-image" />
        : src && <Image src={src} alt={suppliedImage?.alt || image?.alt || ''} fill
          unoptimized={Boolean(suppliedImage || image)} preload={eager}
          sizes={sizes ?? '(max-width: 720px) 100vw, 55vw'} />}
    </div>
  );
}

export function Storefront({ locale, path, audience, avatar, quantity, children, editorLinks, isPreview }: {
  locale: Locale; path: string; audience: AccountAudience | 'guest'; avatar?: string; quantity: number; children: ReactNode;
  editorLinks?: Record<string, string>;
  isPreview?: boolean;
}) {
  const t = copy[locale];
  const alternate = locale === 'en' ? 'es' : 'en';
  const navigation = [
    { section: 'shop', label: t.shop },
    { section: 'resources', label: t.resources },
    { section: 'business', label: t.business },
    { section: 'support', label: t.support },
    { section: 'about', label: t.about },
  ] as const;
  const footerGroups: { title: string; links: { section: string; label: string; anchor?: string }[] }[] = [
    { title: t.shop, links: [{ section: 'shop', label: locale === 'es' ? 'Ver todo el equipo' : 'Browse all gear' },
      { section: 'cart', label: t.cart }] },
    { title: t.resources, links: [{ section: 'resources', label: t.guides }, { section: 'business', label: t.business }] },
    { title: t.helpAndAbout, links: [{ section: 'support', label: t.help },
      { section: 'support', anchor: '#faq', label: locale === 'es' ? 'Preguntas frecuentes' : 'FAQs' },
      { section: 'locations', label: t.locations },
      { section: 'contact', label: t.contact }, { section: 'about', label: t.about }] },
  ];
  const editorHref = (section: string) => editorLinks?.[section];
  const navigationLabel = locale === 'en' ? 'Main navigation' : 'Navegación principal';
  const pageLinks = (withIcons = false) => navigation.map(({ section, label }) => (
    <SitePageLink key={section} href={`/${locale}/${section}`} editorHref={editorHref(section)}
      aria-current={path === section ? 'page' : path.startsWith(`${section}/`) ? 'location' : undefined}>
      {withIcons && <MenuIcon name={section} />}
      {label}
    </SitePageLink>
  ));
  const languageHref = `/${alternate}${path ? '/' + path : ''}`;
  const languageLabel = alternate === 'es' ? 'Español' : 'English';
  return (
    <div className="signal-desk-storefront">
      <header className="shell topbar">
        <BrandLink locale={locale} editorHref={editorHref('')} />
        <nav className="primary-nav" aria-label={navigationLabel}>{pageLinks()}</nav>
        <div className="tools">
          <SearchDialog locale={locale} isPreview={isPreview} />
          <NavigationLink className="header-language" href={languageHref} hrefLang={alternate} lang={alternate}
            aria-label={languageLabel}>{alternate.toUpperCase()}</NavigationLink>
          <SitePageLink href={`/${locale}/cart`} editorHref={editorHref('cart')} className="header-cart"
            aria-current={path === 'cart' ? 'page' : undefined}
            aria-label={quantity > 0 ? `${t.cart} (${quantity})` : t.cart}>
            <CartIcon />
            <span className="cart-label">{t.cart}</span>
            {quantity > 0 && <span className="count" aria-hidden="true">{quantity}</span>}
          </SitePageLink>
          {auth && <AccountMenu key={`${locale}:${path}:${audience}`} locale={locale}
            authHref={audience === 'guest' ? authLink(locale, false, 'account') : authLink(locale, true)}
            audience={audience} avatar={avatar} onProfile={path === 'account'} />}
          <MobileMenu key={`${locale}:${path}`} label={navigationLabel}>
            {pageLinks(true)}
            <div className="mobile-menu-language">
              <NavigationLink href={languageHref} hrefLang={alternate} lang={alternate}>
                <MenuIcon name="language" />
                {languageLabel}
              </NavigationLink>
            </div>
          </MobileMenu>
        </div>
      </header>
      <main className="shell">
        {children}
      </main>
      <footer className="footer">
        <div className="shell">
          <div className="footer-content">
            <div className="footer-brand">
              <BrandLink locale={locale} editorHref={editorHref('')} />
              <p>{t.intro}</p>
            </div>
            <nav className="footer-nav" aria-label={locale === 'es' ? 'Enlaces del pie de página' : 'Footer navigation'}>
              {footerGroups.map(({ title, links }) => <section key={title}>
                <h2>{title}</h2>
                <ul>{links.map(({ section, label, anchor = '' }) => <li key={section + anchor}>
                  <SitePageLink href={`/${locale}/${section}${anchor}`} editorHref={editorHref(section)}
                    aria-current={path === section && !anchor ? 'page' : undefined}>{label}</SitePageLink>
                </li>)}</ul>
              </section>)}
            </nav>
          </div>
          <p className="footer-bottom">© {new Date().getUTCFullYear()} Signal &amp; Desk</p>
        </div>
      </footer>
    </div>
  );
}

export function ListingCard({ locale, path, asset, fields, title, price, kind, summary, editing, image }: {
  locale: Locale; path: string; asset?: AssetName; fields: CmsFields; title: string; price?: number;
  kind?: 'category' | 'article'; summary?: string; editing?: boolean; image?: { src: string; alt: string };
}) {
  if (editing) {
    const titleField = readEditableText(fields, 'Title');
    const summaryField = readEditableText(fields, 'Summary');
    return <div className={`card${kind === 'category' ? ' category-card' : ''}`}>
      <Asset fields={fields} category={kind === 'category'} editing />
      <div className="category-copy">
        <div>
          {titleField ? <Text field={titleField} tag="h3" /> : <h3>{title}</h3>}
          {summaryField ? <Text field={summaryField} tag="p" /> : summary && <p>{summary}</p>}
        </div>
      </div>
    </div>;
  }
  if (kind === 'category') {
    return <NavigationLink className="card category-card" href={`/${locale}/${path}`}>
      <Asset fields={fields} category />
      <div className="category-copy">
        <div><h3>{title}</h3>{summary && <p>{summary}</p>}</div>
        <span className="category-arrow" aria-hidden="true">↗</span>
      </div>
    </NavigationLink>;
  }

  return <NavigationLink className={kind === 'article' ? 'card article-card' : 'card'} href={`/${locale}/${path}`}>
    <Asset fields={fields} kind={asset} image={image} />
    <div className="card-copy"><h3>{title}</h3>{price !== undefined && <span>{formatPrice(locale, price)}</span>}</div>
  </NavigationLink>;
}
