// Learn and Play: walking around, talking to neighbours, and the three games.
import * as T from '../lib/three.module.js';
import { buildWorld, buildLot, person, vehicle, ankara, MAMA, BABA, BISI } from './world.js';
import { uniform } from './models.js';
import { FOODS, THINGS, NUMBERS, SAY, GUIDE } from './words.js';
import { startAudio, fetchVoices, setSound, setFestive, tuneAudio, speak, hush, canSay, voiceLength, sfx, accents, voiceCredit } from './audio.js';
import { CONTACTS, TALKS, portraits } from './phone.js';
import { places, ICON } from './inside.js';
import { confetti } from './fun.js';
import { putOn, PART } from './wear.js';
import { GIFTS } from './christmas.js';
import { accounts } from './account-ui.js';
import { popups, anyOpen } from './popups.js';
import { tour, HELP } from './tour.js';
import { feedback } from './feedback.js';
import { route } from './path.js';
import * as Jam from './jam-rules.js';
import * as Ayo from './ayo-rules.js';
import { LEVELS, AREAS } from './levels.js';

const $ = id => document.getElementById(id), V = (x, y, z) => new T.Vector3(x, y, z);
const wait = s => new Promise(r => later.push({ s, r })), later = [];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FITS = [[['#ffd23c', '#e8344e', '#1f7a55'], 0], [['#2b9fc4', '#ffffff', '#ffb02e'], 1], [['#e84a7f', '#ffe066', '#5a2a9c'], 0], [['#1f8a70', '#ffd23c', '#ffffff'], 2],
  [['#7b2d8b', '#ffd23c', '#ff7ab8'], 1], [['#ff8a1f', '#ffffff', '#2b4c9b'], 0], [['#12306b', '#5ec3ff', '#ffd23c'], 2], [['#d8322c', '#fff1c9', '#1f7a55'], 1]];
const PRICE = [0, 0, 0, 0, 3, 7, 12, 20]; // beads needed for each dress

/* ---------- saved progress (this device only) ---------- */
const KEY = 'learn-play-1', OLD_KEY = 'little-lagos-1', save = { name: '', who: 'girl', fit: 0, done: [0, 0, 0], words: [], level: 0, wins: 0, sound: true, beads: 0, stars: {}, calls: {}, set: {} };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY) || '{}')); } catch { /* private mode: play without saving */ } // the game had another name before, so its old progress still counts
const set = (save.set = { hear: 'both', accent: 'ng', voice: 1, music: 0.6, fx: 0.8, calls: true, sky: 'story', ...save.set });
const ART = 'learn-play-art-1', art = { pics: [], cloth: '' }; try { Object.assign(art, JSON.parse(localStorage.getItem(ART) || '{}')); } catch { /* fine */ }
let lastCloth = art.cloth; const keepArt = () => { if (art.cloth !== lastCloth) { lastCloth = art.cloth; save.at = Date.now(); write(); acct?.changed(); } while (true) try { localStorage.setItem(ART, JSON.stringify(art)); return; } catch { if (art.pics.length < 2) return; art.pics.pop(); } }; // her pictures and the cloth she designed; when there is no space left, the oldest picture goes
// "at" is when she last changed something. Who is logged in, when we last asked about an account and how long she has tried the game stay on this device.
let acct = null, kept = ''; const rest = () => { const { at, owner, asked, tried, mailed, ...r } = save; return JSON.stringify(r); }, write = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* fine */ } };
const keep = () => { const now = rest(); if (now === kept) return; if (kept) save.at = Date.now(); kept = now; write(); acct?.changed(); };

/* ---------- scene ---------- */
await Promise.allSettled([document.fonts.load('700 40px Andika', 'ILÉ ọ̀'), document.fonts.load('400 20px Andika', 'a ọ̀')]);
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('go').textContent = 'This device cannot show 3D'; throw e; }
let ratio = Math.min(devicePixelRatio, 1.75);
renderer.setPixelRatio(ratio); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1.14;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, 0.1, 320), W = buildWorld(scene), lot = buildLot(scene);
W.lit = save.done.slice(); W.tods = W.lit.filter(Boolean).length; W.flow = !!save.done[2]; const paper = confetti(scene);

const ROOM_SUN = V(0, 0, -1); let me, dress = [], atSchool = false; // everyone wears the uniform at school
// The cloth she designed in the art room is number 8.
const OWN = FITS.length, loadCloth = async () => { if (!art.cloth) return; const i = new Image(); i.src = art.cloth; try { await i.decode(); } catch { return; } const map = new T.CanvasTexture(Object.assign(document.createElement('canvas'), { width: 256, height: 256 })); map.image.getContext('2d').drawImage(i, 0, 0, 256, 256); map.colorSpace = T.SRGBColorSpace; map.wrapS = map.wrapT = T.RepeatWrapping; map.repeat.set(5, 2); map.anisotropy = 4; dress[OWN] = new T.MeshLambertMaterial({ map }); };
const LEGS = ['#1f3f6b', '#2b3a5c', '#5a2a4e', '#17453a', '#4a2358', '#24406e', '#12306b', '#174a36', '#2b3a5c'];
const looks = who => ({ skin: '#7d4c33', cloth: atSchool ? uniform() : (dress[save.fit] ||= ankara(...(FITS[save.fit] || FITS[0]))), shoes: '#ffffff', size: 1.02, ...(who === 'boy' ? { hair: 'low', trousers: atSchool ? '#1f3f6b' : LEGS[save.fit] } : { hair: 'puffs', ribbon: '#e8344e', beads: '#ffd23c' }) });
function makeMe() {
  const at = me ? me.position.clone() : V(0.4, 0, 6.6), ry = me ? me.rotation.y : 0;
  me?.removeFromParent(); me = person(looks(save.who)); for (const k in save.wear) putOn(me, save.wear[k]); me.position.copy(at); me.rotation.y = ry; scene.add(me);
}
if (save.fit === OWN) await loadCloth(); makeMe();

