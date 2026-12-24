// Every word is spoken by a family recording if there is one, then the computer voice, and then a talking drum
// that copies the low, middle and high tones of the word, as the real drum does.
import { tones } from './words.js';
import { SONGS } from './christmas.js';

let ctx, out, voice, music, fx, on = true, timer = 0, beat = 0, nextAt = 0, talking = [], turn = 0;
let set = { hear: 'both', accent: 'ng', voice: 1, music: 0.6, fx: 0.8 }, family = {}, made = { yo: '', en: {}, spare: {}, packs: {} };
const cache = {}, length = {}, whole = {};

const json = u => fetch(u).then(r => (r.ok ? r.json() : null)).catch(() => null);
const listed = Promise.all([json('voices/voices.json'), json('voices/computer/list.json')]).then(([a, b]) => { family = a || {}; if (b) made = b; });

export function startAudio() {
  if (ctx) { ctx.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return;
  if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iPhones and iPads: play even when the side switch is on silent
  ctx = new A();
  const bus = to => { const g = ctx.createGain(); g.connect(to); return g; };
  out = bus(ctx.destination); voice = bus(out); music = bus(out); fx = bus(out);
  tuneAudio(set); setSound(on);
  nextAt = ctx.currentTime + 0.3;
  timer = setInterval(tune, 120);
  warm();
}
// Phones pause the sound for a locked screen, a call or another app, and do not start it again by themselves.
const wake = () => { if (ctx && ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {}); };
for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, wake, { capture: true, passive: true });
addEventListener('pageshow', wake); addEventListener('focus', wake);
document.addEventListener('visibilitychange', () => { if (document.hidden) ctx?.suspend().catch(() => {}); else wake(); });
export function setSound(v) { on = v; if (out) out.gain.setTargetAtTime(v ? 0.9 : 0, ctx.currentTime, 0.05); }
export function tuneAudio(s) {
  const again = s.accent !== set.accent || s.hear !== set.hear; set = { ...s }; if (!ctx) return; if (again) warm();
  voice.gain.setTargetAtTime(s.voice * 1.2, ctx.currentTime, 0.05); music.gain.setTargetAtTime(s.music * 0.27, ctx.currentTime, 0.05); fx.gain.setTargetAtTime(s.fx * 1.25, ctx.currentTime, 0.05);
}

function tone(f, t, len, { type = 'sine', vol = 0.3, to = f, dest = fx } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(dest); o.start(t); o.stop(t + len + 0.03);
}
let noise; function hiss(t, len, f, vol) { // rain and clapping hands
  if (!noise) { noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const x = noise.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 0.6; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.4, len * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b).connect(g).connect(fx); s.start(t); s.stop(t + len + 0.05);
}
function drum(text, t) {
  for (const n of tones(text)) {
    if (n < 0) { t += 0.09; continue; }
    const f = [138, 175, 224][n];
    tone(f * 1.12, t, 0.26, { to: f, vol: 0.5, dest: voice });
    tone(f * 2.24, t, 0.09, { to: f * 2, vol: 0.12, type: 'triangle', dest: voice });
    t += 0.19;
  }
  return t + 0.1;
}

