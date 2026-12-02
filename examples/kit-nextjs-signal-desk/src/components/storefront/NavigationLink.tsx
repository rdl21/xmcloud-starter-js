'use client';

import Link, { useLinkStatus } from 'next/link';
import { useParams } from 'next/navigation';
import type { ComponentProps, ComponentPropsWithoutRef } from 'react';
import { createPortal } from 'react-dom';
import { copy } from '../../lib/content';
import { Spinner } from './Spinner';

function NavigationStatus() {
  const { pending } = useLinkStatus();
  const { locale } = useParams<{ locale: string }>();
  if (!pending) return null;
  const label = copy[locale === 'es' ? 'es' : 'en'].loading;

  return createPortal(
    <div className="navigation-status" role="status">
      <div className="navigation-status-indicator"><Spinner />{label}</div>
    </div>,
    document.body,
  );
}

export function NavigationLink({ children, ...props }: ComponentProps<typeof Link>) {
  return <Link {...props}>{children}<NavigationStatus /></Link>;
}

export function SitePageLink({ href, editorHref, onClick, ...props }: ComponentPropsWithoutRef<'a'> & {
  href: string; editorHref?: string;
}) {
  if (!editorHref) return <NavigationLink href={href} onClick={onClick} {...props} />;

  return <a {...props} href={editorHref} target="_blank" rel="noopener noreferrer" onClick={(event) => {
    const canvasCanceledNavigation = event.defaultPrevented;
    onClick?.(event);
    // The Page Builder canvas cancels native anchor navigation during capture.
    if (canvasCanceledNavigation) window.open(editorHref, '_blank', 'noopener,noreferrer');
  }} />;
}
