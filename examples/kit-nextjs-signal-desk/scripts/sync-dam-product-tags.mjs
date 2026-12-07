import { fileURLToPath } from 'node:url';
import nextEnv from '@next/env';
import { syncDamProductRecommendations } from './seed-dam-products.mjs';

nextEnv.loadEnvConfig(fileURLToPath(new URL('../', import.meta.url)));
const { CONTENT_HUB_ORIGIN, CONTENT_HUB_CLIENT_ID, CONTENT_HUB_CLIENT_SECRET } = process.env;
const origin = URL.parse(CONTENT_HUB_ORIGIN ?? '');
if (origin?.protocol !== 'https:' || origin.username || origin.password || origin.href !== origin.origin + '/' ||
    !CONTENT_HUB_CLIENT_ID || !CONTENT_HUB_CLIENT_SECRET) {
  throw new Error('Set the existing Content Hub origin and OAuth credentials.');
}

const tokenResponse = await fetch(new URL('/oauth/token', origin), {
  method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000),
  body: new URLSearchParams({ grant_type: 'client_credentials',
    client_id: CONTENT_HUB_CLIENT_ID, client_secret: CONTENT_HUB_CLIENT_SECRET }),
});
if (!tokenResponse.ok) throw new Error('Content Hub authentication failed (HTTP ' + tokenResponse.status + ').');
const { access_token: token } = await tokenResponse.json();
if (!token) throw new Error('Content Hub did not issue an access token.');

async function dam(path, method = 'GET', data) {
  const url = new URL(path, origin);
  if (url.origin !== origin.origin) throw new Error('Unexpected Content Hub API URL.');
  const response = await fetch(url, {
    method, redirect: 'error', signal: AbortSignal.timeout(45000),
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/json',
      ...(data && { 'Content-Type': 'application/json' }) },
    ...(data && { body: JSON.stringify(data) }),
  });
  if (!response.ok) throw new Error(method + ' ' + url.pathname + ' failed (HTTP ' + response.status + ').');
  return response;
}

const count = await syncDamProductRecommendations({
  get: async path => (await dam(path)).json(),
  query: async (query, take) => (await dam('/api/entities/query?' + new URLSearchParams({ query, take }))).json(),
  api: dam,
  verifyOnly: process.argv.includes('--verify'),
});
console.log('Verified recommendation tags on ' + count + ' Content Hub products.');
