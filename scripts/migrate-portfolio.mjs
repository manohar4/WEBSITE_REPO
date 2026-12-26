// Run locally with Node 18 or newer. Copies only the listed website content tables.
const required = ['AIRTABLE_TOKEN', 'AIRTABLE_BASE_ID', 'SUPABASE_URL'];
for (const name of required) {
  if (!process.env[name]) throw new Error(`Missing environment variable: ${name}`);
}
const { AIRTABLE_TOKEN, AIRTABLE_BASE_ID, SUPABASE_URL } = process.env;
const supabaseSecret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseSecret) throw new Error('Missing SUPABASE_SECRET_KEY');
const root = SUPABASE_URL.replace(/\/$/, '');
const bucket = process.env.SUPABASE_BUCKET || 'portfolio-media';
const tables = ['Projects List', 'Writing List', 'DesignLibraryData', 'Little Details', 'All-Attachments', 'Tools'];
const supabaseHeaders = { apikey: supabaseSecret };

async function request(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`Request failed with HTTP ${response.status}`);
  return response;
}

async function copyAttachment(attachment, table, recordId) {
  const response = await request(attachment.url);
  const content = await response.arrayBuffer();
  const filename = attachment.filename || 'attachment';
  const path = [table, recordId, attachment.id || filename, filename]
    .map(encodeURIComponent).join('/');
  await request(`${root}/storage/v1/object/${encodeURIComponent(bucket)}/${path}`, {
    method: 'POST',
    headers: { ...supabaseHeaders, 'Content-Type': attachment.type || 'application/octet-stream', 'x-upsert': 'true' },
    body: content,
  });
  return { ...attachment, url: `${root}/storage/v1/object/public/${encodeURIComponent(bucket)}/${path}` };
}

for (const table of tables) {
  let offset;
  let count = 0;
  do {
    const url = new URL(`https://api.airtable.com/v0/${encodeURIComponent(AIRTABLE_BASE_ID)}/${encodeURIComponent(table)}`);
    url.searchParams.set('pageSize', '100');
    if (offset) url.searchParams.set('offset', offset);
    const page = await (await request(url, { headers: { Authorization: `Bearer ${AIRTABLE_TOKEN}` } })).json();
    const rows = [];
    for (const record of page.records) {
      const fields = { ...record.fields };
      for (const [name, value] of Object.entries(fields)) {
        if (Array.isArray(value)) {
          fields[name] = await Promise.all(value.map(item =>
            item && typeof item === 'object' && item.url && item.filename
              ? copyAttachment(item, table, record.id) : item
          ));
        }
      }
      rows.push({ table_name: table, record_id: record.id, fields });
    }
    if (rows.length) {
      await request(`${root}/rest/v1/portfolio_records?on_conflict=table_name,record_id`, {
        method: 'POST',
        headers: { ...supabaseHeaders, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify(rows),
      });
    }
    count += rows.length;
    offset = page.offset;
    if (offset) await new Promise(resolve => setTimeout(resolve, 250));
  } while (offset);
  console.log(`${table}: copied ${count} records`);
}
