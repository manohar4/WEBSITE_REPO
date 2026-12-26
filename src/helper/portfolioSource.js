import snapshot from '../data/portfolio-snapshot.json';
import supabaseMediaManifest from '../data/supabase-media-manifest.json';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL?.replace(/\/$/, '');
const supabaseKey = process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY;

export const usesSupabase = process.env.REACT_APP_CONTENT_SOURCE === 'supabase' && Boolean(supabaseUrl && supabaseKey);
export const usesSnapshot = process.env.REACT_APP_CONTENT_SOURCE === 'snapshot';

function resolveMediaReferences(value) {
  if (Array.isArray(value)) return value.map(resolveMediaReferences);
  if (!value || typeof value !== 'object') return value;
  const resolved = Object.fromEntries(Object.entries(value).map(([key, item]) => [key, resolveMediaReferences(item)]));
  const localUrl = value.local_path && supabaseMediaManifest[value.local_path];
  return localUrl ? { ...resolved, url: localUrl } : resolved;
}

export function createSnapshotSource(rows = snapshot) {
  return (tableName) => ({
    select(options = {}) {
      return {
        async firstPage() {
          const records = rows.filter(row => row.table_name === tableName)
            .map(({ id, fields }) => ({ id, fields: JSON.parse(JSON.stringify(fields)) }));
          if (options.sort?.length) {
            const { field, direction } = options.sort[0];
            records.sort((a, b) => String(a.fields[field] ?? '').localeCompare(
              String(b.fields[field] ?? ''), undefined, { numeric: true }
            ) * (direction === 'desc' ? -1 : 1));
          }
          return options.maxRecords ? records.slice(0, options.maxRecords) : records;
        },
      };
    },
  });
}

// Present the same record shape that the portfolio pages receive from Airtable.
export function createSupabaseSource() {
  return (tableName) => ({
    select(options = {}) {
      return {
        async firstPage() {
          const params = new URLSearchParams({
            select: 'record_id,fields',
            table_name: `eq.${tableName}`,
          });
          if (options.maxRecords) params.set('limit', String(options.maxRecords));
          const response = await fetch(`${supabaseUrl}/rest/v1/portfolio_records?${params}`, {
            headers: { apikey: supabaseKey },
          });
          if (!response.ok) throw new Error(`Portfolio data could not be loaded (${response.status})`);
          const rows = await response.json();
          const records = rows.map(({ record_id, fields }) => ({ id: record_id, fields: resolveMediaReferences(fields) }));
          if (options.sort?.length) {
            const { field, direction } = options.sort[0];
            records.sort((a, b) => String(a.fields[field] ?? '').localeCompare(
              String(b.fields[field] ?? ''), undefined, { numeric: true }
            ) * (direction === 'desc' ? -1 : 1));
          }
          return records;
        },
      };
    },
  });
}


// Local content previews use the same record shape as the portfolio source.
export function createLocalDraftSource() {
  try {
    const rows = JSON.parse(localStorage.getItem('portfolio-content-draft-v1'));
    return Array.isArray(rows) && rows.every(row => row && row.table_name && row.fields)
      ? createSnapshotSource(rows) : null;
  } catch (_) { return null; }
}