/* ---------- voices ---------- */
// The computer voices come in packs: one sound file for each voice, and a list of where every clip starts in it.
// Every clip is made beforehand, so playing never uses up a voice plan. If a clip is missing or will not load, the default voice says it.
const pack = lang => (lang === 'yo' ? made.yo : made.en[set.accent] || made.en.ng), spare = lang => made.spare?.[lang];
// The church, the school and the other rooms have packs of their own, such as "en-ng-spitch-church", which are fetched when she goes in.
const holder = (p, id) => [p, ...['church', 'school', 'snow', 'studio', 'tour'].map(r => `${p}-${r}`)].find(n => made.packs[n]?.at[id]), clip = (p, id) => made.packs[holder(p, id)]?.at[id];
const mine = (lang, id) => lang === 'yo' && family[id], has = (lang, id) => !!id && !!(mine(lang, id) || clip(pack(lang), id) || clip(spare(lang), id));
const name = (lang, id) => mine(lang, id) || `${pack(lang)}/${id}`;
const load = u => fetch(u).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); });
const slice = (from, id) => { const p = holder(from, id), c = clip(from, id); if (!c) return null; whole[p] ||= load(`voices/computer/${made.packs[p].file}`).catch(e => { setTimeout(() => { delete whole[p]; }, 30000); throw e; }); return whole[p].then(b => b.slice(c[0], c[0] + c[1])); };
async function find(lang, id) {
  for (const from of [() => mine(lang, id) && load(`voices/${family[id]}`), () => slice(pack(lang), id), () => slice(spare(lang), id)]) try { const b = await from(); if (b) return trim(await ctx.decodeAudioData(b)); } catch { /* try the next one */ }
  return null;
}
const get = (lang, id) => { const u = name(lang, id); return (cache[u] ||= find(lang, id).then(c => { if (c) length[u] = c.len; else delete cache[u]; return c; })); };
// On slow internet the whole pack takes a while, so a line she is waiting for is also fetched by itself. The first to arrive is used.
async function part(lang, id) {
  const p = holder(pack(lang), id), c = clip(pack(lang), id), u = name(lang, id); if (!c || mine(lang, id)) return null;
  const r = await fetch(`voices/computer/${made.packs[p].file}`, { headers: { Range: `bytes=${c[0]}-${c[0] + c[1] - 1}` }, cache: 'no-store' }); if (!r.ok) return null;
  const b = await r.arrayBuffer(), t = trim(await ctx.decodeAudioData(r.status === 206 ? b : b.slice(c[0], c[0] + c[1]))); length[u] = t.len; cache[u] = Promise.resolve(t); return t;
}
function soon(lang, id) { const a = get(lang, id); if (length[name(lang, id)]) return a; const b = part(lang, id).catch(() => null); return Promise.race([a.then(c => c || b), b.then(c => c || a)]); }
// Starts the voices downloading while she is still typing her name.
export async function fetchVoices(s) { set = { ...s }; await listed; for (const l of set.hear === 'en' ? ['en'] : set.hear === 'yo' ? ['yo'] : ['yo', 'en']) { const id = Object.keys(made.packs[pack(l)]?.at || {})[0]; if (id) await slice(pack(l), id).catch(() => {}); } }
// Fetches the sound file of a room, such as the church. Its clips are only unpacked when they are needed, to save memory on phones.
export async function fetchRoom(room) { await listed; const p = [pack('en'), spare('en')].find(n => made.packs[`${n}-${room}`]), id = p && Object.keys(made.packs[`${p}-${room}`].at)[0]; if (id) await slice(p, id).catch(() => {}); }
export const accents = () => listed.then(() => Object.keys(made.en));
export const voiceCredit = () => listed.then(() => made.credit || '');
function trim(buf) { // skips the silence some voices leave at either end, and brings them all to the same loudness
  const x = buf.getChannelData(0); let a = 0, b = x.length - 1, e = 0, n = 0, top = 0.01;
  while (a < b && Math.abs(x[a]) < 0.012) a++; while (b > a && Math.abs(x[b]) < 0.012) b--;
  for (let i = a; i < b; i++) { const v = Math.abs(x[i]); if (v > top) top = v; if (v > 0.01) { e += v * v; n++; } }
  const from = Math.max(0, a / buf.sampleRate - 0.03); return { buf, from, len: Math.min(buf.duration, b / buf.sampleRate + 0.09) - from, vol: Math.min(4, 0.97 / top, 0.14 / Math.sqrt(e / (n || 1) || 1)) };
}
async function warm() { // gets the clips she is likely to need ready, a few at a time, so they start at once
  await listed; const ids = lang => Object.keys({ ...made.packs[pack(lang)]?.at, ...made.packs[spare(lang)]?.at }), accent = set.accent;
  const jobs = [...(set.hear === 'en' ? [] : [...new Set([...Object.keys(family), ...ids('yo')])].map(id => ['yo', id])), ...(set.hear === 'yo' ? [] : ids('en').map(id => ['en', id]))];
  await Promise.all([0, 1, 2].map(async () => { for (let j; accent === set.accent && (j = jobs.shift());) await get(...j); }));
}
// What to say for a line. w.clips: [[id, Yoruba text], ...]. w.guide: extra English help. w.secret: do not give
// the English away. w.quick: only one language, to keep the game moving. w.only: always this language.
function plan(w) {
  const all = w.clips || [[null, w.yo]], yo = all.map(([id, text]) => ['yo', id, text]), en = all.filter(([id]) => has('en', id)).map(([id]) => ['en', id]), guide = (w.guide || []).filter(id => has('en', id)).map(id => ['en', id]);
  if (w.only === 'en') return [...en, ...guide]; if (w.tell) return [...guide, ...(w.after ? yo : [])]; // stories and school chats are in English in every setting
  if (set.hear === 'yo') return yo;
  if (set.hear === 'en') return en.length || guide.length ? [...en, ...guide] : yo;
  return w.quick ? yo : [...yo, ...(w.secret ? [] : en), ...guide];
}
export const canSay = w => plan(w).length > 0;
export const voiceLength = (id, lang = set.hear === 'en' ? 'en' : 'yo') => length[name(lang, id)] || 0;
export function hush() { turn++; if (!ctx) return; for (const s of talking) { try { s.stop(ctx.currentTime + 0.02); } catch { /* already finished */ } } talking = []; }
// Says a line and resolves with how many seconds it will take.
export async function speak(w) {
  hush(); if (!ctx || !on) return 0;
  const asked = turn; await listed; const p = plan(w), got = await Promise.all(p.map(([l, id]) => (has(l, id) ? soon(l, id) : null)));
  if (asked !== turn) return 0;
  const now = ctx.currentTime; let t = now + 0.03, lang = p[0]?.[0];
  p.forEach(([l, , text], i) => {
    if (l !== lang) { t += 0.22; lang = l; }
    const c = got[i];
    if (c) { const s = ctx.createBufferSource(), v = ctx.createGain(); v.gain.value = c.vol; s.buffer = c.buf; s.connect(v).connect(voice); s.start(t, c.from, c.len); talking.push(s); t += c.len + 0.03; } else if (l === 'yo' && text) t = drum(text, t);
  });
  const low = set.music * 0.09, full = set.music * 0.27; // the guitar goes quiet while someone is talking
  music.gain.cancelScheduledValues(now); music.gain.setTargetAtTime(low, now, 0.05); music.gain.setTargetAtTime(full, t, 0.3);
  return t - now;
}

