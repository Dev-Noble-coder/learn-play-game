// Going into the church and the school: the doors, the seats, the Bible stories, and the friends at school.
import * as T from '../lib/three.module.js';
import { mesh, box, ball, tube } from './models.js';
import { churchRoom, schoolRoom } from './rooms.js';
import { SCENES, page } from './scenes.js';
import { CHURCH, STORIES } from './stories.js';
import { SCHOOL, FRIENDS } from './friends.js';
import { SHAPES, COLORS, pattern, oddOne, sharing, same, picture, nameOf } from './school-rules.js';
import { NUMBERS } from './words.js';
import { SNOW } from './christmas.js';
import { snowRoom, snowPlay } from './snow.js';
import { STUDIO } from './studio-words.js';
import { studioRoom, studioPlay } from './studio.js';
import { painter as paintTable } from './paint.js';
import { portraits } from './phone.js';
import { route } from './path.js';
import { sfx, speak, hush, fetchRoom, setTune } from './audio.js';

export const ICON = {
  church: 'M12 2v5M10 4h4M5 21V11l7-4 7 4v10ZM10 21v-5a2 2 0 0 1 4 0v5', school: 'M2 9l10-5 10 5-10 5ZM6 11.500V17c3.500 2.500 8.500 2.500 12 0v-5.500M22 9v6', out: 'M13 4H5v16h8M10 12h11M17 8l4 4-4 4', seat: 'M6 4v9h11M6 13v7M17 13v7M6 17h11', music: 'M9 18V6l10-2v11M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0ZM19 15a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0Z',
  friend: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c.500-4.500 3.500-7 8-7s7.500 2.500 8 7', board: 'M3 4h18v12H3ZM8 21l2-5M16 21l-2-5M7 8h6M7 11h9', stop: 'M6 6l12 12M18 6 6 18',
  snow: 'M12 2v20M3.500 7l17 10M20.500 7l-17 10M12 6l-2.500-2M12 6l2.500-2M12 18l-2.500 2M12 18l2.500 2', gift: 'M3 8h18v4H3ZM5 12v9h14v-9M12 8v13M12 8C8 8 7 3 10 3s2 5 2 5 0-5 3-5 1 5-3 5Z', man: 'M12 10a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM12 21a5.500 5.500 0 1 0 0-11 5.500 5.500 0 0 0 0 11ZM12 13v.01M12 16.500v.01', ball: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8 10c1-1.500 2-2 3.500-2', bell: 'M5 17h14l-1.500-3V10a5.500 5.500 0 0 0-11 0v4ZM10 20a2 2 0 0 0 4 0M12 4.500V3',
  studio: 'M12 3a9 9 0 1 0 0 18c2 0 2-1.500 1.300-2.700-.8-1.500.2-3.300 2-3.300H18a3 3 0 0 0 3-3c0-5-4-9-9-9ZM7.500 11v.01M10 7.500v.01M14.500 7.500v.01', brush: 'M4 20c3 0 5-1 5-4a2.500 2.500 0 0 0-5-1c0 2-1 3-2 4ZM9 14 19 3l2 2L11 16', cloth: 'M8 3 3 7l3 4 2-1v11h8V10l2 1 3-4-5-4c-1 3-7 3-8 0Z', eye: 'M2 12c5-8 15-8 20 0-5 8-15 8-20 0ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z', order: 'M3 5h7v6H3ZM14 13h7v6h-7ZM14 8h4v2M10 16H6v-2', path: 'M5 20v-6h7V8h7M15 4l4 4-4 4',
};
const TEXT = { ...CHURCH, ...SCHOOL, ...SNOW, ...STUDIO }, NAMES = { dayo: 'Uncle Dayo', grace: 'Aunty Grace', bello: 'Mrs Bello', noel: 'Father Christmas', ...Object.fromEntries(FRIENDS.map(f => [f.id, f.name])) };
// The word she learns at each door, its name on the button, and what is said when she comes in.
const PLACE = { church: ['soosi', 'Church', 'Go into the church', 'grace-hello'], school: ['ileiwe', 'School', 'Go into the school', 'bello-hello'], snow: ['yinyin', 'Snow', 'Go into the snow village', 'noel-hello'], studio: ['aworan', 'Art', 'Go into the art room', 'dayo-hello'] };
const never = new Promise(() => {}), V = (x, y, z) => new T.Vector3(x, y, z), any = a => a[Math.random() * a.length | 0];
// "Jesus Loves Me" (William Bradbury, 1862), one note for every tap on the keys.
const TUNE = [7, 4, 4, 2, 4, 7, 7, 9, 9, 12, 9, 9, 7, 7, 7, 4, 4, 2, 4, 7, 7, 9, 9, 7, 0, 4, 2, 0];

