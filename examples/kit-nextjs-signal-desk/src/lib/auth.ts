import { Auth0Client } from '@auth0/nextjs-auth0/server';
import type { Locale } from './content';
import { analyticsProfile, readProfile } from './profile';
import { auth0VisitorId } from './visitor-identity';

const rolesClaim = 'https://signal-desk.example/roles';
const profileClaim = 'https://signal-desk.example/profile';
const appBaseUrl = process.env.APP_BASE_URL;
const auth0Domain = process.env.AUTH0_DOMAIN;

export const auth = auth0Domain && process.env.AUTH0_CLIENT_ID &&
  process.env.AUTH0_CLIENT_SECRET && process.env.AUTH0_SECRET && appBaseUrl
  ? new Auth0Client({
    includeIdTokenHintInOIDCLogoutUrl: false,
    beforeSessionSaved: async (session) => ({
      ...session,
      user: {
        sub: session.user.sub,
        name: session.user.name,
        email: session.user.email,
        [rolesClaim]: session.user[rolesClaim],
        [profileClaim]: readProfile(session.user[profileClaim]),
      },
    }),
  }) : null;

export async function getAccount() {
  const session = await auth?.getSession();
  if (!session || !auth0Domain) return undefined;

  const roles: unknown = session.user[rolesClaim];
  return {
    audience: Array.isArray(roles) && roles.includes('business_buyer') ? 'business_buyer' as const : 'consumer' as const,
    name: session.user.name,
    email: session.user.email,
    profile: readProfile(session.user[profileClaim]),
    visitorId: auth0VisitorId(auth0Domain, session.user.sub),
  };
}

export async function getVisitor() {
  const account = await getAccount();
  return account ? {
    audience: account.audience,
    visitorId: account.visitorId,
    traits: analyticsProfile(account.profile),
  } : { audience: 'guest' as const };
}

export async function getAudience() {
  return (await getVisitor()).audience;
}

export function authLink(locale: Locale, signedIn: boolean, page?: 'account') {
  if (signedIn) {
    const returnTo = appBaseUrl && new URL(`/${locale}`, appBaseUrl).href;
    return returnTo ? `/auth/logout?returnTo=${encodeURIComponent(returnTo)}` : '/auth/logout';
  }
  const returnTo = encodeURIComponent(page ? `/${locale}/${page}` : `/${locale}`);
  return `/auth/login?ui_locales=${locale}&returnTo=${returnTo}`;
}