/* ---------- camera ---------- */
const view = { pos: V(0, 6, 20), look: V(0, 2, 0), wantPos: V(0, 6, 20), wantLook: V(0, 2, 0), off: 0 };
let mode = 'title', size = { w: 1, h: 1 }, tapping = null, shake = 0; // tapping: things in a story or a game that are waiting for a finger
function resize() {
  size = { w: innerWidth, h: innerHeight }; renderer.setSize(size.w, size.h, false);
  cam.aspect = size.w / size.h; cam.fov = cam.aspect < 0.8 ? 56 : cam.aspect < 1.3 ? 48 : 42; cam.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
// Puts the camera where a box of half-size (hw, hh) around "at" fills the free part of the screen.
let frame = null;
function applyFrame() {
  if (!frame) return;
  const { at, hw, hh, dir } = frame, free = Math.max(0.35, (size.h - (panelH() + 74)) / size.h), k = Math.tan(cam.fov * Math.PI / 360);
  view.wantLook.copy(at); view.wantPos.copy(at).addScaledVector(dir, Math.max(hh / (k * free), hw / (k * cam.aspect)));
}
const panelH = () => ($('panel').hidden ? 0 : $('panel').offsetHeight + 14);
const cut = () => { applyFrame(); view.pos.copy(view.wantPos); view.look.copy(view.wantLook); view.off = panelH() / 2; };
async function fade(fn) { $('fade').classList.add('on'); await wait(0.3); fn(); cut(); await wait(0.1); $('fade').classList.remove('on'); }

/* ---------- floating labels ---------- */
const tags = new Set();
function tag(cls, html, at, life) { const el = document.createElement('div'); el.className = cls; el.innerHTML = html; $('tags').append(el); const t = { el, at, life: life ?? Infinity, gone() { el.remove(); tags.delete(t); } }; tags.add(t); return t; }
const label = (w, at, life = 2) => tag('tag', `<span lang="yo">${w.yo}<small lang="en">${w.en}</small></span>`, at, life);
const tv = V(0, 0, 0);
function drawTags(dt) {
  for (const t of tags) {
    if ((t.life -= dt) <= 0) { t.gone(); continue; }
    tv.copy(typeof t.at === 'function' ? t.at() : t.at).project(cam);
    const show = tv.z < 1 && !t.off; t.el.style.visibility = show ? 'visible' : 'hidden';
    const half = t.el.className === 'tag' ? (t.half ||= t.el.firstChild.offsetWidth / 2 + 6) : 0;
    const x = (tv.x + 1) / 2 * size.w, y = (1 - tv.y) / 2 * size.h;
    if (show) t.el.style.transform = `translate(${half ? Math.max(half, Math.min(size.w - half, x)) : x}px,${half ? Math.max(136, y) : y}px)`;
  }
}

/* ---------- talking ---------- */
let last = null, pick = null, spoken = Promise.resolve(0);
const both = (el, w) => { const s = document.createElement('small'), en = set.hear === 'en'; el.lang = en ? 'en' : 'yo'; el.textContent = en ? w.en : w.yo; s.lang = en ? 'yo' : 'en'; s.textContent = en ? w.yo : w.en; el.append(s); return el; };
// Shows a line with buttons and resolves with the number of the button pressed. A button is text, or { yo, en }.
function panel(who, w, buttons = [], face = '') {
  const told = w.tell && !w.yo; $('panel').classList.toggle('told', !!w.tell); $('yo').lang = told ? 'en' : 'yo';
  $('panel').hidden = false; $('who').textContent = who; $('yo').textContent = told ? w.en : w.yo; $('en').textContent = told ? '' : w.en || ''; $('face').hidden = !face; if (face) $('face').src = face;
  const talk = !w.quiet && canSay(w); $('hear').hidden = !talk; last = w; $('btns').replaceChildren(); $('btns').className = buttons[0]?.html ? 'cards' : buttons.length > 3 ? 'tight' : '';
  if (talk) spoken = speak(w);
  if (!buttons.length) return Promise.resolve(-1);
  return new Promise(res => { pick = i => { pick = null; sfx.tap(); res(i); }; buttons.forEach((b, i) => { const el = document.createElement('button'); if (b.html) { el.innerHTML = b.html; el.setAttribute('aria-label', b.name); el.className = `plain ${b.cls || ''}`; } else if (b.yo) both(el, b); else el.textContent = b; if (i && !b.html) el.className = 'plain'; el.onclick = () => pick?.(i); $('btns').append(el); }); });
}
// Waits until the last line has been said, and at least `least` seconds.
async function heard(least = 0) { const t0 = t, d = Math.min(7, (await Promise.race([spoken, wait(1.2)])) || 0); await wait(Math.max(0.05, Math.max(least, d + 0.15) - (t - t0))); }
const shut = () => { $('panel').hidden = true; pick = null; };
$('hear').onclick = () => last && speak(last);
function learn(id, w) { if (!save.words.includes(id)) { save.words.push(id); keep(); $('wordCount').textContent = save.words.length; } return w; }
// A line said by someone: say('mama', 'welcome') plays the recording "mama-welcome".
// Extra English help, such as 'mama-g-help', is shown after the line and spoken unless she chose Yoruba only.
const say = (who, key, guide = []) => ({ yo: SAY[key].yo, en: [SAY[key].en, ...guide.map(g => GUIDE[g])].join(' '), clips: [[`${who}-${key}`, SAY[key].yo]], guide });
const foodWord = k => ({ ...FOODS[k], clips: [[`mama-${k}`, FOODS[k].yo]] }), thing = k => ({ ...THINGS[k], clips: [[`street-${k}`, THINGS[k].yo]] });
const all = () => Object.fromEntries([...Object.keys(FOODS).map(k => [k, foodWord(k)]), ...Object.keys(THINGS).map(k => [k, thing(k)])]);
const greet = t => {
  const when = W.tods > 2.5 ? 'night' : W.tods > 1.5 ? 'evening' : 'afternoon', a = say('street', when), b = say('street', t);
  return { yo: `${a.yo}, ${b.yo}!`, en: `${a.en}, ${t === 'sa' ? 'Sir' : 'Ma'}!`, clips: [...a.clips, ...b.clips] };
};

/* ---------- neighbours ---------- */
const PEOPLE = [
  { name: 'Màmá Tọ́lá', short: 'Market', who: W.mama, at: MAMA, stand: V(MAMA.x, 0, MAMA.z + 3), up: 2.9, play: market },
  { name: 'Bàbá Àgbà', short: 'Ayò', who: W.baba, at: BABA, stand: V(BABA.x, 0, BABA.z + 2.8), up: 2.7, play: ayo },
  { name: 'Officer Bísí', short: 'Traffic', who: W.bisi, at: BISI, stand: V(BISI.x, 0, BISI.z + 1.5), up: 2.6, play: jam },
];
PEOPLE.forEach((p, i) => { p.i = i; p.mark = tag('mark', '<svg viewBox="0 0 42 52"><path d="M21 49 9 33h7V4h10v29h7L21 49Z"/></svg>', V(p.at.x, p.up, p.at.z)); });
const BULB = 'M9 17h6M10 20.500h4M12 3a6 6 0 0 0-3.500 10.900V17h7v-3.100A6 6 0 0 0 12 3Z', head = s => () => { if (mode === 'walk') { guide.stop(); goal = s.stand.clone(); visit = s; sfx.tap(); } };
const street = { id: 'street', solids: W.solids, cars: W.cars, min: [-29, -7.7], max: [29, 14] }; let here = street; // where she is: the street, the church or the school
const spots = () => [...PEOPLE.map((p, i) => ({ text: p.short, icon: BULB, act: head(p), on: save.done[i], aria: `${p.name}: ${save.done[i] ? 'lights on' : 'needs help'}` })), ...inside.doorSpots.map(d => ({ text: d.name, icon: ICON[d.id], act: head(d), door: 1, fresh: !save.been?.[d.id] }))];
const hud = () => { // the buttons at the top: people and places she can go to from here, and the tutorial
  const list = here !== street ? inside.chips() : [...spots(), { text: 'How to play', icon: HELP, act: () => { if (guide.on) return; sfx.tap(); guide.start(); }, fresh: !save.tour }];
  $('bulbs').replaceChildren(...list.map(c => { const b = document.createElement('button'); b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${c.icon}"/></svg>`; b.append(c.text); b.className = c.on ? 'on' : c.icon === BULB ? '' : `go${c.fresh ? ' fresh' : ''}`; if (c.yo) b.lang = 'yo'; if (c.aria) b.setAttribute('aria-label', c.aria); b.onclick = c.act; return b; }));
  $('wordCount').textContent = save.words.length; $('phoneBtn').hidden = here !== street; showJob();
};
const arrive = s => (s.act ? s.act(s) : talkTo(s));

async function talkTo(p) {
  mode = 'busy'; goal = visit = null; $('near').hidden = true;
  me.rotation.y = Math.atan2(p.at.x - me.position.x, p.at.z - me.position.z); if (p.i === 2) p.who.rotation.y = me.rotation.y + Math.PI;
  p.who.wave = 1; const mid = me.position.clone().lerp(p.at, 0.5).setY(1.35);
  frame = { at: mid, hw: 2.3, hh: 1.75, dir: V(0.32, 0.32, 1).normalize() };
  await panel(save.name, p.i === 2 ? { ...say('street', 'work'), yo: `${SAY.work.yo}!`, en: `${SAY.work.en}!` } : greet(p.i ? 'sa' : 'ma'), ['Say it']);
  try { await p.play(p); } finally { shut(); p.who.wave = 0; if (p.i === 2) p.who.rotation.y = 0; }
}
async function finish(p) { // switch on this neighbour's lights
  shut(); frame = null; const first = !save.done[p.i];
  save.done[p.i] = 1; keep(); hud();
  if (!first) { mode = 'walk'; return; }
  mode = 'show'; const sx = p.i === 1 ? 2 : p.at.x; view.wantPos.set(sx, 4.2, 15.5); view.wantLook.set(sx, 4.1, -4); await wait(0.9);
  W.lit[p.i] = 1; if (p.i === 2) { W.flow = true; sfx.horn(); } sfx.lights(); await wait(2.6);
  if (save.done.every(Boolean)) await party(); mode = 'walk';
}
async function party() {
  view.wantPos.set(0, 4.4, 19); view.wantLook.set(0, 6.6, -6); me.position.set(0.4, 0, 6.6); me.rotation.y = 0; partying = 1;
  await wait(2.2); $('bYo').textContent = SAY.holiday.yo; $('bEn').textContent = `Happy celebrations, ${save.name}! The whole street is shining.`; $('banner').hidden = false; speak(say('street', 'holiday'));
  for (let i = 0; i < 13; i++) { W.burst(-13 + Math.random() * 26, 12 + Math.random() * 5, -14); sfx.boom(); await wait(0.5 + Math.random() * 0.45); }
  await wait(1.6); $('banner').hidden = true; partying = 0;
}
let partying = 0;

/* ---------- market: learn food words, then find them ---------- */
let tapFood = null;
const foodAt = k => () => W.foods[k].getWorldPosition(V(0, 0, 0)).add(V(0, 0.55, 0)), hops = {};
const mixUp = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
async function market(p) {
  if (await panel(p.name, say('mama', 'welcome', ['mama-g-help']), ['Yes, Ma!', 'Not now'])) { frame = null; mode = 'walk'; return; }
  me.visible = false; frame = { at: V(MAMA.x, 1.55, MAMA.z + 0.9), hw: 2.15, hh: 1.25, dir: V(0, cam.aspect < 0.8 ? 0.26 : 0.5, 1).normalize() }; W.mama.wave = 0;
  const fresh = mixUp(Object.keys(FOODS).filter(k => !save.words.includes(k))), old = mixUp(Object.keys(FOODS).filter(k => save.words.includes(k))), six = [...fresh, ...old].slice(0, 6);
  const tapped = () => new Promise(r => { tapFood = r; });
  for (const part of [six.slice(0, 3), six.slice(3)]) {
    const todo = new Set(part);
    panel(p.name, say('mama', 'look', ['mama-g-tap']));
    while (todo.size) { todo.forEach(k => { hops[k] = 1; }); const k = await tapped(); hops[k] = 0; learn(k); label(FOODS[k], foodAt(k), 2.2); spoken = speak(foodWord(k)); todo.delete(k); await wait(0.5); }
    await heard(1.3);
    for (const k of mixUp(part === six ? part : [...part, ...(part[0] === six[3] ? [six[Math.random() * 3 | 0]] : [])])) {
      const w = FOODS[k], ask = { yo: `${SAY.give.yo} ${w.yo}.`, en: set.hear === 'en' ? `${SAY.give.en} ${w.en}.` : 'Please give me the… can you find it?', clips: [['mama-give', SAY.give.yo], [`mama-${k}`, w.yo]], guide: ['mama-g-find'], secret: 1 }; let tries = 0;
      const show = () => { const pr = panel(p.name, ask, ['Show me']); pr.then(() => { hops[k] = 1; ask.en = `${SAY.give.en} ${w.en}.`; $('en').textContent = ask.en; ask.secret = 0; ask.guide = []; $('btns').replaceChildren(); speak(ask); }); }; show();
      for (;;) {
        const got = await tapped();
        if (got === k) break;
        sfx.oops(); label(FOODS[got], foodAt(got), 1.8); if (++tries > 1) hops[k] = 1;
      }
      hops[k] = 0; sfx.good(); label(w, foodAt(k), 1.6); panel(p.name, { ...say('mama', 'welldone'), en: `${SAY.welldone.en} ${w.yo[0].toUpperCase() + w.yo.slice(1)} is ${w.en}.` }); fly[k] = 0.0001; await heard(2.1);
    }
  }
  tapFood = null; await panel(p.name, { ...say('mama', 'thanks'), en: `${SAY.thanks.en} You know ${save.words.filter(k => FOODS[k]).length} food words now.` }, ['Switch on the lights']);
  me.visible = true; bead(); await finish(p);
}
const fly = {};
function foods(dt, t) {
  for (const k in W.foods) {
    const f = W.foods[k], h = f.userData.home; f.position.copy(h); f.scale.setScalar(1);
    if (hops[k]) { f.position.y += Math.abs(Math.sin(t * 4.5)) * 0.2; f.scale.setScalar(1.12); }
    if (fly[k]) { fly[k] += dt / 0.8; const u = fly[k]; if (u > 2.4) fly[k] = 0; else if (u >= 1) f.scale.setScalar(Math.max(0.001, u < 1.6 ? 0.001 : (u - 1.6) / 0.8)); else { f.position.lerpVectors(h, W.basket, u); f.position.y += Math.sin(u * Math.PI) * 0.9; f.scale.setScalar(1 - u * 0.3); } }
  }
}

/* ---------- Ayò ---------- */
let game = null, tapPit = null, nums = [];
const seeds = Array.from({ length: 48 }, (_, i) => ({ spot: i / 4 | 0, n: i % 4, p: V(0, 0, 0), from: V(0, 0, 0), t: 1 })), sd = new T.Object3D();
const seedAt = (spot, n) => { const c = spot < 12 ? W.pits[spot] : W.stores[spot - 12], lay = spot < 12 ? 7 : 12, l = n / lay | 0, k = n % lay, a = k * 2.4 + l, r = 0.05 * Math.sqrt(k) * (spot < 12 ? 1 : 0.95); return V(c.x + Math.cos(a) * r, c.y + 0.06 + l * 0.075, c.z + Math.sin(a) * r * (spot < 12 ? 1 : 2)); };
const put = (s, spot, n) => { s.from.copy(s.p); s.spot = spot; s.n = n; s.t = 0; };
seeds.forEach(s => s.p.copy(seedAt(s.spot, s.n)));
function drawSeeds(dt) {
  seeds.forEach((s, i) => { s.t = Math.min(1, s.t + dt / 0.3); const to = seedAt(s.spot, s.n); s.p.lerpVectors(s.from, to, s.t); if (s.t >= 1) s.p.copy(to); sd.position.copy(s.p); sd.position.y += Math.sin(s.t * Math.PI) * 0.28 * (s.t < 1 ? 1 : 0); sd.updateMatrix(); W.seeds.setMatrixAt(i, sd.matrix); });
  W.seeds.instanceMatrix.needsUpdate = true;
}
const inSpot = k => seeds.filter(s => s.spot === k), tidy = k => inSpot(k).forEach((s, n) => { if (s.n !== n) put(s, k, n); });
const count = () => nums.forEach((n, i) => { n.el.firstChild.textContent = inSpot(i).length; });
const world = v => v.clone().add(W.ayo.position);
async function sow(i) {
  const { game: next, path, won } = Ayo.play(game, i), hand = inSpot(i), mine = game.turn;
  for (let n = 0; n < path.length; n++) { put(hand[n], path[n], inSpot(path[n]).length); sfx.seed(n); if (n < 12) speak({ yo: NUMBERS[n], clips: [[`baba-${n + 1}`, NUMBERS[n]]], quick: 1 }); if (n < 12) tag('tag', `<span lang="yo">${NUMBERS[n]}</span>`, world(W.pits[path[n]]).add(V(0, 0.32, 0)), 0.5); count(); await wait(Math.max(0.42, Math.min(0.95, voiceLength(`baba-${n + 1}`)))); }
  if (won.length) { await wait(0.3); for (const k of won) { for (const s of inSpot(k)) put(s, 12 + mine, inSpot(12 + mine).length); sfx.good(); count(); await wait(0.45); } }
  game = next;
}
async function ayo(p) {
  const who = await panel(p.name, say('baba', 'welcome', ['baba-g-who']), ['Me and Bàbá', 'Me and a friend', 'Not now']);
  if (who === 2) { frame = null; mode = 'walk'; return; }
  const TARGET = 12, two = who === 1; me.visible = false; W.baba.wave = 0;
  frame = { at: V(BABA.x, 0.95, BABA.z + 0.95), hw: 2.2, hh: 0.95, dir: V(0, 1, 0.92).normalize() };
  game = Ayo.newGame(); seeds.forEach((s, i) => put(s, i / 4 | 0, i % 4));
  nums = [...W.pits, ...W.stores].map((v, i) => tag('num', '<span></span>', world(v).add(i < 12 ? V(0, 0, i < 6 ? 0.34 : -0.34) : V(0, 0, 0.56)))); count();
  await panel(p.name, { yo: 'Ayò', en: 'Tap one of your holes. The seeds hop out, one in each hole. End on 2 or 3 seeds in the far row and you win them!', clips: [], guide: ['baba-g-rules'] }, ['I am ready']);
  let quit = false; const leave = () => { quit = true; tapPit?.(-1); };
  while (!quit && !(game = Ayo.settle(game, TARGET)).over) {
    const ok = Ayo.legal(game), mine = game.turn === 0 || two, score = `${save.name} ${game.store[0]}, ${two ? 'Friend' : 'Bàbá'} ${game.store[1]}. First to ${TARGET} wins.`;
    const turn = panel(p.name, { ...say('baba', mine ? 'yourturn' : 'myturn'), en: `${mine ? (game.turn ? "Friend's turn (far row)." : 'Your turn.') : 'My turn.'} ${score}`, quick: 1 }, ['Stop playing']); turn.then(leave);
    let k;
    if (mine) { W.pitGlow.forEach((g, i) => { g.on = ok.includes(i); }); do k = await new Promise(r => { tapPit = r; }); while (k !== -1 && !ok.includes(k)); tapPit = null; W.pitGlow.forEach(g => { g.on = false; }); }
    else { await wait(1.1); k = Ayo.choose(game, Math.min(2, save.wins)); }
    if (quit) break;
    $('btns').replaceChildren(); await sow(k); await wait(0.35);
  }
  W.pitGlow.forEach(g => { g.on = false; }); const [a, b] = game.store, end = !quit;
  if (end) { sfx.good(); if (!two && a > b) { save.wins++; keep(); } await panel(p.name, a > b ? { ...say('baba', 'welldone', ['baba-g-win']), en: `${SAY.welldone.en} ${save.name} wins, ${a} seeds to ${b}.` } : { ...say('baba', 'thanks', two ? [] : [a === b ? 'baba-g-equal' : 'baba-g-lose']), en: a === b ? 'We are equal! What a good game.' : `${two ? 'Friend wins' : 'I win this time'}, ${b} seeds to ${a}. Good game, ${save.name}!` }, [save.done[1] ? 'Back to the street' : 'Switch on the lights']); }
  nums.forEach(n => n.gone()); nums = []; game = null; me.visible = true; seeds.forEach((s, i) => put(s, i / 4 | 0, i % 4));
  if (end) { bead(); await finish(p); } else { frame = null; mode = 'walk'; }
}

/* ---------- go-slow puzzle ---------- */
let cars = [], state = null, drag = null, jamWon = null, steps = 0, past = [];
const COL = ['#e8344e', '#2f9e8f', '#ffffff', '#6a5acd', '#ff8a1f', '#3f7fc0', '#e88ab0', '#5fae57'], S = 0.515;
const SHORT = [['car'], ['car'], ['icecream'], ['car'], ['police', '#1d3b78'], ['car'], ['ambulance'], ['car']], LONG = [['tanker'], ['brt'], ['lorry'], ['molue', '#5fae57'], ['brt', '#c9302c']];
const GROUND = ['#d9a673', '#a9c98b', '#cfae9c', '#b7a7c9', '#e0b45c'];
const place = (g, p) => g.position.set(p.dir === 'h' ? p.c + p.len / 2 - 3 : p.c - 2.5, 0, p.dir === 'v' ? p.r + p.len / 2 - 3 : p.r - 2.5);
function setLevel(n) {
  cars.forEach(c => c.g.removeFromParent()); state = LEVELS[n].pieces; steps = 0; past = []; lot.userData.ground.material.color.set(GROUND[LEVELS[n].area]); let a = n, b = n * 3;
  cars = state.map((p, i) => { const [k, c] = !i ? ['danfo'] : p.len === 3 ? LONG[b++ % 5] : SHORT[a++ % 8], g = vehicle(k, c || (i && k !== 'icecream' && k !== 'ambulance' ? COL[(i + n) % 8] : undefined)); g.scale.setScalar(S); g.rotation.y = p.dir === 'v' ? (i % 2 ? Math.PI / 2 : -Math.PI / 2) : 0; place(g, p); lot.add(g); g.userData.car = i; return { g, nudge: 0 }; });
}
function move(i, v) { past.push(state); state = Jam.moved(state, i, v); steps++; sfx.slide(); if (Jam.solved(state)) jamWon?.(true); else jamText(); }
let lvl = 0;
const TOOLS = ['Hint', 'Undo', 'Start over', 'All puzzles', 'Leave'], title = n => `${AREAS[LEVELS[n].area].name} ${LEVELS[n].n}`;
const jamText = () => { $('en').textContent = `Slide the cars so the yellow danfo can drive out on the right. Moves: ${steps}. Fewest possible: ${LEVELS[lvl].best}.`; };
const unsolved = from => { for (let k = 0; k < LEVELS.length; k++) { const n = (from + k) % LEVELS.length; if (!save.stars[LEVELS[n].code]) return n; } return from % LEVELS.length; };
// The puzzle map: five areas, with one to three stars on every puzzle she has solved.
let area = 0;
function chooseLevel(now) {
  area = LEVELS[now].area; $('levels').hidden = false;
  return new Promise(done => {
    const end = n => { $('levels').hidden = true; done(n); }, won = l => save.stars[l.code] || 0;
    const draw = () => {
      $('areas').replaceChildren(...AREAS.map((a, k) => { const b = document.createElement('button'), s = document.createElement('small'), mine = LEVELS.filter(l => l.area === k); b.textContent = a.name; s.textContent = `${mine.filter(won).length} of ${mine.length}`; b.append(s); b.setAttribute('aria-pressed', k === area); b.onclick = () => { area = k; sfx.tap(); draw(); }; return b; }));
      $('grid').replaceChildren(...LEVELS.flatMap((l, n) => { if (l.area !== area) return []; const b = document.createElement('button'), i = document.createElement('i'); b.textContent = l.n; b.className = n === now ? 'now' : ''; i.className = `s${won(l)}`; i.textContent = '★'.repeat(won(l) || 1); b.append(i); b.setAttribute('aria-label', `Puzzle ${l.n}, ${l.best} moves, ${won(l)} stars`); b.onclick = () => { sfx.tap(); end(n); }; return [b]; }));
      $('areaNote').textContent = ['Gentle ones to start with.', 'A little more thinking.', 'Now it is getting busy.', 'Real city traffic.', 'Only for go-slow champions!'][area];
    };
    $('levelsClose').onclick = () => end(-1); $('surprise').onclick = () => { const l = LEVELS.map((x, n) => n).filter(n => LEVELS[n].area === area); end(l[Math.random() * l.length | 0]); }; draw();
  });
}
async function jam(p) {
  if (await panel(p.name, say('bisi', 'thanks', ['bisi-g-help']), ["Yes, let's go!", 'Not now'])) { frame = null; mode = 'walk'; return; }
  let any = false; lvl = unsolved(0);
  for (;;) {
    const first = !any;
    await fade(() => { W.street.visible = false; lot.visible = true; setLevel(lvl); panel(title(lvl), first ? say('bisi', 'letsgo', ['bisi-g-slide']) : { ...say('bisi', 'letsgo'), quick: 1 }, TOOLS); frame = { at: lot.position.clone().add(V(0.35, 0, 0)), hw: 4.05, hh: 3.1, dir: V(0, 1, 0.5).normalize() }; mode = 'jam'; });
    const again = () => { panel(title(lvl), { ...SAY.letsgo, en: ' ', quiet: 1 }, TOOLS).then(act); jamText(); };
    const act = async b => {
      if (b === 0) { const s = Jam.solve(state)?.[0]; if (s) { cars[s.i].nudge = 1.6; cars[s.i].way = Math.sign(s.to - Jam.pos(state[s.i])); } }
      if (b === 1 && past.length) { state = past.pop(); steps--; }
      if (b === 2) { state = LEVELS[lvl].pieces; past = []; steps = 0; }
      if (b === 3) { const n = await chooseLevel(lvl); if (n >= 0) { lvl = n; return jamWon?.('again'); } }
      if (b === 4) jamWon?.(false); else again();
    };
    const won = new Promise(res => { jamWon = res; }); again(); const how = await won; jamWon = null; drag = null;
    if (!how) break; if (how === 'again') continue;
    any = true; shut(); sfx.horn(); cars[0].out = 0.001; await wait(1.5); sfx.good();
    const l = LEVELS[lvl], got = steps <= l.best ? 3 : steps <= l.best * 1.6 ? 2 : 1, isNew = !save.stars[l.code]; save.stars[l.code] = Math.max(got, save.stars[l.code] || 0); keep(); if (isNew) bead(1, null);
    const b = await panel(p.name, { ...say('bisi', 'welldone'), en: `${SAY.welldone.en} ${steps} ${steps === 1 ? 'move' : 'moves'}: ${got} ${got === 1 ? 'star' : 'stars'}.${got < 3 ? ` It can be done in ${l.best}.` : ''}${isNew ? ' You earned a bead.' : ''}` }, ['Next puzzle', 'All puzzles', save.done[2] ? 'Back to the street' : 'Switch on the lights']);
    if (b === 2) break; const n = b === 1 ? await chooseLevel(lvl) : -1; lvl = n >= 0 ? n : unsolved(lvl + 1);
  }
  await fade(() => { shut(); lot.visible = false; W.street.visible = true; frame = null; mode = 'walk'; follow(); });
  if (any) await finish(p);
}
function drawJam(dt) {
  cars.forEach((c, i) => {
    const p = state[i], q = tv.copy(c.g.position); place(c.g, p); const to = c.g.position.clone(); c.g.position.copy(q).lerp(to, Math.min(1, dt * 16));
    if (drag?.i === i) { place(c.g, p); c.g.position[p.dir === 'h' ? 'x' : 'z'] += drag.at - Jam.pos(p); }
    if (c.nudge > 0) { c.nudge -= dt; c.g.position[p.dir === 'h' ? 'x' : 'z'] += Math.abs(Math.sin(c.nudge * 6)) * 0.16 * c.way; c.g.position.y = Math.abs(Math.sin(c.nudge * 6)) * 0.12; } else c.g.position.y = 0;
    if (c.out) { c.out += dt; c.g.position.x = 2 + c.out * c.out * 5; c.g.position.z = -0.5; }
  });
}

/* ---------- beads and little jobs ---------- */
function bead(n = 1, at = () => me.position.clone().add(V(0, 2, 0))) { save.beads += n; keep(); acct?.offer(); sfx.bead(); if (at) label({ yo: `+${n}`, en: n === 1 ? 'bead' : 'beads' }, at, 1.8); }
let job = null;
const showJob = () => { if (inside.seek) return; $('job').hidden = !job || here !== street; if (job) { both($('jobText'), job); } };
const endJob = () => { W.oranges.forEach(o => { o.visible = false; }); job = null; showJob(); };
$('jobStop').onclick = () => { sfx.tap(); endJob(); };
const JOBS = {
  oranges() {
    job = { yo: 'ọsàn 0 / 5', en: 'Find five oranges', n: 0, who: 'mama', bye: 'thanks' };
    [[-3, 6.6], [3.6, 11.8], [-9.5, 6.8], [-1.2, 10.6], [-6.2, 9.4], [0.8, 8.4], [-12.5, 9.8], [12.8, 11.6]].sort(() => Math.random() - 0.5).slice(0, 5).forEach(([x, z], i) => { const o = W.oranges[i]; o.position.set(x, 0, z); o.visible = true; });
  },
  goat() { job = { ...SAY.wheregoat, find: 'ewure', who: 'baba', bye: 'welldone' }; const far = me.position.x > 0 ? -13 : 14; W.goat.position.set(far, 0, 10.5); W.goat.userData.to.set(far, 0, 10); W.goat.userData.rest = 9; W.goat.userData.home = far; },
  red() { job = { ...SAY.redcar, look: 'car#d8322c', who: 'kemi', bye: 'welldone' }; },
  white() { job = { ...SAY.whitecar, look: 'car#ffffff', who: 'kemi', bye: 'welldone' }; },
  ayo() { goal = PEOPLE[1].stand.clone(); visit = PEOPLE[1]; },
  traffic() { goal = PEOPLE[2].stand.clone(); visit = PEOPLE[2]; },
};
async function jobDone() { const { who, bye } = job; endJob(); mode = 'busy'; down = false; goal = null; bead(2); const c = CONTACTS.find(x => x.id === who); await panel(c.name, say(who, bye), [SAY.bye], faces[who]); shut(); mode = 'walk'; }
function jobs(t) {
  if (!job || job.n === undefined || mode !== 'walk' || here !== street) return;
  for (const o of W.oranges) if (o.visible) { o.position.y = 0.1 + Math.abs(Math.sin(t * 3 + o.position.x)) * 0.16; o.rotation.y = t; if (Math.hypot(o.position.x - me.position.x, o.position.z - me.position.z) < 0.95) { o.visible = false; job.n++; job.yo = `ọsàn ${job.n} / 5`; showJob(); sfx.seed(job.n); label({ yo: NUMBERS[job.n - 1], en: `${job.n}` }, o.position.clone().setY(1.3), 1.4); speak({ yo: NUMBERS[job.n - 1], clips: [[`baba-${job.n}`, NUMBERS[job.n - 1]]] }); if (job.n === 5) { const j = job; job.n = undefined; wait(1.3).then(() => job === j && mode === 'walk' && jobDone()); } } }
}

/* ---------- the pretend phone ---------- */
const faces = portraits({ mama: W.mama, baba: W.baba, bisi: W.bisi, girl: person(looks('girl')), boy: person(looks('boy')) }); let nextCall = 22, ringing = null, ringLeft = 0, ringGap = 0, lastCaller = -1;
function ring(c) { ringing = c; ringLeft = 14; ringGap = 0; $('ringFace').src = faces[c.id]; $('ringName').textContent = c.name; $('ring').hidden = false; }
const stopRing = () => { ringing = null; $('ring').hidden = true; nextCall = 75 + Math.random() * 45; };
function phone(dt) {
  if (ringing) { if (mode !== 'walk' || (ringLeft -= dt) <= 0) return stopRing(); if ((ringGap -= dt) <= 0) { ringGap = 2.4; sfx.ring(); } return; }
  if (mode !== 'walk' || here !== street || job || visit || guide.on || !set.calls || anyOpen()) return;
  if ((nextCall -= dt) <= 0) { lastCaller = (lastCaller + 1) % CONTACTS.length; ring(CONTACTS[lastCaller]); }
}
async function call(c) {
  stopRing(); endJob(); $('phone').hidden = true; mode = 'busy'; goal = visit = null; down = false; let next = null;
  const reply = k => (k === 'myname' ? { yo: `${SAY.myname.yo} ${save.name}`, en: `${SAY.myname.en} ${save.name}` } : SAY[k]);
  const ask = async (key, replies, guide = []) => {
    const line = say(c.id, key, guide); if (!replies.length) { panel(c.name, line, [], faces[c.id]); await heard(1.2); return 0; }
    const i = await panel(c.name, line, replies.map(reply), faces[c.id]); $('btns').replaceChildren(); // she hears the answer she chose
    spoken = speak({ ...say('street', replies[i]), quick: 1 }); await heard(0.5); return i;
  };
  const turn = save.calls[c.id] || 0; save.calls[c.id] = turn + 1; keep();
  try { await TALKS[c.id]({ ask, turn, bead, job: k => { next = k; } }); } finally { shut(); mode = 'walk'; if (next) { JOBS[next](); showJob(); } }
}
$('pickUp').onclick = () => ringing && mode === 'walk' && call(ringing); $('later').onclick = () => { sfx.tap(); stopRing(); };
$('phoneBtn').onclick = () => { if (mode !== 'walk') return; if (ringing) return call(ringing); $('phone').hidden = false; sfx.tap(); $('contacts').replaceChildren(...CONTACTS.map(c => { const li = document.createElement('li'), b = document.createElement('button'), i = document.createElement('img'), n = document.createElement('span'), s = document.createElement('small'); i.src = faces[c.id]; i.alt = ''; n.textContent = c.name; s.textContent = c.note; n.append(s); b.append(i, n); b.onclick = () => call(c); li.append(b); return li; })); };
$('phoneClose').onclick = () => { $('phone').hidden = true; };

/* ---------- walking by itself: through doors, to a seat ---------- */
let path = null; const stroll = (pts, speed = 2.9) => new Promise(r => { path = { pts: pts.slice(), speed, r }; });
function follows(dt) {
  const p = me.position, q = path.pts[0], dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), s = path.speed * dt;
  if (d <= s + 0.01) { p.x = q.x; p.z = q.z; path.pts.shift(); if (!path.pts.length) { const { r } = path; path = null; r(); } }
  else { p.x += dx / d * s; p.z += dz / d * s; const want = Math.atan2(dx, dz), a = Math.atan2(Math.sin(want - me.rotation.y), Math.cos(want - me.rotation.y)); me.rotation.y += a * Math.min(1, dt * 11); pace += (0.75 - pace) * Math.min(1, dt * 10); }
  if (here === street) p.y = p.z < -3.5 ? 0.1 : 0;
}
const inside = places({
  $, W, scene, wait, panel, shut, heard, label, tag, bead, save, keep, learn, thing, fade, view, mixUp, stroll, street, hud, follow: () => follow(),
  paper, dress: makeMe, art, keepArt, foodWord, loadCloth, clothOf: () => dress[OWN], async wearCloth() { await loadCloth(); save.fit = OWN; keep(); makeMe(); }, uniform(on) { if (on !== atSchool) { atSchool = on; makeMe(); } }, get me() { return me; }, get mode() { return mode; }, set mode(v) { mode = v; if (v !== 'walk') { goal = visit = null; legs = []; down = false; } }, get here() { return here; }, set here(v) { here = v; },
  set goal(v) { headTo(v); }, set visit(v) { visit = v; }, set frame(v) { frame = v; }, get tapping() { return tapping; }, set tapping(v) { tapping = v; }, set shake(v) { shake = still ? 0 : v; },
});
for (const id in W.doors) W.doors[id].g.userData.door = id;
const guide = tour({ $, save, keep, wait, panel, shut, tag, speak, face: faces.kemi, hud: () => hud(), places: spots, spot: V, get me() { return me; }, get mode() { return mode; }, get onStreet() { return here === street; } });

/* ---------- touch, mouse and keys ---------- */
const ray = new T.Raycaster(), nd = new T.Vector2(), ground = new T.Plane(V(0, 1, 0), 0), hit = V(0, 0, 0), keys = {};
let goal = null, visit = null, down = false, stuck = 0;
const aim = e => { nd.set(e.clientX / size.w * 2 - 1, 1 - e.clientY / size.h * 2); ray.setFromCamera(nd, cam); };
const root = (o, key) => { while (o && o.userData[key] === undefined) o = o.parent; return o; };
let legs = []; const headTo = v => { legs = v && here !== street ? route(here, me.position, v).map(p => V(p.x, 0, p.z)) : []; goal = legs.shift() || v; }; // indoors she goes round the seats
function walkTo() { if (ray.ray.intersectPlane(ground, hit) && hit.distanceTo(cam.position) < 60) headTo(hit.clone()); }
const cv = $('view');
cv.addEventListener('pointerdown', e => {
  aim(e); try { cv.setPointerCapture(e.pointerId); } catch { /* fine */ }
  if (mode === 'walk') {
    down = true; visit = null;
    if (here !== street) { for (const s of inside.spots()) if (s.hit && ray.intersectObjects(s.hit, true)[0]) { headTo(s.stand.clone()); visit = s; down = false; sfx.tap(); return; } if (inside.tap(ray)) { down = false; return; } return walkTo(); }
    for (const p of PEOPLE) if (ray.intersectObject(p.who, true)[0] || (p.i === 0 && ray.intersectObject(W.stall, true)[0]) || (p.i === 1 && ray.intersectObject(W.ayo, true)[0])) { goal = p.stand.clone(); visit = guide.on ? null : p; down = false; sfx.tap(); return; } // while Kẹ́mi shows her around, she only walks there
    const h = ray.intersectObjects([...W.words, ...inside.doorSpots.map(d => W.doors[d.id].g)], true)[0], way = h && root(h.object, 'door'), o = h && !way && root(h.object, 'word');
    if (way) { const s = inside.doorSpots.find(d => d.id === way.userData.door); goal = s.stand.clone(); visit = guide.on ? null : s; down = false; sfx.tap(); return; }
    if (o) { const id = o.userData.word, w = learn(id, thing(id)); guide.heard(id); if (id === 'oko') { sfx.horn(); o.userData.hop = 0.8; } if (job && ((job.find && job.find === id) || (job.look && job.look === o.userData.look))) { down = false; speak(w); return void jobDone(); } down = false; const at = o.userData.touch ? h.point.clone() : () => V(o.position.x, o.userData.lift, id === 'ile' ? -7 : o.position.z); if (sayTag) sayTag.gone(); sayTag = label(w, at, 2.4); speak(w); return; }
    walkTo();
  } else if (tapping) {
    let best = null, d = 0.085; const mid = new T.Box3();
    for (const o of tapping.list) { if (ray.intersectObject(o, true)[0]) { best = o; break; } mid.setFromObject(o).getCenter(tv).project(cam); const q = Math.hypot((tv.x - nd.x) * cam.aspect, tv.y - nd.y) / 2; if (q < d) { d = q; best = o; } }
    if (best) tapping.done(best);
  } else if (tapFood) {
    let best = null, d = 0.07; // near misses count: small fingers
    for (const k in W.foods) { if (ray.intersectObject(W.foods[k], true)[0]) { best = k; break; } tv.copy(foodAt(k)()).add(V(0, -0.35, 0)).project(cam); const q = Math.hypot((tv.x - nd.x) * cam.aspect, tv.y - nd.y) / 2; if (q < d) { d = q; best = k; } }
    if (best && !fly[best]) { const f = tapFood; tapFood = null; f(best); }
  } else if (tapPit) {
    let best = -1, d = 0.12; W.pits.forEach((v, i) => { tv.copy(world(v)).project(cam); const q = Math.hypot((tv.x - nd.x) * cam.aspect, tv.y - nd.y) / 2; if (q < d) { d = q; best = i; } });
    if (best >= 0) tapPit(best);
  } else if (mode === 'jam' && jamWon) {
    const h = ray.intersectObjects(cars.map(c => c.g), true)[0], o = h && root(h.object, 'car');
    if (o) { const i = o.userData.car; ray.ray.intersectPlane(ground, hit); const ax = state[i].dir === 'h' ? 'x' : 'z'; drag = { i, ax, start: hit[ax], base: Jam.pos(state[i]), at: Jam.pos(state[i]), lim: Jam.range(state, i) }; }
  }
});
let sayTag = null;
cv.addEventListener('pointermove', e => {
  if (mode === 'walk' && down) { aim(e); walkTo(); }
  if (drag) { aim(e); ray.ray.intersectPlane(ground, hit); drag.at = Math.max(drag.lim[0], Math.min(drag.lim[1], drag.base + hit[drag.ax] - drag.start)); }
});
const up = () => { down = false; if (drag) { const { i, at, base } = drag, v = Math.round(at); drag = null; if (v !== base) move(i, v); } };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
addEventListener('keydown', e => {
  if (['INPUT', 'TEXTAREA'].includes(e.target.tagName) || anyOpen()) return;
  keys[e.key.toLowerCase()] = true;
  if (e.key.startsWith('Arrow')) e.preventDefault();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.tagName !== 'BUTTON') { if (pick && !tapFood && mode === 'busy' && !game && $('btns').children.length === 1) pick(0); else if (mode === 'walk' && near) arrive(near); }
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
$('talkBtn').onclick = () => { if (near && mode === 'walk') arrive(near); };

/* ---------- walking ---------- */
let near = null, pace = 0; const vel = V(0, 0, 0);
function walk(dt, t) {
  const p = me.position, dir = V((keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0), 0, (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0));
  if (dir.lengthSq()) { goal = visit = null; legs = []; dir.normalize(); } else if (goal) { dir.set(goal.x - p.x, 0, goal.z - p.z); const d = dir.length(); if (legs.length && d < 0.3) { const q = legs.shift(); goal = V(q.x, 0, q.z); dir.normalize(); } else if (d < 0.18 || (visit && !legs.length && d < 0.6)) { goal = null; dir.set(0, 0, 0); if (visit) { const v = visit; visit = null; return void arrive(v); } } else dir.normalize(); }
  vel.lerp(dir.multiplyScalar(4.4), Math.min(1, dt * 10)); const bx = p.x, bz = p.z;
  p.x += vel.x * dt; p.z += vel.z * dt;
  const push = (x, z, r) => { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz) || 0.01; if (d < r) { p.x = x + dx / d * r + dz / d * 0.012; p.z = z + dz / d * r - dx / d * 0.012; } };
  for (const s of here.solids) push(s.x, s.z, s.r + 0.3);
  for (const c of here.cars || []) { const hx = c.length / 2 + 0.35, dx = p.x - c.position.x, dz = p.z - c.position.z; if (Math.abs(dx) < hx && Math.abs(dz) < 1.2) { if (hx - Math.abs(dx) < 1.2 - Math.abs(dz)) p.x = c.position.x + Math.sign(dx) * hx; else { p.z = c.position.z + Math.sign(dz || 1) * 1.2; if (goal) p.x += Math.sign((goal.x - p.x) || dx || 1) * dt * 2.4; } } }
  p.x = Math.max(here.min[0], Math.min(here.max[0], p.x)); p.z = Math.max(here.min[1], Math.min(here.max[1], p.z)); p.y = here === street && Math.abs(p.z) > 3.5 && p.z < 5.5 ? 0.1 : 0;
  const v = Math.hypot(p.x - bx, p.z - bz) / Math.max(dt, 0.001); pace += (Math.min(1, v / 4) - pace) * Math.min(1, dt * 12);
  if (goal && v < 0.7) { if ((stuck += dt) > 1.2) { if (visit && p.distanceTo(visit.stand) < 3.5) { const q = visit; visit = null; goal = null; stuck = 0; return void arrive(q); } goal = null; stuck = 0; } } else stuck = 0;
  if (vel.lengthSq() > 0.2) { const want = Math.atan2(vel.x, vel.z); let d = want - me.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); me.rotation.y += d * Math.min(1, dt * 12); }
  near = null; let far = 9; for (const q of here === street ? [...PEOPLE, ...inside.doorSpots] : inside.spots()) { const d = p.distanceTo(q.stand); if (d < (q.r || 1.9) && d < far) { near = q; far = d; } }
  if (guide.on) near = null; $('near').hidden = !near || !!visit; if (near) $('talkBtn').textContent = near.label || `Talk to ${near.name}`;
  if (here === street && !guide.on && p.z < -7.55 && dir.z < 0) { const d = inside.doorSpots.find(q => Math.abs(q.at.x - p.x) < 0.8); if (d) return void arrive(d); } // walking straight into a door
}
function follow() {
  const p = me.position, wide = cam.aspect > 1.3; if (here !== street) { view.wantPos.set(p.x * 0.72, 4.5, Math.min(p.z + (wide ? 6.8 : 7.8), 11.6 + Math.max(0, p.z - 6))); view.wantLook.set(p.x * 0.86, 1.45, p.z - 2.4); return; }
  view.wantPos.set(p.x * 0.97, 5, p.z + (wide ? 10.5 : 12)); view.wantLook.set(p.x, 2.1, p.z - 2.5); }

/* ---------- every frame ---------- */
let t = 0, slow = 0, seen = 0, foot = 0;
function step(dt) {
  t += dt; for (let i = later.length; i--;) if ((later[i].s -= dt) <= 0) later.splice(i, 1)[0].r();
  if (mode === 'walk') { walk(dt, t); if (mode === 'walk') follow(); } else { $('near').hidden = true; vel.set(0, 0, 0); if (path) follows(dt); else pace *= 1 - Math.min(1, dt * 10); }
  if (pace > 0.35) { const k = Math.floor(t * 10 / Math.PI); if (k !== foot) { foot = k; sfx.step(k % 2); } } inside.step(dt, t);
  jobs(t); phone(dt); acct?.tick(dt); guide.tick(dt);
  if (mode === 'title') { const a = still ? 0 : Math.sin(t * 0.11) * 5; view.wantPos.set(a - 3 * (cam.aspect > 1.1), 3.4, 14.6); view.wantLook.set(a * 0.7 - 3.2 * (cam.aspect > 1.1), cam.aspect > 1.1 ? 2.8 : 1.3, 0); }
  applyFrame(); me.pose(t, pace, partying || (mode === 'title' ? 0.9 : 0));
  PEOPLE.forEach(p => { p.mark.off = mode !== 'walk' || here !== street || !!save.done[p.i] || p === near; });
  const k = 1 - Math.exp(-dt * (mode === 'walk' ? 5 : 3)); view.pos.lerp(view.wantPos, k); view.look.lerp(view.wantLook, k); const cover = mode === 'title' ? (cam.aspect > 1.1 ? 0 : $('start').firstElementChild.offsetHeight) : panelH(); view.off += (cover / 2 - view.off) * k;
  cam.position.copy(view.pos); if (shake > 0) { shake -= dt; cam.position.y += Math.sin(t * 60) * shake * 0.18; } cam.lookAt(view.look); cam.setViewOffset(size.w, size.h, 0, view.off - (frame ? 34 : 0), size.w, size.h); cam.updateMatrixWorld();
  W.sky.position.copy(cam.position); W.indoors = lot.visible ? 0 : here.sky || 0; paper.step(dt, t);
  const L = W.leaves.material, hide = mode !== 'title' && (cam.position.z > 7 && Math.abs(me.position.x - 9.6) < 4.5 && me.position.z < 8); L.opacity += ((hide ? 0.22 : 1) - L.opacity) * k; L.depthWrite = L.opacity > 0.9;
  W.update(dt, t, lot.visible ? lot.position : mode === 'show' ? view.look : here !== street ? ROOM_SUN : me.position, me.position, still, lot.visible || here !== street); foods(dt, t); drawSeeds(dt);
  W.pitGlow.forEach((g, i) => { g.material.opacity += ((g.on ? 0.65 + Math.sin(t * 5 + i) * 0.3 : 0) - g.material.opacity) * 0.2; });
  if (lot.visible && state) drawJam(dt); drawTags(dt);
}
let was = performance.now();
renderer.setAnimationLoop(now => {
  const raw = (now - was) / 1000; was = now; step(Math.min(0.05, raw)); renderer.render(scene, cam);
  // Slower device? Draw fewer pixels, then drop shadows, so it stays smooth.
  if (raw < 0.5) { slow += raw; if (++seen === 90) { const avg = slow / 90; if (avg > 0.03) { if (ratio > 1) { ratio = 1; renderer.setPixelRatio(1); resize(); } else if (renderer.shadowMap.enabled) { W.sun.castShadow = false; renderer.shadowMap.enabled = false; } } slow = seen = 0; } }
});

/* ---------- menus ---------- */
// Dress buttons appear on the first screen and in the settings. Some dresses need beads.
function dresses(box, some) {
  box.innerHTML = FITS.slice(0, some).map(() => '<button type="button" role="radio"><span></span></button>').join('');
  const list = [...box.children], mark = () => list.forEach((b, i) => { const locked = !b.own && save.beads < PRICE[i]; b.setAttribute('aria-checked', (b.own ? OWN : i) === save.fit); b.disabled = locked; b.firstChild.textContent = locked ? `${PRICE[i]} beads` : ''; b.setAttribute('aria-label', b.own ? 'The cloth I designed' : `Clothes ${i + 1}${locked ? `, needs ${PRICE[i]} beads` : ''}`); });
  if (art.cloth) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.innerHTML = '<span></span>'; b.own = 1; box.append(b); list.push(b); mark(); }
  list.forEach((b, i) => { const src = b.own ? art.cloth : (dress[i] ||= ankara(...FITS[i])).map.image.toDataURL(); b.style.backgroundImage = `url(${src})`; b.onclick = async () => { if (b.own && !dress[OWN]) await loadCloth(); save.fit = b.own ? OWN : i; keep(); mark(); makeMe(); }; }); mark();
}
// Girl or boy: also on the first screen and in the settings.
function people(box) {
  box.replaceChildren(...['girl', 'boy'].map(who => { const b = document.createElement('button'), i = document.createElement('img'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', save.who === who); i.src = faces[who]; i.alt = ''; b.append(i, who === 'girl' ? 'Girl' : 'Boy'); b.onclick = () => { save.who = who; keep(); sfx.tap(); makeMe(); people(box); }; return b; }));
}
// The presents from Father Christmas: she can wear one on her head and one on her body.
function gifts() {
  const got = GIFTS.filter(x => save.snow?.got?.includes(x.id)); $('giftPart').hidden = !got.length; const wear = (save.wear ||= {});
  $('gifts').replaceChildren(...got.map(x => { const b = document.createElement('button'), part = PART[x.id]; b.textContent = x.name; b.setAttribute('aria-pressed', wear[part] === x.id); b.onclick = () => { if (wear[part] === x.id) delete wear[part]; else wear[part] = x.id; keep(); sfx.tap(); makeMe(); gifts(); }; return b; }));
}
function apply() { // puts every setting into effect
  document.body.classList.toggle('english', set.hear === 'en'); tuneAudio(set); setSound(save.sound); W.force = { day: 0, sunset: 2, night: 3 }[set.sky] ?? null; if (!set.calls && ringing) stopRing();
  for (const g of ['hear', 'accent', 'sky']) for (const b of $(g + 'Pick').children) b.setAttribute('aria-checked', b.dataset.v === set[g]);
  for (const k of ['voice', 'music', 'fx']) $(k + 'Vol').value = set[k] * 100; $('accentPart').hidden = set.hear === 'yo' || $('accentPick').children.length < 2; $('soundOn').checked = save.sound; $('callsOn').checked = set.calls; $('beadCount').textContent = `${save.beads} ${save.beads === 1 ? 'bead' : 'beads'}. Help people to earn more.`; showJob(); keep();
}
for (const g of ['hear', 'sky']) for (const b of $(g + 'Pick').children) b.onclick = () => { set[g] = b.dataset.v; apply(); if (g === 'hear') speak(say('mama', 'welcome')); };
// She can choose where in the world the English comes from. Each button lets her hear it straight away.
const PLACES = { ng: 'Nigeria', gh: 'Ghana', ke: 'Kenya', za: 'South Africa', gb: 'Britain', us: 'America' };
accents().then(list => {
  if (!list.includes(set.accent) && list.length) set.accent = list[0];
  $('accentPick').replaceChildren(...list.map(a => { const b = document.createElement('button'); b.setAttribute('role', 'radio'); b.dataset.v = a; b.textContent = PLACES[a] || a; b.onclick = () => { set.accent = a; apply(); speak({ ...say('mama', 'welcome', ['mama-g-help']), only: 'en' }); }; return b; })); apply();
});
voiceCredit().then(c => { $('credit').textContent = c; });
for (const k of ['voice', 'music', 'fx']) { $(k + 'Vol').oninput = e => { set[k] = e.target.value / 100; apply(); }; $(k + 'Vol').onchange = () => { if (k === 'voice') speak({ ...say('mama', 'welldone'), quick: 1 }); if (k === 'fx') sfx.good(); }; }
$('soundOn').onchange = e => { save.sound = e.target.checked; apply(); }; $('callsOn').onchange = e => { set.calls = e.target.checked; apply(); };
const showSettings = () => { $('name2').value = save.name; dresses($('fits2')); people($('who2')); gifts(); apply(); };
const tell = feedback({ $, sfx }); $('tellBtn').onclick = $('tellBtn2').onclick = () => tell.open(); popups();
$('setBtn').onclick = () => { $('settings').hidden = false; showSettings(); sfx.tap(); };
$('setClose').onclick = () => { save.name = $('name2').value.trim() || save.name; keep(); hush(); $('settings').hidden = true; };
// The first screen greets her by name and tells her about a place she has not seen yet.
function hello() {
  dresses($('fits'), 4); people($('who1')); if (document.activeElement !== $('name') || !$('name').value) $('name').value = save.name; $('go').textContent = save.name ? 'Carry on' : 'Go to the street'; if (!save.name || !save.words.length) return;
  const some = (n, x) => `${n} ${x}${n === 1 ? '' : 's'}`, next = [['studio', 'Have you painted in the art room yet?'], ['snow', 'Father Christmas is waiting in the snow village!'], ['church', 'Come and hear a Bible story in church!'], ['school', 'Your friends at school want to meet you!']].find(([id]) => !save.been?.[id]); $('intro').textContent = `Welcome back, ${save.name}! You know ${some(save.words.length, 'word')} and you have ${some(save.beads, 'bead')}. ${next ? next[1] : 'What shall we do today?'}`;
}
hello(); apply(); $('go').disabled = false;
// Called when a saved game has come in from an account.
function refresh() { W.lit = save.done.slice(); W.flow = !!save.done[2]; hello(); if ($('settings').hidden) apply(); else showSettings(); if (mode !== 'title') hud(); loadCloth().then(makeMe); }
acct = accounts({ $, save, art, sfx, refresh, mode: () => (guide.on ? 'tour' : mode), store: { getItem: k => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v), removeItem: k => localStorage.removeItem(k) }, jot: write, keepBoth() { kept = rest(); write(); lastCloth = art.cloth; keepArt(); } });
$('form').onsubmit = e => { e.preventDefault(); save.name = $('name').value.trim() || 'Friend'; keep(); startAudio(); apply(); sfx.good(); $('start').hidden = true; $('hud').hidden = false; $('name').blur(); hud(); mode = 'walk'; if (W.festive) tidings(); if (!save.tour && !save.words.length && !save.beads) guide.offer(); };
// At Christmas the game opens with a greeting and falling paper.
async function tidings() {
  setFestive(true); await wait(0.5); $('bYo').textContent = SAY.xmas.yo; $('bEn').textContent = `Merry Christmas, ${save.name}!`; $('banner').hidden = false; speak(say('street', 'xmas')); const p = me.position; paper.burst(V(p.x, 4.5, p.z + 1), 240, 13); sfx.lights();
  for (let i = 0; i < 3; i++) { W.burst(p.x - 7 + i * 7, 12 + i % 2 * 2, -14); await wait(0.7); } await wait(2.2); $('banner').hidden = true;
}
$('wordsBtn').onclick = () => {
  const list = all(), n = save.words.length; $('bookNote').textContent = n ? `You have found ${n} of ${Object.keys(list).length}. Tap a word to hear it.` : 'No words yet. Tap a house, a tree, a car or the goat to find your first one.';
  const known = inside.verses(); $('verseHead').hidden = !known.length; $('verseList').replaceChildren(...known.map(v => { const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('small'); b.textContent = v.text; s.textContent = v.ref; b.append(s); b.onclick = () => speak(v.say); li.append(b); return li; }));
  $('bookList').replaceChildren(...save.words.filter(k => list[k]).map(k => { const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('small'); b.lang = 'yo'; b.textContent = list[k].yo; s.lang = 'en'; s.textContent = list[k].en; b.append(s); b.onclick = () => speak(list[k]); li.append(b); return li; })); $('book').hidden = false; $('bookClose').focus();
};
$('bookClose').onclick = () => { $('book').hidden = true; };
$('again').onclick = () => { if (mode !== 'walk' || here !== street) return; save.done = [0, 0, 0]; keep(); W.lit = [0, 0, 0]; W.flow = false; hud(); $('settings').hidden = true; };
fetchVoices(set);
window.learnPlay = { step, save, W, PEOPLE, get mode() { return mode; }, get state() { return state; }, get game() { return game; }, get me() { return me; }, cam, renderer, scene, foodAt, world, lot, Jam, Ayo, get goal() { return goal; }, get job() { return job; }, LEVELS, set, ring: i => ring(CONTACTS[i]), inside, get here() { return here; }, get tapping() { return tapping; }, view, get lvl() { return lvl; }, acct, guide }; // for testing