export function places(kit) {
  const { $, W, scene, wait, panel, shut, heard, label, tag, bead, save, keep, learn, thing, fade, view, mixUp, stroll } = kit;
  const built = {}, faces = {}, tweens = [], swings = new Map(); let room = null, token = 0, stopNow = null, stage = null, seek = null, clock = 0;
  const mind = (save.school = { level: 0, odd: 0, share: 0, ...save.school }), bond = id => ((save.friends ||= {})[id] ||= { talk: 0, love: 0 }); save.stories ||= {}; save.verses ||= [];

  /* ---------- small helpers ---------- */
  const tween = (secs, fn) => new Promise(r => { tweens.push({ t: 0, secs, fn, r }); }), swing = (d, k) => { const s = swings.get(d) || { k: 0 }; s.want = k; swings.set(d, s); };
  // A line in English, said by one of the people in these rooms.
  const line = (ids, more) => { ids = [ids].flat(); return { yo: '', en: ids.map(i => TEXT[i]).join(' '), clips: [], guide: ids, tell: 1, ...more }; };
  const tell = (ids, buttons = [], more) => { const who = [ids].flat()[0].split('-')[0]; return panel(NAMES[who], line(ids, more), buttons, faces[who]); };
  const quick = async (ids, least = 0.6) => { tell(ids); await heard(least); };
  const turn = (o, ry, secs = 0.35) => { const a = o.rotation.y, d = Math.atan2(Math.sin(ry - a), Math.cos(ry - a)); return tween(secs, u => { o.rotation.y = a + d * u; }); };
  const look = (o, p) => turn(o, Math.atan2(p.x - o.position.x, p.z - o.position.z));
  const above = (o, up = 0.35) => () => { const b = new T.Box3().setFromObject(o); return b.isEmpty() ? o.getWorldPosition(V(0, 0, 0)) : b.getCenter(V(0, 0, 0)).setY(b.max.y + up - 0.2); };
  const count = (n, at) => { label({ yo: NUMBERS[n - 1], en: `${n}` }, at, 1.2); speak({ yo: NUMBERS[n - 1], clips: [[`baba-${n}`, NUMBERS[n - 1]]], quick: 1 }); };
  const settle = () => { kit.tapping?.list.forEach(o => { if (o.rest !== undefined) { o.position.y = o.rest; delete o.rest; } }); kit.tapping = null; };
  const tapOne = (list, calm) => new Promise(r => { kit.tapping = { list, calm, done: o => { settle(); r(o); } }; }); // things to tap bob up and down, unless they are calm
  // Runs a story, a lesson or a game. The Stop button in the corner ends it at any moment: whatever was waiting then waits for ever.
  async function activity(fn, tidy) {
    const my = ++token, live = async p => { const v = await p; if (my !== token) await never; return v; }; const stopped = new Promise(r => { stopNow = r; }); kit.mode = 'busy'; kit.hud();
    try { return await Promise.race([fn(live), stopped]); } finally { token++; stopNow = null; settle(); kit.frame = null; hush(); shut(); $('stories').hidden = true; if (stage) { stage.end(); stage = null; } tidy?.(); kit.mode = 'walk'; kit.hud(); }
  }

  /* ---------- doors ---------- */
  async function enter(id) {
    const d = W.doors[id], [word, , , hello] = PLACE[id], w = thing(word), x = d.at.x, z = d.at.z; kit.mode = 'busy'; kit.goal = null; fetchRoom(id); (save.been ||= {})[id] = 1;
    view.wantPos.set(x, 2.9, z + 7.8); view.wantLook.set(x, 1.9, z); await stroll([V(x, 0, z + 1.9)]); await turn(kit.me, Math.PI, 0.2);
    sfx.door(); swing(d.doors, 1); learn(word, w); label(w, V(x, 2.35, z + 1.5), 2.6); speak(w); await wait(1.1);
    view.wantPos.set(x, 2.3, z + 4.4); view.wantLook.set(x, 1.5, z - 1.5); await stroll([V(x, 0, z - 1.5)], 2.3);
    await fade(() => { const R = (room = built[id] ||= setUp[id]()); W.street.visible = false; R.g.visible = true; kit.uniform(id === 'school'); kit.here = R; kit.me.position.set(0, 0, 9.4); kit.me.rotation.y = Math.PI; swing(d.doors, 0); R.doors.set(1); swings.set(R.doors, { k: 1, want: 1 }); setTune(id); kit.follow(); kit.hud(); });
    await stroll([room.inside], 2.6); room.host.wave = 1; const hi = tell(hello, ['OK']); await Promise.race([hi, heard(1.5)]); shut(); room.host.wave = 0; kit.mode = 'walk';
  }
  async function leave() {
    const id = room.id, d = W.doors[id]; kit.mode = 'busy'; kit.goal = null; await stroll([V(0, 0, 6.6)]); sfx.door();
    if (id === 'church') { room.grace.wave = 1; speak(line('grace-bye')); } await stroll([V(0, 0, 9)], 2.4);
    await fade(() => { built.school && FRIENDS.forEach(f => { const p = built.school.friends[f.id]; p.tagged?.gone(); p.tagged = null; }); room.g.visible = false; room = null; d.doors.set(1); W.street.visible = true; kit.uniform(false); kit.here = kit.street; kit.me.position.set(d.at.x, 0.1, d.at.z - 1.2); kit.me.rotation.y = 0; swings.set(d.doors, { k: 1, want: 1 }); setTune('street'); kit.follow(); kit.hud(); });
    await stroll([V(d.at.x, 0.1, d.at.z + 1.9)], 2.4); sfx.door(); swing(d.doors, 0); if (built.church) built.church.grace.wave = 0; kit.mode = 'walk';
  }
  const doorSpots = Object.keys(PLACE).filter(id => W.doors[id]).map(id => { const d = W.doors[id]; return { id, name: PLACE[id][1], label: PLACE[id][2], at: d.at, stand: V(d.at.x, 0, d.at.z + 1.5), r: 1.5, act: () => enter(id) }; });

  /* ---------- sitting down ---------- */
  let seat = null; const lane = s => (room.id === 'church' ? [V(0, 0, s.z - 0.72), V(s.x, 0, s.z - 0.72)] : [V(s.x - 1.65 < -5.4 ? -1.65 : s.x - 1.65, 0, s.z + 0.1), V(s.x - 0.5, 0, s.z + 0.1)]);
  async function sitOn(s) {
    kit.mode = 'busy'; kit.goal = null; const me = kit.me, p = me.position, way = lane(s); await stroll([...route(room, p, way[0]).map(q => V(q.x, 0, q.z)), ...way]); if (room.id === 'school') await stroll([V(s.x, 0, s.z)], 1.6);
    await turn(me, Math.PI, 0.3); const from = p.clone(); me.sit(); sfx.sit(); await tween(0.35, u => { p.lerpVectors(from, V(s.x, s.y, s.z), u); p.y += Math.sin(u * Math.PI) * 0.12; }); seat = s;
  }
  async function standUp() { if (!seat) return; const me = kit.me, way = lane(seat).reverse(); kit.mode = 'busy'; me.stand(); me.position.y = 0; seat = null; await stroll(way); kit.mode = 'walk'; }
  const freeSeat = p => room.seats.filter(s => !s.taken).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];

  /* ---------- the storybook on the church stage ---------- */
  function openBook(id) {
    const g = new T.Group(), G = new T.Group(), loops = [], people = []; let dead = false; const ok = p => p.then(v => (dead ? never : v));
    box(6.9, 0.1, 3.5, '#7b2430', 0, 0.05, 0.1, g, 0.04); for (const s of [-1, 1]) box(3.24, 0.08, 3.1, '#fffaf0', s * 1.64, 0.12, 0.1, g, 0.03); G.position.y = 0.17; g.add(G);
    const sheet = mesh(new T.PlaneGeometry(6.3, 2.9), new T.MeshLambertMaterial({ color: '#8fbf5a' }), 0, 0.172, 0.1, g), back = mesh(new T.PlaneGeometry(6.3, 3.45), new T.MeshLambertMaterial({ map: page('day'), emissive: '#ffffff', emissiveIntensity: 0.3 }), 0, 1.86, -1.36, g); sheet.rotation.x = -Math.PI / 2; sheet.castShadow = back.castShadow = false; box(6.6, 3.7, 0.08, '#7b2430', 0, 1.86, -1.42, g, 0.03);
    const k = {
      g: G, people, loop: f => loops.push(f), wait: s => ok(wait(s)), sfx: new Proxy(sfx, { get: (s, n) => (...a) => !dead && s[n]?.(...a) }),
      add: (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; o.visible = false; if (o.pose) people.push(o); G.add(o); return o; },
      tween: (secs, fn) => ok(tween(secs, (...a) => !dead && fn(...a))),
      pop: async (o, delay = 0) => { if (delay) await k.wait(delay); const s = o.scale.clone(); o.visible = true; await k.tween(0.45, u => { const b = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; o.scale.copy(s).multiplyScalar(Math.max(0.001, b)); }); o.scale.copy(s); },
      go: (o, to, secs = 0.8, arc = 0, size = 1) => { const a = o.position.clone(), b = V(...to), s = o.scale.clone(); o.visible = true; return k.tween(secs, u => { const e = u * u * (3 - 2 * u); o.position.lerpVectors(a, b, e); o.position.y += Math.sin(u * Math.PI) * arc; if (size !== 1) o.scale.copy(s).multiplyScalar(1 + (size - 1) * e); }); },
      page: n => { back.material.map = back.material.emissiveMap = page(n); back.material.needsUpdate = true; }, ground: c => sheet.material.color.set(c),
      count: (n, o) => { if (!dead) count(n, above(o)()); }, word: (text, o, life = 1.4) => { if (!dead) tag('tag', `<span>${text}</span>`, above(o)(), life); }, bump: () => { if (!dead) kit.shake = 0.35; },
      tapAll: async (list, fn) => { const left = new Set(list); let n = 0; while (left.size) { if (dead) return never; const o = await tapOne([...left]); if (dead) return never; left.delete(o); await fn(o, list.indexOf(o), ++n); } },
    };
    const s = SCENES[id](k); k.page(s.page); k.ground(s.ground); back.material.emissive.set('#ffffff');
    return { g, k, s, steps: s.steps, step(dt, t) { loops.forEach(f => f(dt, t)); people.forEach((p, i) => p.visible && p.pose(t + i * 1.3, p.walk || 0, p.wave || 0)); }, end() { dead = true; g.removeFromParent(); g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); } };
  }
  // Takes one small picture of each story for the cover page.
  const covers = {}; let camera = null;
  async function cover(id) {
    if (covers[id]) return covers[id]; if (!camera) { const r = new T.WebGLRenderer({ antialias: true }), s = new T.Scene(), c = new T.PerspectiveCamera(30, 1.6, 0.1, 40), sun = new T.DirectionalLight('#fff0d2', 2.3); r.setSize(320, 200, false); r.toneMapping = T.NeutralToneMapping; s.add(new T.HemisphereLight('#e8f2ff', '#c99a6c', 2.2), sun); sun.position.set(-4, 6, 8); s.background = new T.Color('#7b2430'); c.position.set(0, 2.1, 6.5); c.lookAt(0, 1.5, 0); camera = { r, s, c }; }
    const b = openBook(id); if (b.s.posterPage) b.k.page(b.s.posterPage); b.s.poster.forEach(o => { o.visible = true; }); b.step(0.01, 1); camera.s.add(b.g); camera.r.render(camera.s, camera.c); covers[id] = camera.r.domElement.toDataURL('image/jpeg', 0.86); b.end(); return covers[id];
  }
  // A page of pictures to choose from. Resolves with the number of the picture, or -1.
  function sheet(title, items, close) {
    $('storiesHead').textContent = title; $('storiesClose').textContent = close; $('stories').hidden = false; let open = true;
    return new Promise(done => {
      const end = n => { sfx.tap(); open = false; $('stories').hidden = true; done(n); }; $('storiesClose').onclick = () => end(-1);
      $('storyList').replaceChildren(...items.map((s, n) => { const b = document.createElement('button'), i = document.createElement('img'), w = document.createElement('span'), f = document.createElement('small'); i.alt = ''; w.textContent = s.name; f.textContent = s.note || ''; if (s.note) w.append(f); b.append(i, w); b.onclick = () => end(n); wait(0.1 + n * 0.12).then(() => open && !$('stories').hidden && s.pic()).then(u => { if (u) i.src = u; }); return b; }));
    });
  }
  async function chooseStory() {
    speak(line('grace-which')); const n = await sheet('Which Bible story shall we hear?', STORIES.map(s => ({ name: s.name, note: save.stories[s.id] ? `★ ${s.from}` : s.from, pic: () => cover(s.id) })), 'Stand up'); camera?.r.dispose(); camera?.r.forceContextLoss(); camera = null; return n;
  }
  async function bible() {
    const pray = on => { for (const p of [room.grace, kit.me, ...room.kids]) p.act = on ? 'pray' : null; };
    await activity(async live => {
      for (;;) {
        kit.frame = null; view.wantPos.set(0.6, 3.1, 1.6); view.wantLook.set(-0.8, 1.7, -6); shut();
        const n = await live(chooseStory()); if (n < 0) return; const s = STORIES[n]; stage = openBook(s.id); stage.g.position.copy(room.stage); room.g.add(stage.g); kit.frame = { at: V(0, 2.05, -6.4), hw: 3.2, hh: 1.8, dir: V(0, 0.2, 1).normalize() }; await live(wait(0.6));
        for (let i = 0; i < s.beats; i++) {
          const [run, tap] = stage.steps[i], id = `grace-${s.id}-${i + 1}`;
          if (tap) { tell(id); await live(run()); await live(heard(0.7)); } else { const next = tell(id, [i === s.beats - 1 ? 'Finish' : 'Next']); run(); await live(next); }
        }
        await live(question(s, live)); await live(verse(s, live));
        pray(1); await live(tell('grace-pray', ['Amen!'])); pray(0); if (!save.stories[s.id]) bead(3, null); else bead(1, null); save.stories[s.id] = 1; keep(); stage.end(); stage = null;
      }
    }, () => pray(0));
    await standUp();
  }
  async function question(s, live) {
    let first = 1; for (;;) { const a = mixUp(s.answers), i = await live(tell(first ? ['grace-think', `grace-${s.id}-q`] : ['grace-no', `grace-${s.id}-q`], a, { en: TEXT[`grace-${s.id}-q`] })); if (a[i] === s.answers[0]) break; sfx.oops(); first = 0; }
    sfx.good(); room.kids.forEach(p => { p.act = 'cheer'; }); $('btns').replaceChildren(); await live(wait(1.1)); room.kids.forEach(p => { p.act = null; });
  }
  // She hears the verse, then puts its pieces in order. Once she knows it, two pieces that do not belong join in.
  async function verse(s, live) {
    const id = `grace-${s.id}-v`, known = save.verses.includes(s.id), text = `“${TEXT[id]}” ${s.ref}`; await live(tell(['grace-verse', id], ['I am ready'], { en: text }));
    const extra = known ? mixUp(STORIES.filter(o => o !== s).flatMap(o => o.tiles).filter(x => !s.tiles.includes(x))).slice(0, 2) : [], got = []; let miss = 0; tell('grace-build'); $('en').textContent = TEXT['grace-build'];
    const show = () => { $('yo').replaceChildren(...s.tiles.map((x, i) => { const e = document.createElement('span'); e.className = i < got.length ? 'got' : 'gap'; e.textContent = i < got.length ? x : ' '; return e; })); }; show();
    const tiles = mixUp([...s.tiles, ...extra]).map(x => { const b = document.createElement('button'); b.textContent = x; b.className = 'plain tile'; return b; }); $('btns').className = 'tight'; $('btns').replaceChildren(...tiles);
    await live(new Promise(done => { tiles.forEach(b => { b.onclick = () => { if (b.textContent !== s.tiles[got.length]) { sfx.oops(); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); if (++miss > 1) tiles.find(q => q.textContent === s.tiles[got.length] && !q.disabled)?.classList.add('hint'); return; } sfx.seed(got.length); got.push(b.textContent); miss = 0; b.disabled = true; tiles.forEach(q => q.classList.remove('hint', 'no')); show(); if (got.length === s.tiles.length) done(); }; }); }));
    if (!known) { save.verses.push(s.id); keep(); } sfx.lights(); await live(wait(0.5)); await live(tell([id, 'grace-yay'], ['Next'], { en: text }));
  }
  async function music() {
    const me = kit.me; kit.mode = 'busy'; await look(me, V(4.6, 0, -6)); let n = 0;
    await activity(async live => {
      kit.frame = { at: V(4.5, 1.25, -6), hw: 1.7, hh: 1.1, dir: V(-0.1, 0.42, 1).normalize() }; tell('grace-music');
      while (n < TUNE.length) { const o = await live(tapOne([room.keys, ...room.drums], 1)); if (o === room.keys) { sfx.note(TUNE[n]); label({ yo: '♪', en: `${++n} / ${TUNE.length}` }, above(o)(), 0.5); } else sfx.drum(room.drums.indexOf(o)); tween(0.18, u => { o.position.y = 0.32 - Math.sin(u * Math.PI) * 0.05; }); }
      room.kids.forEach(p => { p.act = 'clap'; }); room.grace.act = 'clap'; sfx.clap(); bead(1, null); await live(tell('grace-song', ['Thank you!']));
    }, () => { for (const p of [room.grace, ...room.kids]) p.act = null; });
  }

  /* ---------- lessons at school ---------- */
  const chalk = (p, answer) => room.board((c, w, h) => {
    const n = p.seq.length + 1, step = Math.min(150, (w - 60) / n), x0 = w / 2 - step * (n - 1) / 2; c.font = '400 40px Andika'; c.fillText('What comes next?', w / 2, 62);
    [...p.seq, answer].forEach((x, i) => {
      const cx = x0 + i * step, cy = h * 0.58; if (!x) { c.lineWidth = 6; c.setLineDash([14, 10]); c.strokeRect(cx - step * 0.42, cy - step * 0.42, step * 0.84, step * 0.84); c.setLineDash([]); c.font = `700 ${step * 0.6}px Andika`; c.fillText('?', cx, cy + 6); return; }
      if (x.n !== undefined) { c.font = `700 ${step * (x.n > 99 ? 0.42 : 0.56)}px Andika`; c.fillStyle = i === n - 1 ? '#ffd23c' : '#fffdf2'; c.fillText(x.n, cx, cy + 6); c.fillStyle = '#fffdf2'; return; }
      c.save(); c.translate(cx - step * 0.38, cy - step * 0.38); c.scale(step * 0.019, step * 0.019); const q = new Path2D(SHAPES[x.shape]); c.fillStyle = COLORS[x.color]; c.fill(q); c.lineWidth = 2.4; c.strokeStyle = '#fffdf2'; c.stroke(q); c.restore();
    });
  });
  const card = x => ({ html: picture(x), name: nameOf(x) });
  async function lesson() {
    await activity(async live => {
      kit.frame = { at: V(0, 2.45, -7.8), hw: 3.35, hh: 1.45, dir: V(0, 0.07, 1).normalize() }; let good = 0;
      for (let q = 0; q < 5; q++) {
        const p = pattern(mind.level); chalk(p); let clean = 1, first = tell('bello-next', p.options.map(card));
        for (;;) { const i = await live(first); if (same(p.options[i], p.answer)) break; clean = 0; sfx.oops(); first = tell('bello-no', p.options.map(card)); }
        good += clean; chalk(p, p.answer); sfx.good(); await live(quick(q % 2 ? 'bello-right' : 'bello-yes', 1.1));
      }
      if (good > 3) mind.level = Math.min(7, mind.level + 1); keep(); sfx.bell(); bead(2, null); room.kids.forEach(p => { p.act = 'cheer'; }); await live(tell('bello-done', ['Break time!']));
    }, () => { room.kids.forEach(p => { p.act = null; }); room.board(c => { c.font = '700 112px Andika'; c.fillText('O káre!', 512, 150); c.font = '400 64px Andika'; c.fillText('Well done!', 512, 290); }); });
    await standUp();
  }

  /* ---------- friends ---------- */
  const heart = (f, n = 1) => { const b = bond(f.id), was = b.love; b.love = Math.min(5, b.love + n); keep(); nameTag(f); if (b.love > was) { sfx.bead(); tag('tag', '<span class="love">♥</span>', above(room.friends[f.id], 0.5)(), 1.2); } };
  const nameTag = f => { const n = bond(f.id).love, p = built.school.friends[f.id]; p.tagged?.gone(); p.tagged = tag('name', `<span lang="yo">${f.name}<i>${'♥'.repeat(n)}<s>${'♥'.repeat(5 - n)}</s></i></span>`, () => V(p.position.x, p.position.y + 1.95, p.position.z)); };
  async function meet(f) {
    const p = room.friends[f.id], me = kit.me; learn('ore', thing('ore'));
    await activity(async live => {
      // Seen from the side, so that both faces show.
      const mid = me.position.clone().lerp(p.position, 0.5).setY(1), d = p.position.clone().sub(me.position).setY(0).normalize(), side = V(-d.z, 0, d.x); if (side.x * f.side < 0) side.negate(); side.add(V(0, 0.2, 0.45)).normalize(); const open = (o, to) => { const a = Math.atan2(to.x - o.position.x, to.z - o.position.z), c = Math.atan2(side.x, side.z) - a; turn(o, a + Math.atan2(Math.sin(c), Math.cos(c)) * 0.38); }; open(me, p.position); open(p, me.position); kit.frame = { at: mid, hw: me.position.distanceTo(p.position) / 2 + 0.72, hh: 1.1, dir: side }; p.wave = 1;
      let id = `${f.id}-s-hi`, more;
      for (;;) {
        const b = await live(tell(id, ['Talk', f.game, 'Bye'], more)); p.wave = 0; if (b === 2) { p.wave = 1; await live(quick(`${f.id}-s-bye`, 0.9)); return; }
        if (b === 1) return void (await live(GAMES[f.id](f, p, live)));
        const a = bond(f.id), [q, ...replies] = f.chats[a.talk % f.chats.length], order = f.id === 'chidi' ? [0, 1, 2] : mixUp([0, 1, 2]), r = replies[order[await live(tell(q, order.map(i => replies[i][0])))]]; a.talk++; heart(f); p.act = 'clap';
        await live(tell(r[1], ['OK'], r[2] ? { yo: 'O ṣeun!', en: `${TEXT[r[1]]} “O ṣeun” means thank you.`, clips: [['bisi-thanks', 'O ṣeun!']], after: 1 } : undefined)); p.act = null; more = { en: 'What shall we do now?', guide: [], quiet: 1 };
      }
    }, () => { p.wave = 0; tidy(); });
  }
  const PADS = [{ shape: 'circle', color: 'red' }, { shape: 'square', color: 'yellow' }, { shape: 'triangle', color: 'green' }, { shape: 'star', color: 'blue' }];
  const GAMES = {
    async kemi(f, p, live) { // a clapping pattern that grows by one each round
      await live(quick('kemi-s-game', 1)); const seq = [any([0, 1, 2, 3])];
      for (;;) {
        seq.push(Math.random() * 4 | 0); let got = 0, push = null; const pads = PADS.map((x, i) => { const b = document.createElement('button'); b.className = 'plain pad'; b.innerHTML = picture(x); b.setAttribute('aria-label', nameOf(x)); b.onclick = () => push?.(i); return b; }), flash = (i, s = 0.32) => { pads[i].classList.add('lit'); sfx.pad(i); wait(s).then(() => pads[i].classList.remove('lit')); };
        panel(f.name, { yo: '', en: `Watch: ${seq.length} claps`, clips: [], guide: [], tell: 1, quiet: 1 }, [], faces.kemi); $('btns').className = 'pads'; $('btns').replaceChildren(...pads); await live(wait(0.6)); p.act = 'clap'; for (const i of seq) { flash(i); await live(wait(0.58)); } p.act = null;
        speak(line('kemi-s-turn')); $('yo').textContent = TEXT['kemi-s-turn']; kit.me.act = 'clap'; const ok = await live(new Promise(r => { push = i => { flash(i, 0.2); if (i !== seq[got]) { push = null; r(false); } else if (++got === seq.length) { push = null; r(true); } }; })); kit.me.act = null; await live(wait(0.45));
        if (!ok) { sfx.oops(); heart(f); if (await live(tell('kemi-s-oops', ['Try again', 'Stop']))) return; seq.length = 1; continue; }
        sfx.good(); if (seq.length === 6) { heart(f, 2); bead(2, null); p.act = 'cheer'; await live(tell('kemi-s-win', ['Yes!'])); return; }
      }
    },
    async tobi(f, p, live) { // hide and seek all over the classroom
      await live(tell('tobi-s-game', ['Close my eyes'])); shut(); kit.me.act = 'hide'; await live(wait(0.4)); $('fade').className = 'on dark'; await live(wait(0.4)); $('banner').hidden = false;
      const spots = mixUp(room.hides).slice(0, 4); FRIENDS.forEach((x, i) => { const q = room.friends[x.id]; q.position.set(spots[i].x, 0, spots[i].z); q.rotation.y = 0; q.lost = spots[i]; });
      try { for (let n = 1; n < 6; n++) { $('bYo').textContent = NUMBERS[n - 1]; $('bEn').textContent = n; speak({ yo: NUMBERS[n - 1], clips: [[`baba-${n}`, NUMBERS[n - 1]]], quick: 1 }); await live(wait(0.95)); } } finally { $('banner').hidden = true; $('fade').className = ''; } kit.me.act = null;
      speak(line('tobi-s-ready')); kit.frame = null; kit.mode = 'walk'; room.busy = true; const note = () => { $('job').hidden = false; $('jobText').textContent = `Find your friends: ${4 - seek.left.length} / 4`; $('jobStop').hidden = true; };
      await live(new Promise(done => { seek = { left: FRIENDS.map(x => room.friends[x.id]), next: 1.5, note, done }; note(); })); kit.mode = 'busy'; await live(wait(1.2)); heart(f, 2); bead(3, null); kit.frame = null; await live(fade(() => { home(); view.wantPos.set(0, 3.2, 11); view.wantLook.set(0, 1.2, 2); })); FRIENDS.forEach(x => { room.friends[x.id].act = 'cheer'; }); await live(tell('tobi-s-win', ['Hooray!']));
    },
    async zainab(f, p, live) { // fair sharing
      const t = room.table, G = new T.Group(); room.g.add(G); room.props = G; kit.frame = { at: V(t.x, 0.75, t.z), hw: 1.45, hh: 0.85, dir: V(0, 1, 0.95).normalize() };
      await live(quick('zainab-s-game', 1));
      for (let round = 0; round < 3; round++) {
        const { plates, total } = sharing(mind.share); for (;;) {
          G.clear(); const dishes = Array.from({ length: plates }, (_, i) => { const a = Math.PI * (0.5 + (i - (plates - 1) / 2) * 0.46), d = new T.Group(); d.position.set(t.x + Math.cos(a) * 0.86, t.y, t.z + Math.sin(a) * 0.72 + 0.06); tube(0.27, 0.2, 0.05, ['#ff9ec2', '#9fd8f0', '#ffe27a', '#b9e6a0'][i], 0, 0.025, 0, d, 26); tube(0.2, 0.2, 0.01, '#ffffff', 0, 0.056, 0, d, 24); G.add(d); d.n = 0; return d; }), bowl = V(t.x, t.y, t.z - 0.42); tube(0.42, 0.3, 0.14, '#e8344e', bowl.x, bowl.y + 0.07, bowl.z, G, 28);
          const rest = Array.from({ length: total }, (_, i) => { const a = i * 2.4, r = 0.09 * Math.sqrt(i % 10); return ball(0.095, i % 2 ? '#c9812f' : '#d9953f', bowl.x + Math.cos(a) * r, bowl.y + 0.18 + (i / 10 | 0) * 0.13, bowl.z + Math.sin(a) * r, G); }), nums = dishes.map(d => tag('num', '<span>0</span>', V(d.position.x, d.position.y + 0.12, d.position.z + 0.3))); room.nums = nums;
          tell('zainab-s-tap', [], { en: `${TEXT['zainab-s-tap']} ${total} puff-puff, ${plates} plates.` });
          while (rest.length) { const d = await live(tapOne(dishes, 1)), b = rest.pop(), a = d.n * 2.4, r = d.n ? 0.105 : 0, from = b.position.clone(), to = V(d.position.x + Math.cos(a) * r, t.y + 0.14 + (d.n / 6 | 0) * 0.13, d.position.z + Math.sin(a) * r); d.n++; nums[dishes.indexOf(d)].el.firstChild.textContent = d.n; sfx.seed(d.n); await live(tween(0.22, u => { b.position.lerpVectors(from, to, u); b.position.y += Math.sin(u * Math.PI) * 0.4; })); }
          await live(wait(0.4)); const fair = dishes.every(d => d.n === dishes[0].n); nums.forEach(n => n.gone()); if (fair) { sfx.good(); mind.share++; keep(); break; } sfx.oops(); await live(tell('zainab-s-oops', ['Try again']));
        }
        if (round < 2) await live(quick('zainab-s-win', 1.2));
      }
      heart(f, 2); bead(2, null); await live(tell('zainab-s-win', ['Yum!']));
    },
    async chidi(f, p, live) { // which one does not belong?
      for (let q = 0; q < 4; q++) {
        const c = oddOne(mind.odd); let clean = 1, ask = tell('chidi-s-game', c.cards.map(card), q ? { guide: [], en: 'Which one does not belong?', quiet: 1 } : undefined);
        for (;;) { const i = await live(ask); if (i === c.odd) break; clean = 0; sfx.oops(); ask = tell('chidi-s-oops', c.cards.map(card)); }
        sfx.good(); if (clean && q % 2) mind.odd = Math.min(4, mind.odd + 1); await live(quick('chidi-s-win', 1));
      }
      heart(f, 2); bead(2, null); keep(); await live(tell('chidi-s-done', ['More later!']));
    },
  };
  const home = () => { for (const f of FRIENDS) { const p = built.school.friends[f.id]; p.lost = null; if (p.position.distanceTo(p.home.at) > 0.1) p.position.copy(p.home.at); p.rotation.y = p.home.ry; p.act = null; p.scale.setScalar(p.home.size); } };
  function tidy() { if (built.school) { home(); built.school.busy = false; built.school.props?.removeFromParent(); built.school.nums?.forEach(n => n.gone()); } seek = null; $('job').hidden = true; $('jobStop').hidden = false; $('fade').className = ''; $('banner').hidden = true; kit.me.act = null; }
  function seeking(dt, t) {
    const me = kit.me.position; seek.next -= dt;
    for (const p of [...seek.left]) {
      p.position.y = Math.max(0, Math.sin(t * 2.4 + p.lost.x)) * 0.2; if (seek.next < 0) { seek.next = 2.6; const q = any(seek.left); sfx.giggle(); tag('tag', '<span>Hee hee!</span>', above(q, 0.2)(), 0.9); }
      const [x, z] = p.lost.look; if (Math.min(Math.hypot(me.x - x, me.z - z), Math.hypot(me.x - p.lost.x, me.z - p.lost.z)) < 1.75) {
        seek.left.splice(seek.left.indexOf(p), 1); seek.note(); sfx.good(); const id = FRIENDS.find(f => room.friends[f.id] === p).id; speak(line(`${id}-s-found`)); p.position.y = 0; p.act = 'cheer'; const from = p.position.clone(), left = seek; tween(0.5, u => { p.position.lerpVectors(from, V(x + (me.x - x) * 0.55, 0, z + (me.z - z) * 0.55), u); p.position.y = Math.sin(u * Math.PI) * 0.7; });
        if (!left.left.length) { seek = null; left.done(); return; }
      }
    }
  }

  /* ---------- setting up each room the first time she goes in ---------- */
  const cast = R => { R.people.forEach(p => { p.home = { at: p.position.clone(), ry: p.rotation.y, size: p.scale.x }; }); };
  const setUp = {
    church() {
      const R = churchRoom(); R.host = R.grace; scene.add(R.g); cast(R); Object.assign(faces, portraits({ grace: R.grace }));
      R.spots = [{ name: 'Aunty Grace', label: 'Sit down for a Bible story', at: R.grace.position, stand: V(-2.4, 0, -3.3), r: 1.5, hit: [R.grace], act: () => sitDown() }, { name: 'Music', label: 'Play music', at: R.keys.position, stand: V(3.7, 0, -3.3), r: 1.5, hit: [R.keys, ...R.drums], act: music }];
      return R;
    },
    school() {
      const R = schoolRoom(); R.host = R.bello; scene.add(R.g); cast(R); Object.assign(faces, portraits({ bello: R.bello, ...R.friends }));
      R.spots = [...FRIENDS.map(f => { const p = R.friends[f.id], a = p.rotation.y; return { name: f.name, at: p.position, stand: V(p.position.x + Math.sin(a) * 1.15, 0, p.position.z + Math.cos(a) * 1.15), r: 1.35, hit: [p], act: () => meet(f), friend: f }; }), { name: 'Mrs Bello', label: 'Start a lesson', at: R.bello.position, stand: V(-3, 0, -4.8), r: 1.4, hit: [R.bello], act: () => sitDown() }];
      const z = R.spots[2]; z.stand.set(2.35, 0, 1.35); // the table is in front of Zainab, so stand beside her
      const c = R.spots[3]; c.stand.set(-3.9, 0, 1.4); return R;
    },
    snow() {
      const R = snowRoom(save), at = (name, label, o, x, z, icon, act, hit) => ({ name, label, at: o, stand: V(x, 0, z), r: 1.3, hit, icon, act }); scene.add(R.g); cast(R); Object.assign(faces, portraits({ noel: R.santa }));
      R.spots = [at('Father Christmas', 'Talk to Father Christmas', R.santa.position, -0.85, -3.55, ICON.gift, () => play.father(), [R.santa]), at('Snowman', 'Build a snowman', R.manAt, -4.3, 0.9, ICON.man, () => play.man()), at('Snowballs', 'Throw snowballs', V(6.7, 0, -1.6), 4.75, 1.15, ICON.ball, () => play.balls(), [R.tins]), at('Bells', 'Play the bells', V(4.1, 0, -4.7), 2.2, -2.2, ICON.bell, () => play.bells(), R.bells)];
      R.touch = [[R.tree, 'irawo'], [R.pile, 'ebun']]; return R;
    },
    studio() {
      const R = studioRoom(kit.art), at = (name, label, o, x, z, icon, act, hit) => ({ name, label, at: o.position || o, stand: V(x, 0, z), r: 1.2, hit, icon, act }); scene.add(R.g); cast(R); Object.assign(faces, portraits({ dayo: R.dayo })); if (kit.art.cloth) kit.loadCloth().then(() => R.dress(kit.clothOf()));
      R.spots = [at('Paint', 'Paint a picture', R.easel, -4, -2.05, ICON.brush, () => make.paint(), [R.easel, R.dayo]), at('Cloth', 'Design a cloth', R.cloth, -4.15, 2.2, ICON.cloth, () => make.cloth(), [R.cloth]), at('Look', 'Play the looking game', R.table, 2.75, -4.4, ICON.eye, () => make.look(), [R.props]), at('Order', 'Put the pictures in order', V(0, 0, -8), 0.7, -3.2, ICON.order, () => make.order(), [R.pad]), at('Goat path', 'Help the goat', R.field, 1.3, 1.5, ICON.path, () => make.goat(), [R.field])];
      R.touch = R.frames.map(f => [f, 'aworan']); return R;
    },
  };
  async function sitDown(s = freeSeat(room.id === 'church' ? V(-1.75, 0, -1.5) : V(0, 0, -2.2))) { await sitOn(s); await (room.id === 'church' ? bible() : lesson()); }
  const goTo = s => () => { if (kit.mode !== 'walk') return; sfx.tap(); kit.goal = s.stand.clone(); kit.visit = s; };
  const play = snowPlay({ kit, sfx, setTune, activity, tell, quick, heard, tapOne, tween, turn, above, count, any, room: () => room });
  const painter = paintTable({ $, sfx }), make = studioPlay({ kit, sfx, activity, tell, line, quick, speak, tween, turn, sheet, painter, room: () => room, any });
  const outSpot = { name: 'Outside', label: 'Go outside', stand: V(0, 0, 6.9), at: V(0, 0, 8), r: 1.1, act: leave };

  return {
    enter, leave, doorSpots, built, play, make, painter, get room() { return room; }, get stage() { return stage; }, covers, cover, sitDown, activity, GAMES, meet, FRIENDS, get seek() { return seek; },
    spots: () => (!room || seek || room.busy ? [] : [...room.spots, outSpot]),
    chips() {
      if (stopNow) return [{ text: 'Stop', icon: ICON.stop, act: () => { sfx.tap(); stopNow?.(); } }]; const go = s => ({ text: s.name, act: goTo(s) });
      if (room.id === 'snow' || room.id === 'studio') return [...room.spots.map(s => ({ ...go(s), icon: s.icon, on: s.name === 'Father Christmas' && play.owed() })), { ...go(outSpot), icon: ICON.out }];
      return room.id === 'church' ? [{ text: 'Bible story', icon: ICON.seat, act: () => kit.mode === 'walk' && sitDown() }, { ...go(room.spots[1]), icon: ICON.music }, { ...go(outSpot), icon: ICON.out }] : [...FRIENDS.map((f, i) => ({ ...go(room.spots[i]), icon: ICON.friend, yo: 1 })), { text: 'Lesson', icon: ICON.board, act: () => kit.mode === 'walk' && sitDown() }, { ...go(outSpot), icon: ICON.out }];
    },
    // A tap on a free seat: she goes and sits there.
    tap(ray) {
      if (seek) return false; for (const [o, id] of room.touch || []) { const h = ray.intersectObject(o, true)[0]; if (h) { const w = thing(id); learn(id, w); label(w, id === 'irawo' ? above(o)() : h.point.clone().setY(h.point.y + 0.4), 2.4); speak(w); sfx.good(); return true; } }
      if (room.man && ray.intersectObject(room.man, true)[0]) { goTo(room.spots[1])(); return true; } if (!room.seats.length) return false; const h = ray.intersectObject(room.g, true)[0]; if (!h || h.point.y < 0.25 || h.point.y > 1.25) return false; const s = freeSeat(h.point); if (Math.hypot(s.x - h.point.x, s.z - h.point.z) > 0.85) return false; sfx.tap(); sitDown(s); return true; },
    step(dt, t) {
      clock = t; for (const w of tweens.splice(0)) { w.t += dt; const u = Math.min(1, w.t / w.secs); w.fn(u, dt, t); if (u < 1) tweens.push(w); else w.r(); }
      for (const [d, s] of swings) { if (Math.abs(s.want - s.k) > 0.002) { s.k += (s.want - s.k) * Math.min(1, dt * 4.5); d.set(s.k); } }
      if (!room) return; const me = kit.me.position, near = me.z > 5.75; swing(room.doors, near ? 1 : 0); room.doors.g.visible = near; /* the frame would stand between her and the camera */ if (near !== room.near) { if (room.near !== undefined && kit.mode === 'walk') sfx.door(); room.near = near; }
      if (kit.mode === 'walk' && !seek && me.z > 7.35) leave();
      if (seek) seeking(dt, t); room.people.forEach((p, i) => p.pose(t + (p.beat ?? i * 1.1), p.walk || 0, p.wave || 0)); stage?.step(dt, t); room.step?.(dt, t);
      if (room.id === 'school') for (const f of FRIENDS) { const p = room.friends[f.id]; if (!p.tagged) nameTag(f); p.tagged.off = kit.mode !== 'walk' || !!seek?.left.includes(p); }
      if (kit.tapping && !kit.tapping.calm) kit.tapping.list.forEach((o, i) => { const y = (o.rest ??= o.position.y); o.position.y = y + Math.abs(Math.sin(t * 4.2 + i * 0.7)) * 0.13; });
    },
    tidy,
    verses: () => STORIES.filter(s => save.verses.includes(s.id)).map(s => ({ text: CHURCH[`grace-${s.id}-v`], ref: s.ref, say: line(`grace-${s.id}-v`) })),
  };
}
