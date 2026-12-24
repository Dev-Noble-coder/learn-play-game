// Talks to Supabase: making an account, logging in, and one saved game per account.
const KEY = 'learn-play-account', NEW = 'learn-play-joining'; // NEW: the email address this device is waiting to have confirmed
export function account({ url, key, store, home = '', fetch: get = (...a) => fetch(...a) }) {
  const read = k => { try { return JSON.parse(store.getItem(k) || 'null'); } catch { return null; } }, back = `?redirect_to=${encodeURIComponent(home)}`; let me = read(KEY), renewing = null;
  const joining = v => { try { if (v) store.setItem(NEW, JSON.stringify(v)); else store.removeItem(NEW); } catch { /* fine */ } }, same = (a, b) => !!a && !!b && a.toLowerCase() === b.toLowerCase();
  const remember = v => { me = v; try { if (v) store.setItem(KEY, JSON.stringify(v)); else store.removeItem(KEY); } catch { /* fine */ } };
  async function ask(path, { method = 'POST', body, token, headers, keepalive } = {}) {
    let r; try { r = await get(url + path, { method, keepalive, headers: { apikey: key, ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers }, body: body && JSON.stringify(body) }); } catch { throw Object.assign(new Error('offline'), { code: 'offline' }); }
    const d = await r.json().catch(() => null); if (!r.ok) throw Object.assign(new Error(d?.msg || d?.message || d?.error_description || `Error ${r.status}`), { code: d?.error_code || d?.code || '', status: r.status }); return d;
  }
  const welcome = d => { joining(null); remember({ id: d.user.id, email: d.user.email, token: d.access_token, again: d.refresh_token, until: Date.now() + (d.expires_in || 3600) * 1000 }); };
  // A login lasts an hour and is then renewed. If that is refused, she is logged out, but the game on this device stays.
  async function token() {
    if (!me) throw Object.assign(new Error('Not logged in'), { code: 'signed_out' }); if (me.until - Date.now() > 60000) return me.token;
    renewing ||= ask('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: me.again } }).then(welcome).catch(e => { if (e.status >= 400 && e.status < 500 && e.status !== 429) { remember(null); e.code = 'signed_out'; } throw e; }).finally(() => { renewing = null; }); await renewing; return me.token;
  }
  return {
    get me() { return me && { id: me.id, email: me.email }; },
    // Resolves with true when she is logged in straight away, or false when the email address must be confirmed first.
    async create(email, password) {
      const d = await ask(`/auth/v1/signup${back}`, { body: { email, password } }); if (d?.access_token) { welcome(d); return true; }
      if (d?.identities?.length === 0) throw Object.assign(new Error('Already registered'), { code: 'user_already_exists' }); joining(email); return false; // Supabase answers an address it already knows with an empty list, and sends no email
    },
    get joining() { return me ? null : read(NEW); },
    // Another tab may have logged in through the link in the email.
    wake() { if (!me) me = read(KEY); return !!me; },
    // She came back through a link from an email. A new account is only logged in on the device where it was made.
    async arrive(hash) {
      const p = new URLSearchParams(hash.replace(/^#/, '')), kind = p.get('type'), t = p.get('access_token'); if (p.get('error') || p.get('error_code')) return { kind: 'old' }; if (!t || !['signup', 'recovery'].includes(kind)) return null;
      const user = await ask('/auth/v1/user', { method: 'GET', token: t }); if (kind === 'recovery') return { kind, email: user.email, change: async password => { await ask('/auth/v1/user', { method: 'PUT', token: t, body: { password } }); welcome({ user, access_token: t, refresh_token: p.get('refresh_token'), expires_in: Number(p.get('expires_in')) }); } };
      if (!same(read(NEW), user.email)) return { kind: 'elsewhere' }; welcome({ user, access_token: t, refresh_token: p.get('refresh_token'), expires_in: Number(p.get('expires_in')) }); return { kind };
    },
    async forgot(email) { await ask(`/auth/v1/recover${back}`, { body: { email } }); },
    async login(email, password) { welcome(await ask('/auth/v1/token?grant_type=password', { body: { email, password } })); },
    async load() { const d = await ask('/rest/v1/saves?select=data', { method: 'GET', token: await token() }); return d?.[0]?.data || null; },
    async store(data, last) { const t = last ? me?.token : await token(); if (!t) return; await ask('/rest/v1/saves?on_conflict=user_id', { token: t, keepalive: !!last, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: { user_id: me.id, data, updated_at: new Date().toISOString() } }); },
    async logout() { try { await ask('/auth/v1/logout?scope=local', { token: await token() }); } catch { /* the device forgets the login anyway */ } remember(null); },
    async remove() { await ask('/rest/v1/rpc/delete_my_account', { token: await token(), body: {} }); remember(null); },
  };
}
