'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

export function MobileMenu({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  return <div className="mobile-menu" ref={menu}
    onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}
    onKeyDown={(event) => {
      if (!open || event.key !== 'Escape') return;
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    }}>
    <button type="button" className="header-icon mobile-menu-toggle" aria-label={label}
      aria-controls={panelId} aria-expanded={open} ref={trigger} onClick={() => setOpen(!open)}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
        strokeLinecap="round" aria-hidden="true">
        <path d={open ? 'm6 6 12 12M18 6 6 18' : 'M4 6h16M4 12h16M4 18h16'} />
      </svg>
    </button>
    <nav id={panelId} className="mobile-menu-panel" aria-label={label} hidden={!open}
      onClick={(event) => {
        if (event.target instanceof Element && event.target.closest('a[href]')) setOpen(false);
      }}>
      {children}
    </nav>
  </div>;
}
