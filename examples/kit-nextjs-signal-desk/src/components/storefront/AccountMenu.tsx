'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import type { AccountAudience } from '../../lib/auth';
import { copy, type Locale } from '../../lib/content';
import { NavigationLink } from './NavigationLink';
import { MenuIcon } from './MenuIcon';

export function AccountMenu({ locale, authHref, audience, avatar, onProfile }: {
  locale: Locale;
  authHref: string;
  audience: AccountAudience | 'guest';
  avatar?: string;
  onProfile: boolean;
}) {
  const t = copy[locale];
  const signedIn = audience !== 'guest';
  const business = audience === 'business_buyer';
  const accountType = business ? t.businessAccount : t.personalAccount;
  const label = signedIn ? `${t.account} · ${accountType}` : t.account;
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const id = useId();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) setOpen(false);
    }

    document.addEventListener('pointerdown', dismissOutside);
    return () => document.removeEventListener('pointerdown', dismissOutside);
  }, [open]);

  return (
    <div className="account-menu" ref={menu}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (!open || event.key !== 'Escape') return;
        event.preventDefault();
        setOpen(false);
        toggle.current?.focus();
      }}>
      <button type="button" className="header-icon account-toggle" ref={toggle}
        aria-label={label} title={signedIn ? accountType : undefined}
        aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {avatar ? <Image className="account-avatar" src={avatar} alt="" width={34} height={34} unoptimized />
        : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="8" r="3" />
          <path d="M5.5 19a6.5 6.5 0 0 1 13 0" />
        </svg>}
        {signedIn && <span className="account-role-badge" data-business={business} aria-hidden="true">
          <MenuIcon name={business ? 'business' : 'profile'} />
        </span>}
      </button>
      <div id={id} className="account-menu-panel" hidden={!open}>
        {signedIn && <>
          <p className="account-menu-type">{accountType}</p>
          <NavigationLink href={`/${locale}/account`}
            onNavigate={() => setOpen(false)} aria-current={onProfile ? 'page' : undefined}>
            <MenuIcon name="profile" />
            {t.profile}
          </NavigationLink>
          <hr className="account-menu-divider" />
        </>}
        <a className={signedIn ? 'account-menu-signout' : undefined} href={authHref}>
          <MenuIcon name={signedIn ? 'signOut' : 'signIn'} />
          {signedIn ? t.signOut : t.signIn}
        </a>
      </div>
    </div>
  );
}
