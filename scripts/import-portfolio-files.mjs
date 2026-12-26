// Import the prepared local files into the existing Supabase project.
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../migration-data');
const url = process.env.SUPABASE_URL?.replace(/\/$/, '');
const key = process.env.SUPABASE_SECRET_KEY;
const bucket = process.env.SUPABASE_BUCKET || 'portfolio-media';
if (!url || !key) throw new Error('Set SUPABASE_URL and SUPABASE_SECRET_KEY locally.');
const headers = { apikey: key };
const records = JSON.parse(await readFile(path.join(root, 'prepared/records.json'), 'utf8'));
const refs = records.flatMap(row => Object.values(row.fields).flat())
  .filter(value => value && typeof value === 'object' && value.source_url);
if (refs.some(ref => !ref.local_path)) throw new Error('Resolve all attachment references before importing.');

async function request(endpoint, options = {}) {
  const response = await fetch(url + endpoint, { ...options, headers: { ...headers, ...options.headers } });
  if (!response.ok) throw new Error(`Supabase request failed: HTTP ${response.status} (${endpoint.split('?')[0].slice(0, 60)})`);
  return response;
}
await request('/rest/v1/portfolio_records?select=record_id&limit=1');
await request(`/storage/v1/bucket/${encodeURIComponent(bucket)}`);

const mime = { '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.gif':'image/gif',
  '.webp':'image/webp', '.svg':'image/svg+xml', '.mp4':'video/mp4', '.json':'application/json' };
const uploaded = new Map();
async function upload(relative, contentOverride) {
  if (!contentOverride && uploaded.has(relative)) return uploaded.get(relative);
  const data = contentOverride || await readFile(path.join(root, relative));
  const hash = createHash('sha256').update(data).digest('hex');
  const ext = path.extname(relative).toLowerCase();
  const object = `portfolio/${hash}${ext}`;
  await request(`/storage/v1/object/${encodeURIComponent(bucket)}/${object}`, {
    method: 'POST', headers: { 'Content-Type': mime[ext] || 'application/octet-stream', 'x-upsert': 'true' }, body: data
  });
  const publicUrl = `${url}/storage/v1/object/public/${encodeURIComponent(bucket)}/${object}`;
  uploaded.set(relative, publicUrl);
  return publicUrl;
}
async function walk(dir) {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...await walk(full));
    else result.push(path.relative(root, full));
  }
  return result;
}
const localFiles = await walk(path.join(root, 'media'));
const byName = new Map();
for (const file of localFiles) {
  const name = path.basename(file).toLowerCase();
  if (!byName.has(name)) byName.set(name, []);
  byName.get(name).push(file);
}
const sourceUrls = new Map();
const embedded = JSON.parse(await readFile(path.join(root, 'prepared/embedded-links.json'), 'utf8'));
for (const [link, file] of Object.entries(embedded)) {
  sourceUrls.set(link, await upload(file));
}
async function replaceLinks(value) {
  if (Array.isArray(value)) return Promise.all(value.map(replaceLinks));
  if (value && typeof value === 'object') {
    return Object.fromEntries(await Promise.all(Object.entries(value).map(async ([k, v]) => [k, await replaceLinks(v)])));
  }
  if (typeof value !== 'string') return value;
  for (const [original, replacement] of sourceUrls) {
    value = value.replaceAll(original, replacement).replaceAll(encodeURIComponent(original), encodeURIComponent(replacement));
  }
  const links = value.match(/https?:\/\/[^\s"'<>]+/g) || [];
  for (const link of links) {
    if (!/airtableusercontent\.com|dl\.airtable\.com/i.test(link)) continue;
    if (sourceUrls.has(link)) { value = value.replaceAll(link, sourceUrls.get(link)); continue; }
    let name;
    try { name = decodeURIComponent(new URL(link).pathname.split('/').pop()).toLowerCase(); } catch { continue; }
    const choices = byName.get(name) || [];
    if (!choices.length) continue;
    const hashes = await Promise.all(choices.map(async f => createHash('sha256').update(await readFile(path.join(root, f))).digest('hex')));
    if (new Set(hashes).size !== 1) continue;
    const replacement = await upload(choices[0]);
    sourceUrls.set(link, replacement);
    value = value.replaceAll(link, replacement);
  }
  return value;
}
// Copy files before rewriting JSON so references can point at permanent storage URLs.
const unique = [...new Set(refs.map(ref => ref.local_path))];
for (const file of unique.filter(f => path.extname(f).toLowerCase() !== '.json')) await upload(file);
for (const file of unique.filter(f => path.extname(f).toLowerCase() === '.json')) {
  const parsed = JSON.parse(await readFile(path.join(root, file), 'utf8'));
  const rewritten = await replaceLinks(parsed);
  await upload(file, Buffer.from(JSON.stringify(rewritten)));
}
function convert(value) {
  if (Array.isArray(value)) return value.map(convert);
  if (value && typeof value === 'object' && value.local_path) {
    return { filename: value.filename, url: uploaded.get(value.local_path) };
  }
  return value;
}
for (const row of records) {
  const fields = await replaceLinks(convert(row.fields));
  const record = { table_name: row.table_name, record_id: `${row.table_name}:csv-${row.row_number}`, fields };
  await request('/rest/v1/portfolio_records?on_conflict=table_name,record_id', {
    method: 'POST', headers: { 'Content-Type':'application/json', Prefer:'resolution=merge-duplicates' },
    body: JSON.stringify(record)
  });
}
console.log(`Imported ${records.length} records and ${unique.length} distinct files.`);
