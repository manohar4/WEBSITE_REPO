const url = process.env.REACT_APP_SUPABASE_URL?.replace(/\/$/, '');
const key = process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY;
const sessionKey = 'portfolio-admin-auth-v1';
const ownerEmail = 'manoharmanu4444@gmail.com';

export const supabaseAdminConfigured = Boolean(url && key);

export function isAdminSessionExpired(error) {
  return error?.code === 'admin_session_expired' ||
    /jwt expired|token (?:has )?expired|["']exp["'] claim|refresh token (?:not found|already used)/i.test(error?.message || '');
}

function expiredSessionError() {
  return Object.assign(new Error('Your admin session expired.'), { code: 'admin_session_expired' });
}

function headers(token) {
  return { apikey: key, Authorization: `Bearer ${token || key}`, 'Content-Type': 'application/json' };
}
async function request(path, options = {}, token) {
  if (!supabaseAdminConfigured) throw new Error('Supabase is not configured for this build.');
  const response = await fetch(`${url}${path}`, { ...options, headers: { ...headers(token), ...options.headers } });
  if (!response.ok) {
    let message = `Supabase request failed (${response.status}).`;
    try { const body = await response.json(); message = body.message || body.msg || body.error_description || body.error || message; } catch (_) { /* keep status */ }
    if (token && isAdminSessionExpired({ message })) throw expiredSessionError();
    if (response.status === 401 || response.status === 403) message += ' Check the signed-in account and Supabase access policies.';
    throw Object.assign(new Error(message), { status: response.status });
  }
  if (response.status === 204) return null;
  const contentType = response.headers.get('content-type') || '';
  return contentType.includes('application/json') ? response.json() : response.text();
}
export function getAdminSession() {
  try {
    const session = JSON.parse(localStorage.getItem(sessionKey));
    return session?.access_token && session?.user ? session : null;
  } catch (_) { return null; }
}
function sessionExpiry(session) {
  // This timestamp only schedules a refresh. Supabase still authenticates every write.
  if (Number(session.expires_at) > 0) return Number(session.expires_at);
  try {
    const claims = session.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return Number(JSON.parse(atob(claims)).exp) || 0;
  } catch (_) { return 0; }
}

let refreshInFlight;
export async function getFreshAdminSession(forceRefresh = false) {
  const session = getAdminSession();
  if (!session) throw expiredSessionError();
  if (!forceRefresh && sessionExpiry(session) > Date.now() / 1000 + 60) return session;
  if (!session.refresh_token) throw expiredSessionError();
  if (refreshInFlight?.token === session.refresh_token) return refreshInFlight.promise;

  const pending = { token: session.refresh_token };
  pending.promise = (async () => {
    let result;
    try {
      result = await request('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST', body: JSON.stringify({ refresh_token: session.refresh_token }),
      });
    } catch (error) {
      const current = getAdminSession();
      if (current && current.access_token !== session.access_token &&
          current.user?.id === session.user?.id && sessionExpiry(current) > Date.now() / 1000 + 60) return current;
      if ([400, 401, 403].includes(error.status)) throw expiredSessionError();
      throw error;
    }
    const current = getAdminSession();
    if (!current || current.user?.id !== session.user?.id) throw expiredSessionError();
    if (current.access_token !== session.access_token) return current;
    if (!result?.access_token || !result.refresh_token ||
        result.user?.email?.toLowerCase() !== ownerEmail) throw expiredSessionError();
    localStorage.setItem(sessionKey, JSON.stringify(result));
    return result;
  })().finally(() => { if (refreshInFlight === pending) refreshInFlight = undefined; });
  refreshInFlight = pending;
  return pending.promise;
}
export async function signInAdmin(email, password) {
  let result;
  try {
    result = await request('/auth/v1/token?grant_type=password', {
      method: 'POST', body: JSON.stringify({ email, password }),
    });
  } catch (error) {
    if (/invalid login credentials/i.test(error.message)) {
      throw new Error('Supabase Auth could not match this email and password. Use the password for the owner user in Supabase → Authentication → Users; it is separate from your Supabase dashboard sign-in. You can reset that Auth user’s password there.');
    }
    throw error;
  }
  if (result.user?.email?.toLowerCase() !== ownerEmail) throw new Error('This account is not allowed to edit the portfolio.');
  localStorage.setItem(sessionKey, JSON.stringify(result));
  return result;
}
function base64Url(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export async function startGitHubOAuth() {
  if (!supabaseAdminConfigured) throw new Error('Supabase is not configured for this build.');
  const settings = await request('/auth/v1/settings');
  if (!settings.external?.github) {
    throw new Error(`GitHub sign-in is not enabled in Supabase yet. Enable GitHub under Authentication → Sign In / Providers, then allow this redirect URL: ${window.location.origin}${window.location.pathname}?oauth_popup=1`);
  }
  const verifierBytes = crypto.getRandomValues(new Uint8Array(48));
  const verifier = base64Url(verifierBytes);
  const challenge = base64Url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  localStorage.setItem(`${sessionKey}-pkce`, verifier);
  const redirect = `${window.location.origin}${window.location.pathname}?oauth_popup=1`;
  const params = new URLSearchParams({ provider: 'github', scopes: 'read:user user:email', redirect_to: redirect,
    code_challenge: challenge, code_challenge_method: 's256' });
  window.location.assign(`${url}/auth/v1/authorize?${params}`);
}
export async function finishGitHubOAuth(code) {
  const verifier = localStorage.getItem(`${sessionKey}-pkce`);
  if (!verifier) throw new Error('GitHub sign-in expired. Please try again.');
  try {
    const result = await request('/auth/v1/token?grant_type=pkce', {
      method: 'POST', body: JSON.stringify({ auth_code: code, code_verifier: verifier }),
    });
    if (result.user?.email?.toLowerCase() !== ownerEmail) throw new Error('This GitHub account does not match the portfolio owner email and cannot publish.');
    localStorage.setItem(sessionKey, JSON.stringify(result));
    return result;
  } finally { localStorage.removeItem(`${sessionKey}-pkce`); }
}
export function signOutAdmin() { localStorage.removeItem(sessionKey); }

export async function checkPublishingSetup() {
  if (!supabaseAdminConfigured) return { configured: false, hasRecords: false, hasBucket: false };
  const params = new URLSearchParams({ select: 'record_id', limit: '1' });
  const [records, hasBucket] = await Promise.all([
    request(`/rest/v1/portfolio_records?${params}`),
    request('/storage/v1/object/list/portfolio-media', {
      method: 'POST', body: JSON.stringify({ prefix: '', limit: 1, offset: 0 }),
    }).then(() => true).catch(() => false),
  ]);
  return { configured: true, hasRecords: records.length > 0, hasBucket };
}

export async function savePortfolioRecord(tableName, recordId, fields, token) {
  // Older portfolio tables may not have the composite unique constraint required
  // by PostgREST's on_conflict upsert. Read first, then update or insert directly.
  const lookup = new URLSearchParams({
    select: 'record_id', table_name: `eq.${tableName}`, record_id: `eq.${recordId}`, limit: '1',
  });
  const existing = await request(`/rest/v1/portfolio_records?${lookup}`, {}, token);
  if (existing.length) {
    const filters = new URLSearchParams({ table_name: `eq.${tableName}`, record_id: `eq.${recordId}` });
    return request(`/rest/v1/portfolio_records?${filters}`, {
      method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ fields }),
    }, token);
  }
  return request('/rest/v1/portfolio_records', {
    method: 'POST', headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ table_name: tableName, record_id: recordId, fields }),
  }, token);
}
export async function removePortfolioRecord(tableName, recordId, token) {
  const params = new URLSearchParams({ table_name: `eq.${tableName}`, record_id: `eq.${recordId}` });
  return request(`/rest/v1/portfolio_records?${params}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } }, token);
}
export async function readSitePage(page) {
  if (!supabaseAdminConfigured) return null;
  const params = new URLSearchParams({ select: 'fields', table_name: 'eq.Site Pages', record_id: `eq.${page}`, limit: '1' });
  const result = await request(`/rest/v1/portfolio_records?${params}`);
  return result?.[0]?.fields?.content || null;
}
export async function saveSitePage(page, content, token) {
  return savePortfolioRecord('Site Pages', page, { content }, token);
}
export async function uploadPortfolioAsset(dataUrl, filename, token) {
  const blob = await (await fetch(dataUrl)).blob();
  const safeName = (filename || 'upload').normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'upload';
  const objectPath = `site-content/${Date.now()}-${crypto.randomUUID?.() || Math.random().toString(36).slice(2)}-${safeName}`;
  const response = await fetch(`${url}/storage/v1/object/portfolio-media/${objectPath.split('/').map(encodeURIComponent).join('/')}`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${token}`, 'Content-Type': blob.type || 'application/octet-stream', 'x-upsert': 'false' },
    body: blob,
  });
  if (!response.ok) {
    let message = `Image upload failed (${response.status}).`;
    try { const body = await response.json(); message = body.message || body.error || message; } catch (_) { /* keep status */ }
    if (isAdminSessionExpired({ message })) throw expiredSessionError();
    const hint = response.status === 401 || response.status === 403 || response.status === 404
      ? ' Check that the public portfolio-media bucket and upload policy are set up.' : '';
    throw new Error(message + hint);
  }
  return `${url}/storage/v1/object/public/portfolio-media/${objectPath.split('/').map(encodeURIComponent).join('/')}`;
}
export async function publishAssets(value, token) {
  if (typeof value === 'string' && value.startsWith('data:')) {
    const match = value.match(/^data:([^;,]+)?(?:;name=([^;,]+))?;base64,/);
    const extension = (match?.[1]?.split('/')[1] || 'json').replace(/[^a-z0-9]/gi, '');
    const filename = match?.[2] || `content.${extension}`;
    return uploadPortfolioAsset(value, filename, token);
  }
  if (Array.isArray(value)) return Promise.all(value.map(item => publishAssets(item, token)));
  if (value && typeof value === 'object') {
    const entries = await Promise.all(Object.entries(value).map(async ([k, v]) => [k, await publishAssets(v, token)]));
    return Object.fromEntries(entries);
  }
  return value;
}
