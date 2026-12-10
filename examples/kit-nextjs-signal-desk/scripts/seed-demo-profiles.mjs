import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { analyticsProfile, readProfile } from '../src/lib/profile.ts';
import { auth0VisitorId } from '../src/lib/visitor-identity.ts';

function requiredEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Set ${name} before running this script.`);
  return value;
}

function httpsUrl(value, label) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    throw new Error(`Use an HTTPS URL without credentials or query parameters for ${label}.`);
  }
  return url;
}

async function requestJson(url, label, options) {
  const response = await fetch(url, {
    ...options,
    redirect: 'error',
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`${label} returned HTTP ${response.status}.`);
  return response.json();
}

async function main(args) {
  if (args.length > 1 || args.some((arg) => !['--push', '--avatars'].includes(arg))) {
    throw new Error('Usage: node scripts/seed-demo-profiles.mjs [--push | --avatars]');
  }

  const push = args.includes('--push');
  const avatarsOnly = args.includes('--avatars');
  const domain = requiredEnv('AUTH0_DOMAIN');
  const managementHost = process.env.AUTH0_MANAGEMENT_DOMAIN || domain;
  const management = httpsUrl(`https://${managementHost}/api/v2/`, 'the Auth0 Management API');
  if (management.pathname !== '/api/v2/') throw new Error('Use a hostname for the Auth0 Management API.');
  const connection = requiredEnv('AUTH0_DEMO_CONNECTION');
  const auth0Headers = { Authorization: `Bearer ${requiredEnv('AUTH0_MANAGEMENT_ACCESS_TOKEN')}` };
  const endpoint = push && httpsUrl(requiredEnv('SITECORE_PROFILE_IMPORT_ENDPOINT'), 'Profile Import');
  const apiKey = push && requiredEnv('SITECORE_PROFILE_IMPORT_API_KEY');
  const emailDomain = process.env.AUTH0_DEMO_EMAIL_DOMAIN || 'example.com';
  const accounts = JSON.parse(await readFile(new URL('../demo/demo-accounts.json', import.meta.url), 'utf8'));
  const asOf = new Date();
  const rows = [];
  const ids = new Set();
  const avatars = [];

  for (const { emailAlias, displayName, avatar } of accounts) {
    const lookup = new URL('users-by-email', management);
    lookup.searchParams.set('email', `${emailAlias}@${emailDomain}`);
    const users = await requestJson(lookup, 'Auth0 user lookup', { headers: auth0Headers });
    const matches = users.filter((user) => user.identities?.some(
      (identity) => identity.provider === 'auth0' && identity.connection === connection
    ));
    if (matches.length !== 1 || !matches[0].user_id) {
      throw new Error(`Expected one Auth0 account in the demo connection for ${emailAlias}.`);
    }

    const user = matches[0];
    const id = auth0VisitorId(domain, user.user_id);
    if (ids.has(id)) throw new Error('Two seed entries resolved to the same Auth0 account.');
    ids.add(id);
    if (avatarsOnly) {
      if (typeof avatar !== 'string' || !/^[a-z]+$/.test(avatar)) {
        throw new Error(`Missing avatar key for ${emailAlias}.`);
      }
      avatars.push(`${id}:${avatar}`);
      continue;
    }

    const rolesUrl = new URL(`users/${encodeURIComponent(user.user_id)}/roles`, management);
    rolesUrl.searchParams.set('per_page', '100');
    const roles = await requestJson(rolesUrl, 'Auth0 role lookup', { headers: auth0Headers });
    const accountType = roles.some(({ name }) => name === 'business_buyer') ? 'business_buyer'
      : roles.some(({ name }) => name === 'consumer') ? 'consumer' : undefined;
    const { workspace, age_band } = analyticsProfile(readProfile(user.user_metadata), asOf);
    if (!accountType || !workspace || !age_band) {
      throw new Error(`Missing a demo role, workspace, or valid birthday for ${emailAlias}.`);
    }
    const firstName = typeof displayName === 'string' ? displayName.trim() : '';
    if (!firstName || firstName.length > 500) {
      throw new Error(`Missing or invalid demo display name for ${emailAlias}.`);
    }

    rows.push({
      recordType: 'PROFILE',
      identifiers: [{ provider: 'SignalDeskAuth0', id }],
      contact: { firstName },
      extensions: { account_type: accountType, workspace, age_band },
    });
  }

  if (avatarsOnly) {
    console.log(avatars.join(','));
    return;
  }

  const jsonl = rows.map((row) => JSON.stringify(row)).join('\n') + '\n';
  if (!push) {
    process.stdout.write(jsonl);
    return;
  }

  const form = new FormData();
  form.set('file', new Blob([jsonl], { type: 'application/x-ndjson' }), 'signal-desk-profiles.jsonl');
  form.set('md5', createHash('md5').update(jsonl, 'utf8').digest('hex'));
  form.set('operationType', 'UPSERT');
  const batchUrl = new URL('v1/batches', `${endpoint.href.replace(/\/$/, '')}/`);
  const batch = await requestJson(batchUrl, 'Sitecore Profile Import', {
    method: 'POST',
    headers: { Authorization: `ApiKey ${apiKey}` },
    body: form,
  });
  if (!batch.batchId) throw new Error('Sitecore returned no batch ID. Check Uploads before retrying.');
  console.log(`Submitted ${rows.length} profiles. Batch ${batch.batchId} is ${batch.status}. Check Profile import → Uploads for the results.`);
}

main(process.argv.slice(2)).catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
