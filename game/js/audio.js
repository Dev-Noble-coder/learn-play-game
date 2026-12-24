// Every word is spoken by a family recording if there is one, then the computer voice, and then a talking drum
// that copies the low, middle and high tones of the word, as the real drum does.
import { tones } from './words.js';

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
const pack = lang => (lang === 'yo' ? made.yo : made.en[set.accent] || made.en.ng), spare = lang => made.spare?.[lang], clip = (p, id) => made.packs[p]?.at[id];
const mine = (lang, id) => lang === 'yo' && family[id], has = (lang, id) => !!id && !!(mine(lang, id) || clip(pack(lang), id) || clip(spare(lang), id));
const name = (lang, id) => mine(lang, id) || `${pack(lang)}/${id}`;
const load = u => fetch(u).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); });
const slice = (p, id) => { const c = clip(p, id); if (!c) return null; whole[p] ||= load(`voices/computer/${made.packs[p].file}`).catch(e => { setTimeout(() => { delete whole[p]; }, 30000); throw e; }); return whole[p].then(b => b.slice(c[0], c[0] + c[1])); };
async function find(lang, id) {
  for (const from of [() => mine(lang, id) && load(`voices/${family[id]}`), () => slice(pack(lang), id), () => slice(spare(lang), id)]) try { const b = await from(); if (b) return trim(await ctx.decodeAudioData(b)); } catch { /* try the next one */ }
  return null;
}
const get = (lang, id) => { const u = name(lang, id); return (cache[u] ||= find(lang, id).then(c => { if (c) length[u] = c.len; else delete cache[u]; return c; })); };
// On slow internet the whole pack takes a while, so a line she is waiting for is also fetched by itself. The first to arrive is used.
async function part(lang, id) {
  const p = pack(lang), c = clip(p, id), u = name(lang, id); if (!c || mine(lang, id)) return null;
  const r = await fetch(`voices/computer/${made.packs[p].file}`, { headers: { Range: `bytes=${c[0]}-${c[0] + c[1] - 1}` }, cache: 'no-store' }); if (!r.ok) return null;
  const b = await r.arrayBuffer(), t = trim(await ctx.decodeAudioData(r.status === 206 ? b : b.slice(c[0], c[0] + c[1]))); length[u] = t.len; cache[u] = Promise.resolve(t); return t;
}
function soon(lang, id) { const a = get(lang, id); if (length[name(lang, id)]) return a; const b = part(lang, id).catch(() => null); return Promise.race([a.then(c => c || b), b.then(c => c || a)]); }
// Starts the voices downloading while she is still typing her name.
export async function fetchVoices(s) { set = { ...s }; await listed; for (const l of set.hear === 'en' ? ['en'] : set.hear === 'yo' ? ['yo'] : ['yo', 'en']) { const id = Object.keys(made.packs[pack(l)]?.at || {})[0]; if (id) await slice(pack(l), id).catch(() => {}); } }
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
  if (w.only === 'en') return [...en, ...guide]; if (set.hear === 'yo') return yo;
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
  boom: () => ctx && tone(120, ctx.currentTime, 0.5, { to: 45, vol: 0.3 }),
};

// A quiet, slow highlife-style guitar loop.
const LINE = [0, 4, 7, 9, 7, 4, 2, 4, 5, 9, 12, 9, 7, 5, 4, 2, 0, 4, 7, 12, 9, 7, 4, 7, 7, 11, 14, 11, 7, 5, 2, -1];
const BASS = [0, 0, 5, 5, 0, 0, 7, 7];
function tune() {
  if (!ctx || ctx.state !== 'running') return;
  if (nextAt < ctx.currentTime - 1) nextAt = ctx.currentTime + 0.1;
  while (nextAt < ctx.currentTime + 0.35) {
    const s = 0.31, n = LINE[beat % 32], up = beat % 2;
    if (beat % 16 !== 15) tone(330 * 2 ** (n / 12), nextAt, 0.75, { type: 'triangle', vol: 0.34, dest: music });
    if (beat % 4 === 0) tone(82.5 * 2 ** (BASS[(beat / 4 | 0) % 8] / 12), nextAt, 0.9, { vol: 0.8, dest: music });
    beat++; nextAt += s * (up ? 0.9 : 1.1);
  }
}
