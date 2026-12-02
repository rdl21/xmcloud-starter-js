const paths = {
  shop: 'M5 8h14l1 12H4L5 8Zm4 2V6a3 3 0 0 1 6 0v4',
  resources: 'M12 6c-2.5-2-5.5-2.5-9-1v13c3.5-1.5 6.5-1 9 1 2.5-2 5.5-2.5 9-1V5c-3.5-1.5-6.5-1-9 1Zm0 0v13',
  business: 'M3 8h18v12H3zM8 8V5h8v3M3 13h18m-10 0v2h2v-2',
  support: 'M5 13v-2a7 7 0 0 1 14 0v2M5 12H4v5h4v-5H5Zm14 0h1v5h-4v-5h3Zm0 5v1a2 2 0 0 1-2 2h-4',
  about: 'M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0ZM12 11v5m0-8h.01',
  language: 'M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0ZM16 12a4 9 0 1 0-8 0 4 9 0 0 0 8 0ZM3 12h18',
  profile: 'M15 8a3 3 0 1 0-6 0 3 3 0 0 0 6 0ZM5.5 19a6.5 6.5 0 0 1 13 0',
  signIn: 'M14 4h5v16h-5M3 12h12m-4-4 4 4-4 4',
  signOut: 'M10 4H5v16h5m-1-8h12m-4-4 4 4-4 4',
  document: 'M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6',
  download: 'M6 3h8l4 4v14H6zM14 3v5h4m-6 3v6m-3-3 3 3 3-3',
};

export function MenuIcon({ name }: { name: keyof typeof paths }) {
  return <svg className="menu-icon" width="19" height="19" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>;
}
