// Talks to Supabase: making an account, logging in, and one saved game per account.
const KEY = 'learn-play-account';
export function account({ url, key, store, fetch: get = (...a) => fetch(...a) }) {
  let me = null, renewing = null; try { me = JSON.parse(store.getItem(KEY) || 'null'); } catch { /* start without */ }
  const remember = v => { me = v; try { if (v) store.setItem(KEY, JSON.stringify(v)); else store.removeItem(KEY); } catch { /* fine */ } };
  async function ask(path, { method = 'POST', body, token, headers, keepalive } = {}) {
    let r; try { r = await get(url + path, { method, keepalive, headers: { apikey: key, ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers }, body: body && JSON.stringify(body) }); } catch { throw Object.assign(new Error('offline'), { code: 'offline' }); }
    const d = await r.json().catch(() => null); if (!r.ok) throw Object.assign(new Error(d?.msg || d?.message || d?.error_description || `Error ${r.status}`), { code: d?.error_code || d?.code || '', status: r.status }); return d;
  }
  const welcome = d => remember({ id: d.user.id, email: d.user.email, token: d.access_token, again: d.refresh_token, until: Date.now() + (d.expires_in || 3600) * 1000 });
  // A login lasts an hour and is then renewed. If that is refused, she is logged out, but the game on this device stays.
  async function token() {
    if (!me) throw Object.assign(new Error('Not logged in'), { code: 'signed_out' }); if (me.until - Date.now() > 60000) return me.token;
    renewing ||= ask('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: me.again } }).then(welcome).catch(e => { if (e.status >= 400 && e.status < 500 && e.status !== 429) { remember(null); e.code = 'signed_out'; } throw e; }).finally(() => { renewing = null; }); await renewing; return me.token;
  }
  return {
    get me() { return me && { id: me.id, email: me.email }; },
    // Resolves with true when she is logged in straight away, or false when the email address must be confirmed first.
    async create(email, password) { const d = await ask('/auth/v1/signup', { body: { email, password } }); if (!d?.access_token) return false; welcome(d); return true; },
    async login(email, password) { welcome(await ask('/auth/v1/token?grant_type=password', { body: { email, password } })); },
    async load() { const d = await ask('/rest/v1/saves?select=data', { method: 'GET', token: await token() }); return d?.[0]?.data || null; },
    async store(data, last) { const t = last ? me?.token : await token(); if (!t) return; await ask('/rest/v1/saves?on_conflict=user_id', { token: t, keepalive: !!last, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: { user_id: me.id, data, updated_at: new Date().toISOString() } }); },
    async logout() { try { await ask('/auth/v1/logout?scope=local', { token: await token() }); } catch { /* the device forgets the login anyway */ } remember(null); },
    async remove() { await ask('/rest/v1/rpc/delete_my_account', { token: await token(), body: {} }); remember(null); },
  };
}