export const sfx = {
  tap: () => ctx && tone(520, ctx.currentTime, 0.09, { to: 640, vol: 0.16, type: 'triangle' }),
  seed: k => ctx && tone(620 + (k % 6) * 45, ctx.currentTime, 0.07, { to: 420, vol: 0.2, type: 'triangle' }),
  slide: () => ctx && tone(150, ctx.currentTime, 0.14, { to: 110, vol: 0.25 }),
  oops: () => ctx && tone(300, ctx.currentTime, 0.2, { to: 240, vol: 0.14, type: 'triangle' }),
  good: () => ctx && [523, 659, 784].forEach((f, i) => tone(f, ctx.currentTime + i * 0.08, 0.35, { vol: 0.2, type: 'triangle' })),
  lights: () => ctx && [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, ctx.currentTime + i * 0.11, 0.7, { vol: 0.2, type: 'triangle' })),
  horn: () => ctx && [0, 0.17].forEach(d => { tone(392, ctx.currentTime + d, 0.12, { type: 'square', vol: 0.05 }); tone(494, ctx.currentTime + d, 0.12, { type: 'square', vol: 0.04 }); }),
  ring: () => ctx && [0, 0.13, 0.26, 0.39, 0.7, 0.83, 0.96, 1.09].forEach((d, i) => tone([784, 988, 1175, 988][i % 4], ctx.currentTime + d, 0.16, { vol: 0.17, type: 'triangle' })),
  bead: () => ctx && [880, 1175, 1568].forEach((f, i) => tone(f, ctx.currentTime + i * 0.07, 0.25, { vol: 0.16 })),
  door: () => ctx && [0, 0.09, 0.2, 0.3].forEach((d, i) => tone(150 + i * 26, ctx.currentTime + d, 0.13, { to: 190 + i * 30, vol: 0.07, type: 'sawtooth' })),
  step: k => ctx && tone(k ? 150 : 132, ctx.currentTime, 0.05, { to: 80, vol: 0.09 }),
  sit: () => ctx && tone(170, ctx.currentTime, 0.13, { to: 95, vol: 0.28 }),
  note: n => ctx && [1, 2, 3].forEach(k => tone(262 * 2 ** (n / 12) * k, ctx.currentTime, 1.1 / k, { vol: 0.24 / k ** 1.6, type: 'triangle' })),
  drum: k => ctx && tone([150, 205][k] * 1.3, ctx.currentTime, 0.32, { to: [150, 205][k], vol: 0.5 }),
  pad: k => ctx && tone([392, 494, 587, 784][k], ctx.currentTime, 0.36, { vol: 0.28, type: 'triangle' }),
  bell: () => ctx && [0, 0.28, 0.56, 0.84].forEach(d => { tone(1568, ctx.currentTime + d, 0.42, { vol: 0.12 }); tone(2093, ctx.currentTime + d, 0.3, { vol: 0.07 }); }),
  giggle: () => ctx && [0, 0.11, 0.22, 0.33].forEach((d, i) => tone(720 - i * 45, ctx.currentTime + d, 0.09, { to: 900 - i * 50, vol: 0.13, type: 'triangle' })),
  clap: () => ctx && Array.from({ length: 9 }, (_, i) => hiss(ctx.currentTime + i * 0.13 + Math.random() * 0.03, 0.07, 1500, 0.35)),
  rain: () => ctx && hiss(ctx.currentTime, 3.6, 900, 0.16),
  roar: () => ctx && [0, 0.4].forEach(d => tone(130, ctx.currentTime + d, 0.55, { to: 72, vol: 0.13, type: 'sawtooth' })),
  oink: () => ctx && [0, 0.16].forEach(d => tone(210, ctx.currentTime + d, 0.12, { to: 135, vol: 0.09, type: 'sawtooth' })),
  throw: () => ctx && hiss(ctx.currentTime, 0.22, 1300, 0.3),
  paper: () => ctx && [0, 0.09, 0.17].forEach(d => hiss(ctx.currentTime + d, 0.09, 3200, 0.4)),
  tin: () => ctx && [0, 0.07, 0.16].forEach((d, i) => tone(1250 - i * 190, ctx.currentTime + d, 0.16, { to: 900 - i * 150, vol: 0.12, type: 'square' })),
  chime: k => ctx && [[1, 0.24, 1.5], [2.76, 0.06, 0.5], [2, 0.07, 0.9]].forEach(([m, v, l]) => tone(523 * 2 ** (k / 12) * m, ctx.currentTime, l, { vol: v })),
  boom: () => ctx && tone(120, ctx.currentTime, 0.5, { to: 45, vol: 0.3 }),
};

