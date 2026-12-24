// Makes the computer voices for the game. Double-click "Make voices.cmd", or run: node tools/voice-maker/make-voices.mjs
// Every clip is kept in clips/, so only new or changed lines are made (and paid for) again.
//   Spitch speaks both Yoruba and English, and each person keeps the same voice in both. It needs a key in voice-keys.txt.
//   The other English accents, and the default voices the game falls back on, are free: Microsoft (pip install edge-tts) and Meta.
import { mkdirSync, existsSync, readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { VOICES, GUIDE, english } from '../../game/js/words.js';
import { CHURCH } from '../../game/js/stories.js';
import { SCHOOL } from '../../game/js/friends.js';
import { SNOW } from '../../game/js/christmas.js';
import { STUDIO } from '../../game/js/studio-words.js';
import { TOUR } from '../../game/js/tour-words.js';

const at = p => fileURLToPath(new URL(p, import.meta.url)), out = at('../../game/voices/computer/'), madeFile = at('made.json');
const made = existsSync(madeFile) ? JSON.parse(readFileSync(madeFile, 'utf8')) : {}, keep = () => writeFileSync(madeFile, JSON.stringify(made, null, 1) + '\n');
const keyFile = at('../../voice-keys.txt'), typed = Object.fromEntries((existsSync(keyFile) ? readFileSync(keyFile, 'utf8') : '').split(/\r?\n/).map(l => l.match(/^\s*([A-Z_]+)\s*=\s*["']?([^"'\s]*)/)).filter(Boolean).map(m => [m[1], m[2]]));
const KEY = process.env.SPITCH_API_KEY || typed.SPITCH_API_KEY, SPITCH_URL = process.env.SPITCH_URL || 'https://api.spitch.app/v1/speech';

const yoruba = VOICES.flatMap(g => g.lines.map(l => ({ id: l.id, who: g.id, text: l.yo })));
const spoken = [...VOICES.flatMap(g => g.lines.map(l => ({ id: l.id, who: g.id, text: english(l) }))), ...Object.entries(GUIDE).map(([id, text]) => ({ id, who: id.split('-')[0], text }))];
// The church and the school have sound files of their own, which are only downloaded when she goes inside.
const ROOMS = Object.fromEntries(Object.entries({ church: CHURCH, school: SCHOOL, snow: SNOW, studio: STUDIO, tour: TOUR }).map(([k, all]) => [k, Object.entries(all).map(([id, text]) => ({ id, who: id.split('-')[0], text }))]));

/* ---------- who has which voice ---------- */
// Meta has one voice, so each person gets their own pitch. The other lists are [voice, pitch] or, for Microsoft, [voice, pitch, speed].
const META = { mama: 1.34, baba: 0.95, bisi: 1.44, agba: 1.2, kemi: 1.64, street: 1.5 };
const SPITCH = { mama: ['funmi', 1], baba: ['segun', 1], bisi: ['sade', 1], agba: ['funmi', 0.9], kemi: ['sade', 1.2], street: ['sade', 1.08],
  grace: ['funmi', 1.06], bello: ['sade', 0.94], tobi: ['femi', 1.3], zainab: ['funmi', 1.24], chidi: ['segun', 1.36], noel: ['segun', 0.86], dayo: ['femi', 1.02] };
const ms = (f, m, more) => ({ mama: [f, '-4Hz', '-10%'], baba: [m, '-10Hz', '-12%'], bisi: [f, '+14Hz', '-2%'], agba: [f, '-22Hz', '-20%'], kemi: [f, '+45Hz', '+0%'], street: [f, '+28Hz', '-8%'],
  grace: [f, '+4Hz', '-12%'], bello: [f, '-10Hz', '-8%'], tobi: [m, '+52Hz', '+2%'], zainab: [f, '+34Hz', '-4%'], chidi: [m, '+70Hz', '-2%'], noel: [m, '-22Hz', '-8%'], dayo: [m, '+8Hz', '-4%'], ...more });
const MICROSOFT = {
  ng: ms('en-NG-EzinneNeural', 'en-NG-AbeoNeural'), ke: ms('en-KE-AsiliaNeural', 'en-KE-ChilembaNeural'), za: ms('en-ZA-LeahNeural', 'en-ZA-LukeNeural'), gb: ms('en-GB-HollieNeural', 'en-GB-OliverNeural'),
  us: ms('en-US-AvaNeural', 'en-US-ChristopherNeural', { kemi: ['en-US-AnaNeural', '+0Hz', '-6%'], street: ['en-US-AnaNeural', '-8Hz', '-12%'], zainab: ['en-US-AnaNeural', '-14Hz', '-8%'] }),
};
/* ---------- sound tools ---------- */
// Makes speech longer without changing its pitch, by overlapping small pieces that line up well.
function stretch(x, k, rate = 16000) {
  const W = Math.round(rate * 0.03 / 4) * 4, H = W / 2, S = Math.round(rate * 0.01), n = Math.floor(x.length * k), y = new Float32Array(n + W), w = new Float32Array(n + W); let prev = 0;
  for (let o = 0; o < n; o += H) {
    const want = Math.min(x.length - W, Math.round(o / k)); if (want < 0) break; let best = want, top = -Infinity;
    if (o) for (let c = Math.max(0, want - S); c <= Math.min(x.length - W, want + S); c += 2) { let s = 0, e = 1e-6; for (let i = 0; i < H; i += 2) { const a = x[prev + H + i] || 0, b = x[c + i]; s += a * b; e += b * b; } s /= Math.sqrt(e); if (s > top) { top = s; best = c; } }
    for (let i = 0; i < W; i++) { const h = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / W); y[o + i] += x[best + i] * h; w[o + i] += h; } prev = best;
  }
  for (let i = 0; i < y.length; i++) if (w[i] > 0.01) y[i] /= w[i];
  return y.subarray(0, n);
}
const resample = (x, k) => Float32Array.from({ length: Math.floor((x.length - 1) / k) }, (_, i) => { const p = i * k, a = p | 0; return x[a] + (x[a + 1] - x[a]) * (p - a); });
const shape = (x, pitch, slower, rate) => (pitch === 1 && slower === 1 ? x : resample(stretch(x, pitch * slower, rate), pitch));
const level = x => { let e = 0, n = 0, m = 0; for (const v of x) { m = Math.max(m, Math.abs(v)); if (Math.abs(v) > 0.01) { e += v * v; n++; } } const g = Math.min(0.14 / Math.sqrt(e / (n || 1)), 0.95 / (m || 1)), f = 160; return x.map((v, i) => v * g * Math.min(1, i / f, (x.length - 1 - i) / f)); };
let lame; async function mp3(x, rate) {
  lame ||= (await import('@breezystack/lamejs')).default;
  const enc = new lame.Mp3Encoder(1, rate, 64), pcm = Int16Array.from(level(x), v => Math.max(-1, Math.min(1, v)) * 32767), parts = [];
  for (let i = 0; i < pcm.length; i += 1152) parts.push(Buffer.from(enc.encodeBuffer(pcm.subarray(i, i + 1152)))); parts.push(Buffer.from(enc.flush())); return Buffer.concat(parts);
}
const pcm16 = b => Float32Array.from({ length: b.length >> 1 }, (_, i) => b.readInt16LE(i * 2) / 32768);
/* ---------- the three makers: each turns lines into clips ---------- */
const rest = ms => new Promise(r => setTimeout(r, ms));
async function spitch(jobs, save, language, speed) { // three at a time, waiting as long as Spitch asks when its limit for the minute is used up
  const queue = jobs.slice(), headers = { 'content-type': 'application/json', authorization: `Bearer ${KEY}`, 'X-Data-Retention': 'false' }; let stop = '';
  await Promise.all([0, 1, 2].map(async () => {
    for (let j; !stop && (j = queue.shift());) for (let go = 0; !stop; go++) {
      let why = '', wait = 700 * 2 ** go;
      try {
        const r = await fetch(SPITCH_URL, { method: 'POST', headers, body: JSON.stringify({ text: j.text, language, voice: j.voice[0], format: 'pcm_s16le', speed: j.slow ? 0.7 : speed }), signal: AbortSignal.timeout(40000) });
        if (r.ok) { const x = pcm16(Buffer.from(await r.arrayBuffer())); if (x.length < 2400) throw new Error('the clip was empty'); await save(j, shape(x, j.voice[1], j.slow ? 1.2 : 1, 24000), 24000); break; }
        why = `${r.status} ${(await r.text()).slice(0, 160)}`; if (r.status < 500 && r.status !== 429) stop = why; wait = Math.max(wait, Math.min(65, +r.headers.get('retry-after') || 0) * 1000 + Math.random() * 500);
      } catch (e) { why = e.message; }
      if (go > 4) stop ||= why; if (!stop) await rest(wait);
    }
  }));
  if (stop) console.log(`  Spitch stopped: ${stop.replaceAll(KEY, '(your key)')}`);
}
const MAKE = {
  async meta(jobs, save) {
    let hf; try { hf = await import('@huggingface/transformers'); } catch { console.log('  Meta needs a bigger download first: cd tools/voice-maker, then npm install'); return; }
    hf.env.cacheDir = at('models/'); const id = 'Xenova/mms-tts-yor', tok = await hf.AutoTokenizer.from_pretrained(id), model = await hf.VitsModel.from_pretrained(id, { dtype: 'fp32' });
    for (const j of jobs) await save(j, shape((await model(tok(j.text.toLowerCase()))).waveform.data, j.voice, 1.22, 16000), 16000);
  },
  microsoft(jobs, save, dir) {
    const list = jobs.map(({ id, text, voice: [voice, pitch, rate] }) => ({ file: `${dir}/${id}.mp3`, text, voice, pitch, rate }));
    const r = spawnSync('python', [at('edge.py')], { input: JSON.stringify(list), encoding: 'utf8', maxBuffer: 1e8, env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' } });
    if (r.error || r.stderr) console.log(`  ${r.error ? 'Python is needed for the Microsoft voices' : r.stderr.slice(-400)}`); for (const j of jobs) if (r.stdout?.includes(`ok ${j.id}.mp3`)) save(j);
  },
  yoSpitch: (jobs, save) => spitch(jobs, save, 'yo', 0.85), enSpitch: (jobs, save) => spitch(jobs, save, 'en', 0.9),
};

/* ---------- make what is missing ---------- */
const recipe = (l, cast) => `${l.text} ${cast[l.who]}${l.slow ? ' slow' : ''}`; // a clip is made again only when its words or voice change
async function pack(name, maker, lines, cast) {
  const dir = at(`clips/${name}`); mkdirSync(dir, { recursive: true });
  const jobs = lines.map(l => ({ ...l, voice: cast[l.who], recipe: recipe(l, cast) })), need = jobs.filter(j => made[`${name}/${j.id}`] !== j.recipe || !existsSync(`${dir}/${j.id}.mp3`)), known = new Set(lines.map(l => l.id));
  for (const f of readdirSync(dir)) if (!known.has(f.slice(0, -4))) { rmSync(`${dir}/${f}`); delete made[`${name}/${f.slice(0, -4)}`]; }
  let n = 0; const save = async (j, x, rate) => { if (x) writeFileSync(`${dir}/${j.id}.mp3`, await mp3(x, rate)); made[`${name}/${j.id}`] = j.recipe; n++; if (x) keep(); };
  if (need.length) { await MAKE[maker](need, save, dir); await rest(0); keep(); }
  console.log(`${name}: made ${n}, ${lines.length - need.length} already done${n < need.length ? `, ${need.length - n} still missing` : ''}`);
}
const recipes = {}, want = [['yo-meta', 'meta', yoruba, META], ...Object.keys(MICROSOFT).map(a => [`en-${a}-microsoft`, 'microsoft', spoken, MICROSOFT[a]]), ['yo-spitch', 'yoSpitch', yoruba, SPITCH], ['en-ng-spitch', 'enSpitch', spoken.map(l => ({ ...l, slow: l.text.split(' ').length < 3 })), SPITCH] /* one or two words go by too fast otherwise */,
  ...Object.entries(ROOMS).flatMap(([room, lines]) => [...Object.keys(MICROSOFT).map(a => [`en-${a}-microsoft-${room}`, 'microsoft', lines, MICROSOFT[a]]), [`en-ng-spitch-${room}`, 'enSpitch', lines, SPITCH]])];
for (const [name, maker, lines, cast] of want) {
  recipes[name] = Object.fromEntries(lines.map(l => [l.id, recipe(l, cast)]));
  if (maker.endsWith('Spitch') && !KEY) console.log(`${name}: no Spitch key in voice-keys.txt`); else await pack(name, maker, lines, cast);
}

/* ---------- one file per voice for the game, with a list saying where each clip starts ---------- */
// The game uses Spitch when nearly all of a voice is there. Any line it lacks, and any file that will not load, uses the default voice.
mkdirSync(out, { recursive: true }); const listFile = out + 'list.json', was = existsSync(listFile) ? JSON.parse(readFileSync(listFile, 'utf8')) : {};
const good = n => Object.keys(recipes[n]).filter(id => made[`${n}/${id}`] === recipes[n][id] && existsSync(at(`clips/${n}/${id}.mp3`))), share = n => good(n).length / Object.keys(recipes[n]).length;
const SPARE = { yo: 'yo-meta', en: 'en-ng-microsoft' }, list = { yo: SPARE.yo, en: {}, spare: SPARE, packs: {} };
for (const n of Object.values(SPARE)) if (share(n) < 1) console.log(`  Careful: the default voice ${n} is missing ${Math.round((1 - share(n)) * 100)}% of its lines`);
const choseMeta = was.yo === 'yo-meta' && was.packs['yo-spitch']; // someone preferred it in the blind test, so keep it
if (share('yo-spitch') >= 0.9 && !choseMeta) list.yo = 'yo-spitch';
for (const a of ['ng', 'gb', 'us', 'ke', 'za']) { const n = [`en-${a}-spitch`, `en-${a}-microsoft`].find(n => recipes[n] && share(n) >= 0.9); if (n) list.en[a] = n; }
const inUse = [...Object.values(SPARE), ...(share('yo-spitch') >= 0.9 ? ['yo-spitch'] : []), ...Object.values(list.en)], inRooms = inUse.flatMap(n => Object.keys(ROOMS).map(room => `${n}-${room}`)).filter(n => recipes[n] && share(n) >= 0.9); // a room without its own Spitch voices uses the default ones
for (const n of new Set([...inUse, ...inRooms])) {
  const parts = [], where = {}; let p = 0; for (const id of good(n)) { const b = readFileSync(at(`clips/${n}/${id}.mp3`)); where[id] = [p, b.length]; p += b.length; parts.push(b); }
  const all = Buffer.concat(parts), file = `${n}.${createHash('sha256').update(all).digest('hex').slice(0, 8)}.mp3`; list.packs[n] = { file, at: where }; if (!existsSync(out + file)) writeFileSync(out + file, all);
}
list.credit = `${Object.keys(list.packs).some(n => n.endsWith('spitch')) ? 'Voices by Spitch. Other accents and default voices by' : 'Voices by'} Microsoft and Meta MMS (facebook/mms-tts-yor), CC BY-NC 4.0, with pitch and speed changed. For personal use only.`;
writeFileSync(listFile, JSON.stringify(list) + '\n');
const used = new Set(Object.values(list.packs).map(p => p.file)); for (const f of readdirSync(out)) if (f.endsWith('.mp3') && !used.has(f)) rmSync(out + f);
console.log(`\nYoruba voice: ${list.yo}. English accents: ${Object.values(list.en).join(', ')}. Default if anything fails: ${Object.values(SPARE).join(' and ')}.`);
