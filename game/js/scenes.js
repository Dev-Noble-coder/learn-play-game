// The six Bible stories as little 3D scenes that pop up from a giant storybook on the church stage.
// Each story gives one step for every line that Aunty Grace says. A step with "tap" waits for her to touch something.
import * as T from '../lib/three.module.js';
import { mesh, box, ball, tube, bake, canvasTex, person, goat, food } from './models.js';

/* ---------- the painted page behind each scene ---------- */
const painted = {};
const PAGES = {
  day: ['#6fc3ea', '#fdf3cf', c => { hills(c, '#8cc665', '#6fae52'); cloud(c, 110, 70); cloud(c, 400, 110); sunny(c, 440, 60); }],
  rain: ['#59687d', '#a9b4bd', c => hills(c, '#6f8f6a', '#5c7d5b')],
  clear: ['#4fb3e8', '#eaf8ff', c => { cloud(c, 90, 90); cloud(c, 420, 70); }],
  hills: ['#8fd0ea', '#ffe9bd', c => { hills(c, '#d6b36a', '#b8c463'); sunny(c, 70, 60); }],
  home: ['#f2d3a2', '#e3b87c', c => { c.fillStyle = '#6fc3ea'; c.beginPath(); c.moveTo(196, 210); c.lineTo(196, 110); c.arc(256, 110, 60, Math.PI, 0); c.lineTo(316, 210); c.fill(); c.strokeStyle = '#a8693f'; c.lineWidth = 12; c.stroke(); sunny(c, 262, 104); }],
  den: ['#4a3a3a', '#7a5c48', c => { c.fillStyle = '#5d4840'; for (const [x, y, r] of [[60, 250, 90], [180, 270, 70], [350, 262, 80], [470, 240, 100], [20, 60, 80], [500, 50, 90], [256, -30, 90]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.fillStyle = '#c9d6e8'; c.beginPath(); c.ellipse(256, 48, 54, 20, 0, 0, 7); c.fill(); }],
  dawn: ['#8a6a58', '#f5c37a', c => { c.fillStyle = '#b28765'; for (const [x, y, r] of [[40, 250, 90], [470, 240, 100], [20, 60, 70], [500, 50, 80]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } sunny(c, 256, 90); }],
  night: ['#141b52', '#44508f', c => { c.fillStyle = '#ffffff'; for (let i = 0; i < 70; i++) { c.globalAlpha = 0.4 + (i % 5) * 0.14; c.fillRect((i * 97) % 512, (i * 53) % 170, 2 + i % 3, 2 + i % 3); } c.globalAlpha = 1; c.fillStyle = '#2b3266'; for (const [x, w, h] of [[0, 90, 70], [80, 60, 96], [150, 80, 60], [330, 70, 84], [396, 60, 58], [450, 70, 92]]) { c.fillRect(x, 280 - h, w, h); c.beginPath(); c.arc(x + w / 2, 280 - h, w * 0.28, Math.PI, 0); c.fill(); } c.fillStyle = '#ffd98a'; for (const x of [28, 104, 180, 356, 416, 478]) c.fillRect(x, 238, 11, 15); }],
  storm: ['#2e3a4d', '#66788a', c => { c.fillStyle = '#4b5a6c'; for (const [x, y, r] of [[40, 40, 70], [150, 20, 80], [270, 36, 76], [390, 18, 84], [490, 46, 66]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }],
};
function hills(c, a, b) { c.fillStyle = b; c.beginPath(); c.ellipse(400, 300, 230, 96, 0, 0, 7); c.fill(); c.fillStyle = a; c.beginPath(); c.ellipse(110, 306, 240, 90, 0, 0, 7); c.fill(); }
function cloud(c, x, y) { c.fillStyle = '#ffffff'; for (const [a, b, r] of [[0, 0, 22], [26, -10, 28], [56, 0, 22]]) { c.beginPath(); c.arc(x + a, y + b, r, 0, 7); c.fill(); } }
function sunny(c, x, y) { c.fillStyle = '#fff3b8'; c.beginPath(); c.arc(x, y, 40, 0, 7); c.fill(); c.fillStyle = '#ffd23c'; c.beginPath(); c.arc(x, y, 28, 0, 7); c.fill(); }
export const page = k => (painted[k] ||= canvasTex(512, 280, c => { const [top, low, art] = PAGES[k], g = c.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, top); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(0, 0, 512, 280); art(c); }));

/* ---------- people, animals and things ---------- */
const folk = (skin, cloth, more) => person({ skin, cloth, hair: 'low', shoes: '#7a4a2a', size: 0.74, ...more });
const jesus = size => folk('#7a4a30', '#fffaf0', { hair: 'long', beard: '#2a1810', size });
const legs = (g, c, r, h, x, z) => { for (const a of [-x, x]) for (const b of [-z, z]) tube(r, r * 0.9, h, c, a, h / 2, b, g, 10); };
const eyes = (g, x, y, z, r = 0.03) => { for (const s of [-1, 1]) ball(r, '#17130f', s * x, y, z, g); };
function lion() {
  const g = new T.Group(), b = '#e8a94a'; mesh(new T.CapsuleGeometry(0.22, 0.42, 6, 14), b, 0, 0.5, -0.05, g).rotation.x = Math.PI / 2; legs(g, b, 0.07, 0.36, 0.13, 0.24);
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; ball(0.15, i % 2 ? '#a8561f' : '#8f4517', Math.cos(a) * 0.24, 0.76 + Math.sin(a) * 0.24, 0.32, g); } ball(0.25, b, 0, 0.76, 0.42, g); ball(0.11, '#fbe3b6', 0, 0.69, 0.62, g).scale.set(1.2, 0.8, 0.8); ball(0.045, '#5a1d18', 0, 0.75, 0.7, g); eyes(g, 0.1, 0.83, 0.63, 0.034);
  const t = tube(0.02, 0.03, 0.5, b, 0, 0.66, -0.5, g, 8); t.rotation.x = -0.7; ball(0.08, '#8f4517', 0, 0.86, -0.67, g); return bake(g);
}
function elephant() {
  const g = new T.Group(), b = '#9aa7b5'; ball(0.42, b, 0, 0.72, -0.1, g).scale.set(0.9, 0.9, 1.2); legs(g, b, 0.12, 0.45, 0.2, 0.26); ball(0.27, b, 0, 0.92, 0.45, g); for (const s of [-1, 1]) { const e = ball(0.22, '#b4bfca', s * 0.3, 0.95, 0.36, g); e.scale.set(1, 1.15, 0.28); e.rotation.y = -s * 0.4; const k = tube(0.02, 0.035, 0.22, '#ffffff', s * 0.11, 0.72, 0.68, g, 8); k.rotation.x = 1; }
  for (let i = 0; i < 7; i++) ball(0.09 - i * 0.006, b, 0, 0.84 - i * 0.09, 0.7 + Math.sin(i * 0.5) * 0.07, g); eyes(g, 0.12, 0.98, 0.69); return bake(g);
}
function giraffe() {
  const g = new T.Group(), b = '#ffd06b', d = '#b8702f'; mesh(new T.CapsuleGeometry(0.19, 0.34, 6, 14), b, 0, 0.8, -0.05, g).rotation.x = Math.PI / 2; legs(g, b, 0.05, 0.68, 0.11, 0.2); const n = tube(0.08, 0.12, 1, b, 0, 1.3, 0.32, g, 12); n.rotation.x = 0.22; ball(0.14, b, 0, 1.84, 0.5, g).scale.z = 1.4; ball(0.08, '#fbe3b6', 0, 1.8, 0.66, g); eyes(g, 0.1, 1.9, 0.57);
  for (const s of [-1, 1]) { tube(0.015, 0.015, 0.14, d, s * 0.05, 2, 0.44, g, 6); ball(0.03, d, s * 0.05, 2.08, 0.44, g); } for (let i = 0; i < 12; i++) ball(0.05, d, (i % 2 ? 1 : -1) * (i < 6 ? 0.075 : 0.165), i < 6 ? 0.98 + i * 0.13 : 0.8 + (i % 3 - 1) * 0.09, i < 6 ? 0.28 + i * 0.03 : -0.25 + (i - 6) * 0.08, g).scale.x = 0.5; return bake(g);
}
function sheep() { const g = new T.Group(); for (const [x, y, z, r] of [[0, 0.42, 0, 0.24], [0.12, 0.5, 0.12, 0.15], [-0.12, 0.5, 0.1, 0.15], [0.1, 0.5, -0.14, 0.15], [-0.1, 0.5, -0.14, 0.15]]) ball(r, '#fffdf6', x, y, z, g); legs(g, '#3a2f2a', 0.035, 0.24, 0.1, 0.12); ball(0.13, '#3a2f2a', 0, 0.52, 0.3, g).scale.z = 1.2; for (const s of [-1, 1]) ball(0.026, '#ffffff', s * 0.06, 0.57, 0.42, g); return bake(g); }
function hull(len, high, deep, c, dark) { const g = new T.Group(), s = new T.Shape(); s.moveTo(-len / 2, high); s.quadraticCurveTo(-len / 2 + 0.05, 0, -len / 3, 0); s.lineTo(len / 3, 0); s.quadraticCurveTo(len / 2 - 0.05, 0, len / 2, high); s.closePath(); mesh(new T.ExtrudeGeometry(s, { depth: deep, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }), c, 0, 0.05, -deep / 2, g); for (const y of [0.35, 0.7]) box(len * (0.72 + y * 0.3), 0.045, deep + 0.13, dark, 0, high * y + 0.05, 0, g); box(len + 0.08, 0.09, deep + 0.18, dark, 0, high + 0.05, 0, g, 0.03); return g; }
function basket(full = '#d9a05b') { const g = new T.Group(); tube(0.2, 0.14, 0.2, '#c98d45', 0, 0.1, 0, g, 16); mesh(new T.TorusGeometry(0.2, 0.025, 8, 18), '#9a6428', 0, 0.2, 0, g).rotation.x = Math.PI / 2; if (full) for (let i = 0; i < 4; i++) ball(0.085, full, Math.cos(i * 1.6) * 0.08, 0.23, Math.sin(i * 1.6) * 0.08, g); return bake(g); }
const loaf = () => { const g = new T.Group(); ball(0.17, '#d9964a', 0, 0.12, 0, g).scale.set(1.3, 0.7, 0.85); for (const x of [-0.09, 0, 0.09]) box(0.03, 0.02, 0.14, '#f7ddae', x, 0.235, 0, g, 0.005); return bake(g); };
const puffs = (c = '#ffffff') => { const g = new T.Group(), m = new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.25 }); for (const [x, y, r] of [[0, 0, 0.32], [0.34, 0.06, 0.38], [0.72, 0, 0.3], [0.36, -0.1, 0.32]]) mesh(new T.SphereGeometry(r, 16, 12), m, x - 0.36, y, 0, g).castShadow = false; g.tint = m; return g; };
const star = (r, c) => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? r * 0.45 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } return mesh(new T.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }), new T.MeshBasicMaterial({ color: c }), 0, 0, 0); };
// Rain that can be turned on and off.
function rain(k) {
  const n = 90, m = new T.InstancedMesh(new T.BoxGeometry(0.02, 0.2, 0.02), new T.MeshBasicMaterial({ color: '#d5ecff', transparent: true, opacity: 0.8 }), n), d = new T.Object3D(), p = Array.from({ length: n }, () => [Math.random() * 6 - 3, Math.random() * 3.2, Math.random() * 2.2 - 1.1]); m.visible = false; m.frustumCulled = false; k.g.add(m);
  k.loop(dt => { if (!m.visible) return; p.forEach((q, i) => { q[1] -= dt * 5; if (q[1] < 0.05) q[1] = 3.2; d.position.set(...q); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.instanceMatrix.needsUpdate = true; }); return m;
}
const water = (k, deep) => { const m = mesh(new T.PlaneGeometry(6.3, 2.9, 30, 10), new T.MeshLambertMaterial({ color: '#3f9fd6', transparent: true, opacity: 0.88 }), 0, 0, 0, k.g), a = m.geometry.attributes.position; m.rotation.x = -Math.PI / 2; m.castShadow = false; m.high = deep; m.wild = 0.04; k.loop((dt, t) => { m.position.y = m.high; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin(a.getX(i) * 2.1 + t * 2.6) * m.wild + Math.sin(a.getY(i) * 3 + a.getX(i) + t * 1.9) * m.wild * 0.6); a.needsUpdate = true; m.geometry.computeVertexNormals(); }); return m; };

/* ---------- the stories ---------- */
export const SCENES = {
  noah(k) {
    const { g, add } = k, ark = hull(2.7, 0.8, 0.95, '#a8693f', '#7a4527'); box(1.7, 0.6, 0.72, '#c9824f', 0, 1.15, 0, ark); const roof = mesh(new T.CylinderGeometry(0.62, 0.62, 1.95, 3), '#7a4527', 0, 1.6, 0, ark); roof.rotation.set(Math.PI / 2, 0, Math.PI / 2); roof.rotation.set(0, 0, Math.PI / 2); roof.rotation.x = Math.PI / 2; for (const x of [-0.5, 0, 0.5]) box(0.24, 0.24, 0.05, '#5b3524', x, 1.18, 0.36, ark); box(0.5, 0.75, 0.06, '#5b3524', -0.1, 0.48, 0.55, ark); bake(ark); add(ark, 1.25, 0, -0.45);
    const noah = add(folk('#6b4129', '#4f8f7a', { hair: 'long', hairColor: '#efeae4', beard: '#efeae4' }), 2.55, 0, 0.75, -0.5), sea = water(k, -0.35), wet = rain(k);
    const pairs = [[elephant, 0.62], [giraffe, 0.6], [lion, 0.62], [goat, 0.68]].map(([make, s], i) => { const p = new T.Group(); for (const a of [0, 1]) { const m = make(); m.scale.setScalar(s); m.position.set(a * 0.38, 0, -a * 0.36); m.rotation.y = 0.7; p.add(m); } return add(p, -2.65 + i * 0.88, 0, i % 2 ? 0.25 : 0.95); });
    const clouds = [-1.9, -0.1, 1.7].map((x, i) => add(puffs('#8792a0'), x, 2.75 - (i % 2) * 0.12, -0.5)), bow = new T.Group(); ['#e8344e', '#ff8a1f', '#ffd23c', '#35b56a', '#2b8fd0', '#5a4fcf', '#8a5ad8'].forEach((c, i) => { const r = mesh(new T.TorusGeometry(2.35 - i * 0.1, 0.055, 8, 60, Math.PI), new T.MeshBasicMaterial({ color: c }), 0, 0, 0, bow); r.castShadow = false; }); add(bow, 0, 0.35, -1.15); let afloat = 0;
    k.loop((dt, t) => { ark.position.y = afloat * (0.42 + Math.sin(t * 1.6) * 0.05); ark.rotation.z = afloat * Math.sin(t * 1.3) * 0.05; });
    return { page: 'day', ground: '#8fbf5a', poster: [ark, noah, ...pairs, bow], steps: [
      [async () => { k.pop(ark); await k.wait(0.5); await k.pop(noah); noah.wave = 1; }],
      [async () => { pairs.forEach((p, i) => k.pop(p, i * 0.15)); await k.wait(0.7); await k.tapAll(pairs, async (p, i, n) => { k.count(n, p); k.sfx.seed(n); await k.go(p, [1.05, 0.25, 0.1], 0.7, 0.8, 0.35); p.visible = false; k.sfx.good(); }); noah.wave = 0; }, 'tap'],
      [async () => { k.page('rain'); clouds.forEach((c, i) => k.pop(c, i * 0.15)); wet.visible = true; k.sfx.rain(); noah.visible = false; k.tween(2.4, u => { sea.high = -0.35 + u * 0.62; afloat = u; }); }],
      [async () => { wet.visible = false; clouds.forEach(c => { c.tint.color.set('#ffffff'); c.tint.emissive.set('#ffffff'); }); k.page('clear'); await k.tapAll([clouds[1]], async () => { clouds.forEach((c, i) => k.go(c, [[-2.9, 1.2, 3][i], 2.95, -0.7], 0.8)); k.sfx.lights(); await k.pop(bow); }); }, 'tap'],
      [async () => { k.tween(1.8, u => { sea.high = 0.27 - u * 0.62; afloat = 1 - u; }).then(() => k.page('day')); await k.wait(1.6); noah.visible = true; noah.act = 'cheer'; pairs.forEach((p, i) => { p.visible = true; p.scale.setScalar(1); k.go(p, [-2.65 + i * 0.88, 0, i % 2 ? 0.25 : 0.95], 0.8, 0.6); }); }],
    ] };
  },
  david(k) {
    const { add } = k, big = add(folk('#5f3a26', '#8f5633', { hair: 'cap', hat: '#b08d3c', beard: '#17130f', shoes: '#5a3a28', size: 1.42 }), 1.75, 0, -0.35, -0.5), kid = add(folk('#7d4c33', '#e8b45c', { size: 0.72 }), -2.2, 0, 0.35, 0.8);
    const gear = new T.Group(), sh = tube(0.34, 0.34, 0.07, '#b08d3c', -0.52, 0.62, 0.34, gear, 24); sh.rotation.x = Math.PI / 2; ball(0.09, '#e8344e', -0.52, 0.62, 0.4, gear); tube(0.03, 0.03, 1.9, '#7a4527', 0.56, 0.95, 0.12, gear, 8); mesh(new T.ConeGeometry(0.08, 0.26, 8), '#c9ccd1', 0.56, 2, 0.12, gear); big.add(bake(gear));
    const brook = new T.Group(); for (let i = 0; i < 9; i++) ball(0.34, i % 2 ? '#5bb4e0' : '#3f9fd6', -2.6 + i * 0.52, 0, 1 + Math.sin(i * 1.3) * 0.08, brook).scale.set(1.3, 0.1, 0.62); add(bake(brook), 0, 0, 0);
    const stones = Array.from({ length: 5 }, (_, i) => { const s = new T.Group(); ball(0.14, ['#c9ccd1', '#b4b9c2', '#dcdfe3', '#a9afb9', '#c2c6cf'][i], 0, 0.09, 0, s).scale.set(1.2, 0.8, 1); return add(bake(s), -1.35 + i * 0.52, 0.03, 1 + Math.sin(i * 1.9) * 0.1); }), shot = add(ball(0.09, '#c9ccd1', 0, 0, 0), -2, 1.3, 0.4), ring = add(mesh(new T.TorusGeometry(0.34, 0.018, 6, 30), '#7a4527', 0, 0, 0), -2.05, 1.42, 0.4), sheepies = [[-2.75, -0.55], [-1.9, -0.8]].map(([x, z]) => { const s = sheep(); s.rotation.y = 0.6; return add(s, x, 0, z); }); ring.rotation.x = Math.PI / 2;
    return { page: 'hills', ground: '#cdbb6a', poster: [big, kid, brook, ...stones, ...sheepies], steps: [
      [async () => { await k.pop(big); k.sfx.boom(); k.bump(); }],
      [async () => { k.pop(kid); sheepies.forEach((s, i) => k.pop(s, i * 0.1)); k.pop(brook); stones.forEach((s, i) => k.pop(s, 0.3 + i * 0.08)); await k.wait(0.8); await k.tapAll(stones, async (s, i, n) => { k.count(n, s); k.sfx.seed(n); await k.go(s, [-2.1, 0.6, 0.4], 0.5, 0.8, 0.3); s.visible = false; }); }, 'tap'],
      [async () => { await k.tapAll([kid], async () => { kid.act = 'cheer'; ring.visible = true; await k.tween(1.1, (u, dt, t) => { ring.rotation.z = u * 26; ring.scale.setScalar(0.7 + u * 0.4); }); ring.visible = false; shot.visible = true; k.sfx.slide(); }); }, 'tap'],
      [async () => { kid.act = null; shot.visible = true; await k.go(shot, [1.6, 2.15, 0.15], 0.55, 0.4); shot.visible = false; k.sfx.oops(); await k.tween(0.8, u => { big.rotation.x = -u * u * 1.5; }); k.sfx.boom(); k.bump(); kid.act = 'cheer'; await k.wait(0.3); k.sfx.good(); }],
    ] };
  },
  daniel(k) {
    const { add } = k, dan = add(folk('#6b4129', '#8a5ad8', { hair: 'long', beard: '#2a1810' }), 0, 0, 0.35, 0.25), king = add(folk('#5f3a26', '#c9302c', { crown: '#ffd23c', beard: '#17130f', size: 0.8 }), 2.6, 0, 0.6, -0.8), cats = [[-1.75, 0.55, 0.6], [1.45, 0.75, -0.5], [-1.1, -0.75, 0.4]].map(([x, z, r]) => add(lion(), x, 0, z, r));
    const angel = new T.Group(), body = person({ skin: '#8a5a3e', cloth: '#ffffff', hair: 'puffs', ribbon: '#ffd23c', shoes: '#ffd23c', size: 0.78 }); angel.add(body); const glow = new T.MeshBasicMaterial({ color: '#fffbe6' }), hoop = mesh(new T.TorusGeometry(0.2, 0.025, 8, 26), new T.MeshBasicMaterial({ color: '#ffe066' }), 0, 1.62, 0, angel); hoop.rotation.x = 1.4; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const w = mesh(new T.SphereGeometry(0.2, 14, 10), glow, s * (0.3 + i * 0.13), 0.86 - i * 0.12 + 0.12, -0.16, angel); w.scale.set(1.25, 0.5, 0.25); w.rotation.z = s * (0.75 - i * 0.35); w.castShadow = false; } add(angel, 0.75, 0.35, -0.65, -0.1); k.people.push(body); let shy = 0;
    k.loop((dt, t) => { angel.position.y = 0.35 + Math.sin(t * 1.7) * 0.07; cats.forEach((c, i) => { if (!c.quiet) c.rotation.z = Math.sin(t * 2 + i * 2) * 0.04; }); });
    return { page: 'home', ground: '#c99f6e', posterPage: 'den', poster: [dan, angel, ...cats], steps: [
      [async () => { await k.pop(dan); dan.act = 'pray'; }],
      [async () => { k.page('den'); k.ground('#6b5344'); dan.act = null; cats.forEach((c, i) => k.pop(c, 0.2 + i * 0.25)); await k.wait(0.5); k.sfx.roar(); }],
      [async () => { k.sfx.lights(); await k.pop(angel); body.wave = 1; await k.tapAll(cats, async c => { c.quiet = 1; k.sfx.seed(shy++); k.word('Shhh…', c, 1); await k.tween(0.5, u => { c.scale.y = 1 - u * 0.34; c.rotation.z = u * 0.12; }); }); body.wave = 0; }, 'tap'],
      [async () => { k.page('dawn'); k.ground('#a9865f'); king.position.x = 3.1; await k.pop(king); await k.go(king, [1.05 + 0.9, 0, 0.95], 0.8); king.act = 'cheer'; dan.act = 'cheer'; k.sfx.good(); }],
    ] };
  },
  jesus(k) {
    const { add } = k, barn = new T.Group(); for (const x of [-1.35, 1.35]) for (const z of [-0.95, 0.15]) tube(0.07, 0.08, 1.75, '#7a4527', x, 0.87, z, barn, 10); for (const s of [-1, 1]) { const r = box(1.85, 0.12, 1.7, '#d9a94e', s * 0.76, 2.05, -0.4, barn); r.rotation.z = -s * 0.5; for (let i = 0; i < 5; i++) { const q = box(0.06, 0.05, 1.72, '#b98632', s * (0.2 + i * 0.32), 2.4 - i * 0.175, -0.4, barn); q.rotation.z = -s * 0.5; } } add(bake(barn), 0.2, 0, -0.1);
    const mary = add(folk('#86543a', '#3f7fc0', { hair: 'scarf', scarf: '#dcecff', size: 0.68 }), -0.35, 0, 0.1, 0.45), joe = add(folk('#6b4129', '#a8693f', { hair: 'scarf', scarf: '#e8d3a8', beard: '#2a1810', size: 0.76 }), 0.95, 0, 0, -0.45);
    const crib = new T.Group(); for (const s of [-1, 1]) { const a = box(0.56, 0.07, 0.3, '#8f5633', 0, 0.32, s * 0.12, crib); a.rotation.x = s * 0.7; const b = box(0.06, 0.5, 0.06, '#7a4527', s * 0.2, 0.2, 0, crib); b.rotation.x = 0.4; } for (let i = 0; i < 8; i++) ball(0.09, '#ffd96b', -0.21 + i * 0.06, 0.4, (i % 3 - 1) * 0.09, crib); mesh(new T.CapsuleGeometry(0.085, 0.2, 6, 12), '#ffffff', 0.03, 0.48, 0.02, crib).rotation.z = Math.PI / 2; ball(0.09, '#86543a', -0.16, 0.51, 0.02, crib); add(bake(crib), 0.32, 0, 0.6);
    const beasts = [add(sheep(), -1.05, 0, -0.45, 0.8), add(sheep(), 1.75, 0, -0.65, -0.9)], shine = add(star(0.26, '#8f97c9'), 0.2, 2.86, -0.85), beam = mesh(new T.ConeGeometry(0.75, 2.5, 24, 1, true), new T.MeshBasicMaterial({ color: '#fff3b8', transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide })), wise = [['#5f3a26', '#7b2d8b', -2.75, 0.15, 0.9], ['#86543a', '#1f7a55', -2.15, -0.45, 0.7], ['#4f3222', '#c9302c', 2.6, 0.2, -0.8]].map(([s, c, x, z, r]) => add(folk(s, c, { crown: '#ffd23c', beard: '#efeae4', size: 0.74 }), x, 0, z, r)); beam.castShadow = false; add(beam, 0.28, 1.55, 0.05); for (const o of [shine, beam]) o.castShadow = false;
    const gifts = [['#ffd23c', '#e8344e'], ['#e84a7f', '#ffffff'], ['#35b56a', '#ffd23c']].map(([a, b], i) => { const q = new T.Group(); box(0.32, 0.26, 0.32, a, 0, 0.13, 0, q, 0.02); box(0.34, 0.06, 0.34, b, 0, 0.27, 0, q, 0.02); ball(0.05, b, 0, 0.33, 0, q); return add(bake(q), [-2.2, -1.35, 1.75][i], 0, [1.05, 0.95, 1.05][i]); });
    k.loop((dt, t) => { shine.rotation.y = Math.sin(t) * 0.5; });
    return { page: 'night', ground: '#6a7a58', poster: [barn, mary, joe, crib, ...beasts, shine, beam], steps: [
      [async () => { k.pop(barn); beasts.forEach((b, i) => k.pop(b, 0.3 + i * 0.1)); mary.position.x = -3; joe.position.x = -2.5; mary.visible = joe.visible = true; mary.walk = joe.walk = 1; mary.rotation.y = joe.rotation.y = 1.5; k.go(joe, [0.95, 0, 0], 2.6); await k.go(mary, [-0.35, 0, 0.1], 2.6); mary.walk = joe.walk = 0; mary.rotation.y = 0.45; joe.rotation.y = -0.45; }],
      [async () => { await k.pop(crib); await k.pop(shine); await k.tapAll([shine], async () => { shine.material.color.set('#ffe066'); k.sfx.lights(); k.pop(beam); await k.tween(0.8, u => { shine.scale.setScalar(1 + u * 0.7); }); mary.act = joe.act = 'pray'; }); }, 'tap'],
      [async () => { wise.forEach((w, i) => k.pop(w, i * 0.2)); gifts.forEach((q, i) => k.pop(q, 0.4 + i * 0.15)); await k.wait(0.9); await k.tapAll(gifts, async (q, i, n) => { k.word(['Gold', 'Frankincense', 'Myrrh'][i], q, 1.6); k.sfx.bead(); await k.go(q, [[-0.3, 0.32, 0.86][i], 0, 1.12], 0.8, 0.7); }); }, 'tap'],
      [async () => { wise.forEach(w => { w.act = 'pray'; }); k.sfx.lights(); await k.wait(0.9); k.sfx.good(); }],
    ] };
  },
  bread(k) {
    const { add } = k, lord = add(jesus(0.86), -2.25, 0, -0.35, 0.5), boy = add(folk('#7d4c33', '#ff8a1f', { size: 0.6 }), -1.25, 0, 0.05, 0.4), bag = add(basket(null), -0.15, 0, 0.8), cloth = ['#4f8f7a', '#c9824f', '#7b2d8b', '#2b9fc4', '#d8322c', '#e8b45c', '#5a4fcf', '#8fbf5a', '#e84a7f'], skins = ['#7d4c33', '#5c3a28', '#86543a', '#6b4129']; bag.scale.setScalar(1.7);
    const crowd = cloth.map((c, i) => { const p = add(folk(skins[i % 4], c, { size: 0.5, ...(i % 3 === 1 ? { hair: 'scarf', scarf: '#f3e3c8' } : i % 3 === 2 ? { hair: 'long' } : {}) }), 0.35 + (i % 5) * 0.62 + (i > 4 ? 0.3 : 0), 0.04, i > 4 ? -0.35 : -0.95, -0.5); p.sit(); return p; });
    const bits = [...Array.from({ length: 5 }, loaf), food('eja'), food('eja')].map((f, i) => { const p = new T.Group(); p.add(f); if (i > 4) f.scale.setScalar(1.15); return add(p, -2.75 + i * 0.42 + (i > 4 ? 0.35 : 0), 0.02, i > 4 ? 0.62 : 1.02 - (i % 2) * 0.08); }), more = Array.from({ length: 14 }, () => add(loaf(), -0.15, 0.4, 0.8)), over = Array.from({ length: 12 }, (_, i) => { const b = basket(); b.scale.setScalar(1.15); return add(b, -2.7 + (i % 12) * 0.49, 0, 1.12 - (i % 2) * 0.16); });
    return { page: 'day', ground: '#8fbf5a', poster: [lord, boy, bag, ...crowd, ...bits], steps: [
      [async () => { k.pop(lord); lord.wave = 1; crowd.forEach((p, i) => k.pop(p, 0.2 + i * 0.08)); await k.wait(1.6); lord.wave = 0; }],
      [async () => { k.pop(boy); boy.wave = 1; k.pop(bag, 0.2); bits.forEach((b, i) => k.pop(b, 0.3 + i * 0.07)); await k.wait(0.9); await k.tapAll(bits, async (b, i, n) => { k.count(n, b); k.sfx.seed(n); await k.go(b, [-0.15, 0.3, 0.8], 0.55, 0.8, 0.6); if (n < 5) b.visible = false; else b.position.set(-0.15 + (n - 6) * 0.12, 0.3, 0.8); }); boy.wave = 0; }, 'tap'],
      [async () => { lord.act = 'pray'; await k.wait(1.2); k.sfx.lights(); more.forEach((m, i) => { const p = crowd[i % 9]; k.wait(i * 0.13).then(() => { m.visible = true; k.sfx.seed(i); return k.go(m, [p.position.x + (i > 8 ? 0.16 : -0.12), 0.1, p.position.z + 0.32], 0.8, 1); }); }); await k.wait(2.4); lord.act = 'cheer'; }],
      [async () => { lord.act = null; bits.forEach(b => { b.visible = false; }); bag.visible = false; over.forEach((b, i) => k.pop(b, i * 0.14).then(() => k.sfx.seed(i))); await k.wait(1.9); crowd.forEach(p => { p.act = 'cheer'; }); boy.act = 'cheer'; k.sfx.good(); }],
    ] };
  },
  storm(k) {
    const { add } = k, sea = water(k, 0.16), wet = rain(k), boat = hull(3.3, 0.62, 1, '#b87340', '#7a4527'); tube(0.05, 0.06, 2.1, '#7a4527', 0.3, 1.5, -0.1, boat, 10); const sail = mesh(new T.PlaneGeometry(1.35, 1.25, 8, 1), new T.MeshLambertMaterial({ color: '#fff6e0', side: T.DoubleSide }), 0.32, 1.85, -0.04, boat), sp = sail.geometry.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, 0.24 * Math.cos(sp.getX(i) * 2)); sail.geometry.computeVertexNormals(); box(1.5, 0.05, 0.05, '#7a4527', 0.32, 2.48, -0.06, boat); box(0.95, 0.12, 0.8, '#8f5633', -1.12, 0.72, 0, boat); box(0.36, 0.13, 0.42, '#e8344e', -1.42, 0.84, 0, boat, 0.05); bake(boat); add(boat, 0, 0, 0);
    const lord = jesus(0.7), pals = [['#6b4129', '#4f8f7a', 0.05], ['#5c3a28', '#c9824f', 0.72], ['#86543a', '#3f7fc0', 1.32]].map(([s, c, x], i) => { const p = folk(s, c, { size: 0.62, hair: i % 2 ? 'scarf' : 'low', scarf: '#e8d3a8', beard: i ? '#2a1810' : undefined }); p.position.set(x, 0.45, 0.3); p.rotation.y = 0.2 - i * 0.3; boat.add(p); return p; }); boat.add(lord); k.people.push(lord, ...pals); const lie = u => { lord.rotation.set(0, 0, u * 1.5); lord.position.set(-1.12 + u * 0.38, 0.78 + u * 0.1, 0.1); }; lie(1);
    const clouds = [-1.7, 0.2, 2].map(x => add(puffs('#5d6b7c'), x, 2.85, -0.6)), sun = add(mesh(new T.SphereGeometry(0.36, 22, 16), new T.MeshBasicMaterial({ color: '#ffd23c' }), 0, 0, 0), -2.3, 2.6, -0.9);
    k.loop((dt, t) => { boat.position.y = 0.02 + Math.sin(t * 2.2) * sea.wild * 0.9; boat.rotation.z = Math.sin(t * 1.7) * sea.wild * 0.75; });
    return { page: 'day', ground: '#2f7fb5', water: true, poster: [boat, sea], posterPage: 'storm', steps: [
      [async () => { sea.visible = true; await k.pop(boat); k.word('Zzz…', lord, 2.5); }],
      [async () => { k.page('storm'); clouds.forEach((c, i) => k.pop(c, i * 0.12)); wet.visible = true; k.sfx.rain(); k.tween(1.4, u => { sea.wild = 0.04 + u * 0.24; }); pals.forEach(p => { p.act = 'cheer'; }); await k.wait(1.2); await k.tapAll([lord], async () => { await k.tween(0.8, u => lie(1 - u)); k.sfx.good(); }); }, 'tap'],
      [async () => { lord.act = 'cheer'; await k.wait(1.6); wet.visible = false; k.sfx.lights(); await k.tween(1.6, u => { sea.wild = 0.28 * (1 - u) + 0.012; }); pals.forEach(p => { p.act = null; }); }],
      [async () => { k.page('clear'); lord.act = null; lord.wave = 1; clouds.forEach((c, i) => { c.tint.color.set('#ffffff'); c.tint.emissive.set('#ffffff'); k.go(c, [[-3, 0.9, 3][i], 3, -0.9], 1.2); }); await k.pop(sun); pals.forEach(p => { p.act = 'cheer'; }); k.sfx.good(); }],
    ] };
  },
};
