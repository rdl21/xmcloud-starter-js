import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import nextEnv from '@next/env';

const appRoot = new URL('../', import.meta.url);
nextEnv.loadEnvConfig(fileURLToPath(appRoot));

const readJson = async (path) => JSON.parse(await readFile(new URL(path, appRoot), 'utf8'));
const [documents, assets] = await Promise.all([
  readJson('demo/search-documents.json'),
  readJson('demo/asset-copies/asset-metadata.json'),
]);
const metadata = new Map(assets.map((asset) => [asset.file, asset]));
const operations = documents.flatMap(({ id, file, url }) => {
  const asset = metadata.get(file);
  if (!asset?.title || !asset.description || !asset.titleEs || !asset.descriptionEs) {
    throw new Error(`Missing bilingual DAM metadata for ${file}`);
  }
  return [
    { locale: 'en', title: asset.title, description: asset.description },
    { locale: 'es-ES', title: asset.titleEs, description: asset.descriptionEs },
  ].map(({ locale, title, description }) => ({
    action: 'upsert',
    id,
    sc_url: url,
    locale,
    fields: { title, description, url, mime_type: 'application/pdf' },
  }));
});

if (process.argv.includes('--dry-run')) {
  console.log(JSON.stringify({ operations }, null, 2));
} else {
  const { SITECORE_SEARCH_DOCUMENTS_INDEX_ID: indexId, SITECORE_SEARCH_PUSH_ENDPOINT: endpoint,
    SITECORE_SEARCH_PUSH_API_KEY: apiKey } = process.env;
  if (!indexId || !endpoint || !apiKey) {
    throw new Error('Set SITECORE_SEARCH_DOCUMENTS_INDEX_ID, SITECORE_SEARCH_PUSH_ENDPOINT, and SITECORE_SEARCH_PUSH_API_KEY before importing.');
  }
  const baseUrl = new URL(endpoint);
  if (baseUrl.protocol !== 'https:' || baseUrl.username || baseUrl.password || baseUrl.search || baseUrl.hash) {
    throw new Error('Use the HTTPS API Endpoint from the Push source configuration.');
  }
  const response = await fetch(`${baseUrl.href.replace(/\/$/, '')}/v1/index/${encodeURIComponent(indexId)}/push`, {
    method: 'POST',
    headers: { Authorization: `ApiKey ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ operations }),
    redirect: 'error',
    signal: AbortSignal.timeout(30_000),
  });
  const report = await response.json().catch(() => null);
  if (!response.ok || report?.results?.length !== operations.length ||
      report.results.some((result) => result.succeeded !== true)) {
    const failures = report?.results?.filter((result) => result.succeeded !== true)
      .map(({ index, statusCode, errorMessage }) => ({
        id: operations[index]?.id, locale: operations[index]?.locale, statusCode, errorMessage,
      }));
    if (failures?.length) console.error(failures);
    throw new Error(`Search document import failed (HTTP ${response.status}).`);
  }
  console.log(`Upserted ${operations.length} localized records for ${documents.length} DAM PDFs.`);
}
