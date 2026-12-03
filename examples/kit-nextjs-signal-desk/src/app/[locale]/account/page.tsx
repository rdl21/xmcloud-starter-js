import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { DemoAnalytics } from '../../../components/storefront/DemoAnalytics';
import { Storefront } from '../../../components/storefront/Storefront';
import { auth, authLink, getAccount } from '../../../lib/auth';
import { getCart } from '../../../lib/cart';
import { copy, isLocale } from '../../../lib/content';
import { analyticsProfile, profileAge } from '../../../lib/profile';

const profileCopy = {
  en: {
    intro: 'Your Signal & Desk profile and shopping preferences.',
    name: 'Name', email: 'Email', type: 'Account type', consumer: 'Personal', business: 'Business',
    birthDate: 'Date of birth', age: 'Age', location: 'Location', language: 'Preferred language',
    workspace: 'Workspace', interests: 'Interests', company: 'Company', team: 'Team size',
    workspaces: { home_office: 'Home office', hybrid: 'Hybrid', office: 'Office', multi_site: 'Multiple offices' },
    topics: { audio: 'Audio', ergonomics: 'Ergonomics', connectivity: 'Connectivity', lighting: 'Lighting', video_meetings: 'Video and meetings' },
  },
  es: {
    intro: 'Tu perfil y tus preferencias de compra en Signal & Desk.',
    name: 'Nombre', email: 'Correo electrónico', type: 'Tipo de cuenta', consumer: 'Personal', business: 'Empresa',
    birthDate: 'Fecha de nacimiento', age: 'Edad', location: 'Ubicación', language: 'Idioma preferido',
    workspace: 'Espacio de trabajo', interests: 'Intereses', company: 'Empresa', team: 'Tamaño del equipo',
    workspaces: { home_office: 'Oficina en casa', hybrid: 'Híbrido', office: 'Oficina', multi_site: 'Varias oficinas' },
    topics: { audio: 'Audio', ergonomics: 'Ergonomía', connectivity: 'Conectividad', lighting: 'Iluminación', video_meetings: 'Vídeo y reuniones' },
  },
};

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return { title: `${copy[locale].account} | Signal & Desk`, robots: { index: false, follow: false } };
}

function displayLabel(labels: Record<string, string>, value?: string) {
  if (value) return Object.hasOwn(labels, value) ? labels[value] : value;
}

export default async function AccountPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || !auth) notFound();

  const account = await getAccount();
  if (!account) redirect(authLink(locale, false, 'account'));

  const { items } = await getCart();
  const quantity = Object.values(items).reduce((total, count) => total + count, 0);
  const { profile } = account;
  const t = profileCopy[locale];
  const business = account.audience === 'business_buyer';
  const country = profile.country && new Intl.DisplayNames(locale, { type: 'region' }).of(profile.country);
  const language = profile.preferred_language && /^[a-z]{2}(?:-[A-Z]{2})?$/.test(profile.preferred_language)
    ? new Intl.DisplayNames(locale, { type: 'language' }).of(profile.preferred_language)
    : profile.preferred_language;
  const birthDate = profile.birth_date && new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' })
    .format(new Date(profile.birth_date));
  const interests = profile.interests?.map(interest => displayLabel(t.topics, interest)).filter(Boolean).join(', ');
  const details = [
    [t.name, account.name],
    [t.email, account.email],
    [t.type, business ? t.business : t.consumer],
    [t.birthDate, birthDate],
    [t.age, profileAge(profile.birth_date)],
    [t.location, [profile.city, country].filter(Boolean).join(', ')],
    [t.language, language],
    [t.workspace, displayLabel(t.workspaces, profile.workspace)],
    [t.interests, interests],
    ...(business ? [[t.company, profile.company], [t.team, profile.team_size]] : []),
  ];

  return <Storefront locale={locale} path="account" audience={account.audience} avatar={account.avatar} quantity={quantity}>
    <section className="panel account-page">
      <h1>{copy[locale].account}</h1>
      <p>{t.intro}</p>
      <dl className="account-details">
        {details.filter(([, value]) => value !== undefined && value !== '').map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
    <DemoAnalytics locale={locale} page="account" visitorId={account.visitorId} traits={analyticsProfile(profile)} />
  </Storefront>;
}
