import { Text } from '@sitecore-content-sdk/nextjs';
import type { getAccount } from '../../lib/auth';
import { copy, type Locale } from '../../lib/content';
import { profileAge } from '../../lib/profile';
import { readEditableText, readText, type CmsFields } from '../../lib/sitecore';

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

function displayLabel(labels: Record<string, string>, value?: string) {
  if (value) return Object.hasOwn(labels, value) ? labels[value] : value;
}

export function AccountDetails({ locale, account, fields, editing }: {
  locale: Locale;
  account: Awaited<ReturnType<typeof getAccount>>;
  fields: CmsFields;
  editing?: boolean;
}) {
  const profile = account?.profile ?? {};
  const t = profileCopy[locale];
  const title = readText(fields, 'Title', copy[locale].account);
  const summary = readText(fields, 'Summary', t.intro);
  const titleField = editing ? readEditableText(fields, 'Title') : undefined;
  const summaryField = editing ? readEditableText(fields, 'Summary') : undefined;
  const business = account?.audience === 'business_buyer';
  const country = profile.country && new Intl.DisplayNames(locale, { type: 'region' }).of(profile.country);
  const language = profile.preferred_language && /^[a-z]{2}(?:-[A-Z]{2})?$/.test(profile.preferred_language)
    ? new Intl.DisplayNames(locale, { type: 'language' }).of(profile.preferred_language)
    : profile.preferred_language;
  const birthDate = profile.birth_date && new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' })
    .format(new Date(profile.birth_date));
  const interests = profile.interests?.map(interest => displayLabel(t.topics, interest)).filter(Boolean).join(', ');
  const details = [
    [t.name, account?.name],
    [t.email, account?.email],
    [t.type, account && (business ? t.business : t.consumer)],
    [t.birthDate, birthDate],
    [t.age, profileAge(profile.birth_date)],
    [t.location, [profile.city, country].filter(Boolean).join(', ')],
    [t.language, language],
    [t.workspace, displayLabel(t.workspaces, profile.workspace)],
    [t.interests, interests],
    ...(business ? [[t.company, profile.company], [t.team, profile.team_size]] : []),
  ];

  return <section className="panel account-page">
    {titleField ? <Text field={titleField} tag="h1" /> : <h1>{title}</h1>}
    {summaryField ? <Text field={summaryField} tag="p" /> : <p>{summary}</p>}
    {account && <dl className="account-details">
      {details.filter(([, value]) => value !== undefined && value !== '').map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>}
  </section>;
}