// Quiet, slow guitar loops: highlife on the street, soft broken chords in church, and a skipping tune at school. null is a rest.
const TUNES = {
  street: { line: [0, 4, 7, 9, 7, 4, 2, 4, 5, 9, 12, 9, 7, 5, 4, 2, 0, 4, 7, 12, 9, 7, 4, 7, 7, 11, 14, 11, 7, 5, 2, -1], bass: [0, 0, 5, 5, 0, 0, 7, 7], beat: 0.31 },
  church: { line: [0, 4, 7, 12, 7, 4, 7, 4, 5, 9, 12, 17, 12, 9, 12, 9, 0, 4, 7, 12, 7, 4, 7, 4, -1, 2, 7, 11, 7, 2, 7, 2], bass: [0, 0, 5, 5, 0, 0, -5, -5], beat: 0.4 },
  school: { line: [0, null, 4, 4, 7, null, 4, null, 5, null, 9, 9, 7, null, 4, null, 0, null, 4, 4, 7, 9, 12, null, 11, 9, 7, 5, 4, 2, 0, null], bass: [0, 0, 5, 0, 0, 0, 7, 0], beat: 0.27 },
};
let now = TUNES.street, carol = null, festive = false, last = -1; // carol: which song is playing, and which note of it
const nextCarol = only => { last = last < 0 ? Math.random() * SONGS.length | 0 : (last + 1) % SONGS.length; carol = { s: SONGS[last], n: 0, only }; };
export const setTune = k => { now = TUNES[k]; beat = 0; carol = null; if (k === 'snow') nextCarol(true); }; // the snow village plays nothing but carols
export const setFestive = v => { festive = v; if (v && now === TUNES.street) nextCarol(false); }; // at Christmas the street plays a carol after every four rounds of its own tune
function sing() { // one note of a carol on soft bells, with a low note under it that fits
  const [k, d] = carol.s.notes[carol.n], long = d * carol.s.beat, root = [2, 11, 7].includes(k % 12) && carol.n % 4 ? 7 : [5, 9, 10].includes(k % 12) ? 5 : 0;
  tone(523 * 2 ** (k / 12), nextAt, Math.max(0.7, long * 1.4), { vol: 0.3, dest: music }); tone(1046 * 2 ** (k / 12), nextAt, 0.5, { vol: 0.09, dest: music }); if (carol.n % 3 === 0 || d >= 2) { tone(131 * 2 ** (root / 12), nextAt, 1.1, { vol: 0.5, dest: music }); tone(262 * 2 ** ((root + 4) / 12), nextAt + 0.02, 0.9, { vol: 0.1, type: 'triangle', dest: music }); }
  nextAt += long; if (++carol.n >= carol.s.notes.length) { nextAt += 1.6; const { only } = carol; carol = null; beat = 0; if (only) nextCarol(true); }
}
function tune() {
  if (!ctx || ctx.state !== 'running') return;
  if (nextAt < ctx.currentTime - 1) nextAt = ctx.currentTime + 0.1;
  while (carol && nextAt < ctx.currentTime + 0.35) sing(); if (!now || carol) return; if (festive && now === TUNES.street && beat >= 128) return nextCarol(false);
  while (nextAt < ctx.currentTime + 0.35) {
    const s = now.beat, n = now.line[beat % 32], up = beat % 2;
    if (beat % 16 !== 15 && n !== null) tone(330 * 2 ** (n / 12), nextAt, 0.75, { type: 'triangle', vol: 0.34, dest: music });
    if (beat % 4 === 0) tone(82.5 * 2 ** (now.bass[(beat / 4 | 0) % 8] / 12), nextAt, 0.9, { vol: 0.8, dest: music });
    beat++; nextAt += s * (up ? 0.9 : 1.1);
  }
}
