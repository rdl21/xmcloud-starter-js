'use client';

import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';

export function ShowcaseTabList({ label, tabs }: {
  label: string;
  tabs: { id: string; label: string; content: ReactNode }[];
}) {
  const id = useId();
  const [selection, setSelection] = useState(tabs[0].id);
  const selected = tabs.some((tab) => tab.id === selection) ? selection : tabs[0].id;

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let target: number;
    switch (event.key) {
      case 'ArrowLeft': target = (index + tabs.length - 1) % tabs.length; break;
      case 'ArrowRight': target = (index + 1) % tabs.length; break;
      case 'Home': target = 0; break;
      case 'End': target = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    setSelection(tabs[target].id);
    event.currentTarget.ownerDocument.getElementById(`${id}-tab-${target}`)?.focus();
  }

  return <>
    <div role="tablist" aria-label={label} className="showcase-tablist">
      {tabs.map((tab, index) => <button key={tab.id} type="button" role="tab" id={`${id}-tab-${index}`}
        aria-controls={`${id}-panel-${index}`} aria-selected={selected === tab.id}
        tabIndex={selected === tab.id ? 0 : -1} onClick={() => setSelection(tab.id)}
        onKeyDown={(event) => navigate(event, index)}>{tab.label}</button>)}
    </div>
    {tabs.map((tab, index) => <div key={tab.id} role="tabpanel" id={`${id}-panel-${index}`}
      aria-labelledby={`${id}-tab-${index}`} hidden={selected !== tab.id} tabIndex={0}
      className="showcase-tabpanel">{tab.content}</div>)}
  </>;
}

export function DismissibleAnnouncement({ children, label }: { children: ReactNode; label: string }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  return <aside className="showcase-announcement">
    <div>{children}</div>
    <button className="showcase-dismiss" type="button" aria-label={label} onClick={() => setDismissed(true)}>
      <span aria-hidden="true">×</span>
    </button>
  </aside>;
}
