// Tiny local web server for the game and the recording page. Only this computer can reach it.
// Run: node tools/serve.mjs
//   Game:           http://localhost:5178
//   Record voices:  http://localhost:5178/record/
//   Compare voices: http://localhost:5178/compare/
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, rename, readdir } from 'node:fs/promises';
import { join, normalize, extname, sep, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { VOICES } from '../game/js/words.js';

const at = p => fileURLToPath(new URL(p, import.meta.url));
const PORT = Number(process.env.PORT) || 5178;
const game = at('../game/'), studio = at('../studio/');
const voices = process.env.VOICES_DIR ? resolve(process.env.VOICES_DIR) + sep : at('../game/voices/');
const old = process.env.VOICES_DIR ? join(voices, '..', 'old-voices') : at('../old-voices/');
const ids = new Set(VOICES.flatMap(g => g.lines.map(l => l.id)));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.json': 'application/json', '.txt': 'text/plain' };

const list = async () => Object.fromEntries((await readdir(voices)).filter(f => f.endsWith('.wav') && ids.has(f.slice(0, -4))).sort().map(f => [f.slice(0, -4), f]));
const relist = async () => { const l = await list(); await writeFile(join(voices, 'voices.json'), JSON.stringify(l, null, 1) + '\n'); return l; };
// A replaced or removed recording is moved to old-voices/, never deleted.
const setAside = async id => {
  await mkdir(old, { recursive: true });
  try { await rename(join(voices, `${id}.wav`), join(old, `${id}-${Date.now()}.wav`)); } catch (e) { if (e.code !== 'ENOENT') throw e; }
};
const body = q => new Promise((ok, no) => {
  const parts = []; let n = 0;
  q.on('data', c => { if ((n += c.length) > 3e6) { no(Object.assign(new Error('That recording is too long'), { status: 413 })); q.destroy(); } else parts.push(c); });
  q.on('end', () => ok(Buffer.concat(parts))); q.on('error', no);
});

// The blind test on the compare page decides which Yoruba computer voice the game uses.
async function choose(q, s) {
  const name = (await body(q)).toString(), file = join(voices, 'computer', 'list.json'), l = JSON.parse(await readFile(file, 'utf8'));
  if (!name.startsWith('yo-') || !Object.hasOwn(l.packs, name)) return s.writeHead(400).end('Unknown voice');
  l.yo = name;
  await writeFile(file, JSON.stringify(l) + '\n'); s.writeHead(200).end('Saved');
}
let queue = Promise.resolve(); // one save at a time, so the list never misses one
async function change(q, s, id) {
  // Only the recording page itself may save: other websites are turned away.
  if (![`http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`].includes(q.headers.origin)) return s.writeHead(403).end('Not allowed');
  if (id === 'yoruba' && q.method === 'PUT') return choose(q, s);
  if (!ids.has(id)) return s.writeHead(404).end('Unknown line');
  const data = q.method === 'PUT' ? await body(q) : null;
  if (data && (data.length < 1000 || data.toString('latin1', 0, 4) !== 'RIFF')) return s.writeHead(400).end('Not a recording');
  const done = queue.then(async () => { await setAside(id); if (data) await writeFile(join(voices, `${id}.wav`), data); return relist(); });
  queue = done.catch(() => {});
  s.writeHead(200, { 'content-type': types['.json'] }).end(JSON.stringify(await done));
}

await mkdir(voices, { recursive: true });
await relist();
createServer(async (q, s) => {
  try {
    if (![`localhost:${PORT}`, `127.0.0.1:${PORT}`].includes(q.headers.host)) return s.writeHead(403).end('Not allowed');
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    const save = p.match(/^\/voices\/([a-z0-9-]+)$/);
    if (save && (q.method === 'PUT' || q.method === 'DELETE')) return await change(q, s, save[1]);
    if (p === '/record' || p === '/compare') return s.writeHead(302, { location: `${p}/` }).end();
    if (p === '/compare/') p = '/record/compare.html';
    if (p.endsWith('/')) p += 'index.html';
    const [root, rest] = p.startsWith('/record/') ? [studio, p.slice(8)] : p.startsWith('/voices/') ? [voices, p.slice(8)] : [game, p.slice(1)];
    const file = normalize(join(root, rest));
    if (!file.startsWith(root)) throw 0;
    const data = await readFile(file);
    s.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(data);
  } catch (e) { if (!s.headersSent) s.writeHead(e?.status || 404).end(e?.status ? e.message : 'Not found'); }
}).on('error', e => {
  if (e.code !== 'EADDRINUSE') throw e;
  console.log(`Learn and Play is already running at http://localhost:${PORT}`);
}).listen(PORT, '127.0.0.1', () => console.log(`Game:          http://localhost:${PORT}\nRecord voices: http://localhost:${PORT}/record/`));
