// A pretend Supabase for testing, kept only in memory. It also serves the game, with accounts switched on.
// Run: node tools/mock-accounts.mjs, then open http://127.0.0.1:5190
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const game = fileURLToPath(new URL('../game/', import.meta.url)), types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.json': 'application/json' };
export function mock({ confirm = false, life = 3600 } = {}) {
  const users = new Map(), saves = new Map(), tokens = new Map(), renew = new Map(); let n = 0; const db = { users, saves, tokens, renew, confirm, life, down: false, calls: [], mails: [], notes: [], full: false };
  const session = u => { const access_token = `t${++n}`, refresh_token = `r${n}`; tokens.set(access_token, { id: u.id, until: Date.now() + db.life * 1000 }); renew.set(refresh_token, u.id); return { access_token, refresh_token, expires_in: db.life, token_type: 'bearer', user: { id: u.id, email: u.email } }; };
  db.answer = (method, path, head, body) => {
    const url = new URL(path, 'http://x'), no = (status, error_code, msg) => [status, { code: status, error_code, msg }]; db.calls.push(`${method} ${url.pathname}`); if (head.apikey !== 'test-key') return [401, { message: 'Invalid API key' }];
    if (url.pathname === '/rest/v1/rpc/send_feedback') { if (db.full) return [429, { code: 'PT429', message: 'Too many messages' }]; const { p_face: face, p_about: about, p_words: words = '' } = body; if ((!face && !about && !words) || words.length > 500) return [400, { code: '23514', message: 'violates check constraint' }]; db.notes.push({ face, about, words }); return [204]; }
    const t = tokens.get((head.authorization || '').replace('Bearer ', '')), who = t && t.until > Date.now() && [...users.values()].find(u => u.id === t.id);
    if (url.pathname === '/auth/v1/signup') { const old = users.get(body.email), mail = u => { const s = session(u); db.mails.push({ to: u.email, link: `${url.searchParams.get('redirect_to')}#access_token=${s.access_token}&expires_in=${s.expires_in}&refresh_token=${s.refresh_token}&token_type=bearer&type=signup`, open() { u.ok = true; } }); }; if (old) { if (!db.confirm) return no(422, 'user_already_exists', 'User already registered'); if (old.ok) return [200, { id: 'hidden', email: body.email, identities: [] }]; mail(old); return [200, { id: old.id, email: old.email, identities: [{}] }]; } if (body.password.length < 6) return no(422, 'weak_password', 'Password should be at least 6 characters.'); const u = { id: `u${++n}`, email: body.email, password: body.password, ok: !db.confirm }; users.set(u.email, u); if (db.confirm) { mail(u); return [200, { id: u.id, email: u.email, identities: [{}] }]; } return [200, session(u)]; }
    if (url.pathname === '/auth/v1/recover') { const u = users.get(body.email); if (u) { const s = session(u); db.mails.push({ to: u.email, link: `${url.searchParams.get('redirect_to')}#access_token=${s.access_token}&expires_in=${s.expires_in}&refresh_token=${s.refresh_token}&token_type=bearer&type=recovery`, open() { u.ok = true; } }); } return [200, {}]; }
    if (url.pathname === '/auth/v1/token' && url.searchParams.get('grant_type') === 'password') { const u = users.get(body.email); if (!u || u.password !== body.password) return no(400, 'invalid_credentials', 'Invalid login credentials'); if (!u.ok) return no(400, 'email_not_confirmed', 'Email not confirmed'); return [200, session(u)]; }
    if (url.pathname === '/auth/v1/token') { const u = [...users.values()].find(x => x.id === renew.get(body.refresh_token)); renew.delete(body.refresh_token); return u ? [200, session(u)] : no(400, 'refresh_token_not_found', 'Invalid Refresh Token'); }
    if (!who) return [401, { code: 'PGRST301', message: 'JWT expired' }];
    if (url.pathname === '/auth/v1/user' && method === 'PUT') { if (body.password === who.password) return no(422, 'same_password', 'New password should be different from the old password.'); who.password = body.password; return [200, { id: who.id, email: who.email }]; }
    if (url.pathname === '/auth/v1/user') return [200, { id: who.id, email: who.email }];
    if (url.pathname === '/auth/v1/logout') { tokens.delete(head.authorization.replace('Bearer ', '')); return [204]; }
    if (url.pathname === '/rest/v1/saves' && method === 'GET') return [200, saves.has(who.id) ? [{ data: saves.get(who.id) }] : []];
    if (url.pathname === '/rest/v1/saves') { if (body.user_id !== who.id) return [403, { code: '42501', message: 'new row violates row-level security policy' }]; saves.set(who.id, body.data); return [201]; }
    if (url.pathname === '/rest/v1/rpc/delete_my_account') { users.delete(who.email); saves.delete(who.id); return [204]; } return [404, { message: 'not found' }];
  };
  return db;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const db = mock(), port = Number(process.env.PORT) || 5190;
  createServer(async (q, s) => {
    const path = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (path.startsWith('/auth/') || path.startsWith('/rest/')) { const parts = []; for await (const c of q) parts.push(c); if (db.down) return s.destroy(); const [status, body] = db.answer(q.method, q.url, q.headers, parts.length ? JSON.parse(Buffer.concat(parts)) : null); s.writeHead(status, { 'Content-Type': 'application/json' }); return s.end(body ? JSON.stringify(body) : ''); }
    if (path === '/_mock') { const p = new URL(q.url, 'http://x').searchParams; if (p.has('down')) db.down = p.get('down') === '1'; if (p.has('must')) db.must = p.get('must') === '1'; if (p.has('full')) db.full = p.get('full') === '1'; if (p.has('confirm')) db.confirm = p.get('confirm') === '1'; if (p.has('mail')) { const m = db.mails.at(-1); m?.open(); s.writeHead(200, { 'Content-Type': 'application/json' }); return s.end(JSON.stringify({ to: m?.to, link: m?.link, count: db.mails.length })); } s.writeHead(200, { 'Content-Type': 'application/json' }); return s.end(JSON.stringify({ users: db.users.size, notes: db.notes, saves: [...db.saves.values()], calls: db.calls.slice(-12) })); }
    if (path === '/js/account-config.js') { s.writeHead(200, { 'Content-Type': types['.js'] }); return s.end(`export const ACCOUNT = { url: location.origin, key: 'test-key', open: true, must: ${!!db.must}, free: 3 };`); }
    const file = normalize(join(game, path.endsWith('/') ? `${path}index.html` : path)); if (!file.startsWith(game)) return s.writeHead(403).end();
    try { const b = await readFile(file); s.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); s.end(b); } catch { s.writeHead(404).end('Not found'); }
  }).listen(port, '127.0.0.1', () => console.log(`Test accounts: http://127.0.0.1:${port}`));
}
