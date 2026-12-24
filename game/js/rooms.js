// The inside of the church and of the school. Each room stands where the street is, and only one of them is ever shown.
// Walls only show their inner side, so the camera can look in from behind them like a doll's house.
import * as T from '../lib/three.module.js';
import { mesh, box, ball, tube, bake, canvasTex, ankara, person, doorway, glass, uniform } from './models.js';

const V = (x, y, z) => new T.Vector3(x, y, z), lam = map => new T.MeshLambertMaterial({ map });
export function shell(g, { w, front, back, h, wall, floor, half, dh, round }) {
  const plane = (a, b, m, x, y, z, ry = 0) => { const o = mesh(new T.PlaneGeometry(a, b), m, x, y, z, g); o.rotation.y = ry; o.castShadow = false; return o; }, d = front - back, mid = (front + back) / 2;
  const f = plane(w, d, floor, 0, 0, mid); f.rotation.x = -Math.PI / 2;
  plane(w, h, wall(w / 2), 0, h / 2, back); plane(d, h, wall(d / 2), -w / 2, h / 2, mid, Math.PI / 2); plane(d, h, wall(d / 2), w / 2, h / 2, mid, -Math.PI / 2);
  const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-half, 0); s.lineTo(-half, dh); if (round) s.absarc(0, dh, half, Math.PI, 0, true); else s.lineTo(half, dh); s.lineTo(half, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
  const e = mesh(new T.ShapeGeometry(s, 20), '#f3e3c8', 0, 0, front, g); e.rotation.y = Math.PI; e.castShadow = false; e.material = new T.MeshLambertMaterial({ color: '#f3e3c8' });
  const yard = plane(60, 60, '#e2b98a', 0, -0.06, mid); yard.rotation.x = -Math.PI / 2;
}
export const wainscot = (top, low, line) => n => lam(canvasTex(64, 256, g => { g.fillStyle = top; g.fillRect(0, 0, 64, 256); g.fillStyle = low; g.fillRect(0, 196, 64, 60); g.fillStyle = line; g.fillRect(0, 192, 64, 6); g.fillRect(0, 250, 64, 6); g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(31, 198, 2, 52); }, [n, 1]));
export const boards = (a, b, nx, nz) => lam(canvasTex(128, 128, g => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 32, 0, 32, 128); g.fillStyle = 'rgba(60,30,10,.22)'; g.fillRect(i * 32, 0, 1.5, 128); g.fillRect(i * 32, i % 2 ? 40 : 100, 32, 1.5); } }, [nx, nz]));
const put = (R, p, x, z, ry = 0, y = 0) => { p.position.set(x, y, z); p.rotation.y = ry; R.g.add(p); R.people.push(p); return p; };
const flowers = (g, x, y, z) => { tube(0.24, 0.17, 0.4, '#c9824f', x, y + 0.2, z, g); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.07 + (i % 4) * 0.07; ball(0.12, '#3f8f45', x + Math.cos(a) * r, y + 0.5, z + Math.sin(a) * r, g); ball(0.085, ['#ffffff', '#ff5d73', '#ffd23c'][i % 3], x + Math.cos(a) * r * 1.2, y + 0.66 + (i % 3) * 0.07, z + Math.sin(a) * r * 1.2, g); } };

/* ---------- church ---------- */
export function churchRoom() {
  const g = new T.Group(), R = { id: 'church', g, solids: [], people: [], seats: [], min: [-5.9, -3.7], max: [5.9, 7.7], entry: V(0, 0, 8), inside: V(0, 0, 5.6) }, S = new T.Group(); g.add(S);
  shell(g, { w: 13, front: 8, back: -9, h: 6.6, wall: wainscot('#fff3df', '#c98d5c', '#8f5633'), floor: boards('#c98d5c', '#bf8250', 6, 4), half: 0.95, dh: 2.3, round: true });
  R.doors = doorway(g, 0, 8, 0.95, 2.3, '#8f4a2a', '#fff6e6', true);
  box(2, 0.03, 12.6, '#a83240', 0, 0.015, 1.6, S); for (const x of [-0.9, 0.9]) box(0.07, 0.034, 12.6, '#ffd23c', x, 0.017, 1.6, S);
  /* stage, cross and drapes */
  box(12.98, 0.3, 4.4, '#a8693f', 0, 0.15, -6.8, S); box(12.98, 0.05, 4.44, '#8f5633', 0, 0.3, -6.8, S); box(4, 0.15, 0.5, '#a8693f', 0, 0.075, -4.4, S);
  for (let i = 0; i < 14; i++) { const x = (i < 7 ? -5.9 + i * 0.42 : 5.9 - (i - 7) * 0.42); tube(0.22, 0.24, 5.4, i % 2 ? '#7b2d8b' : '#8f3fa0', x, 3, -8.8, S, 12); } box(12.6, 0.4, 0.3, '#ffd23c', 0, 5.8, -8.75, S);
  box(0.3, 3.1, 0.18, '#7a4527', 0, 4, -8.8, S); box(1.9, 0.3, 0.18, '#7a4527', 0, 4.5, -8.8, S);
  const halo = mesh(new T.PlaneGeometry(5, 5), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(128, 128, c => { const r = c.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(255,226,150,.95)'); r.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); }) }), 0, 4.1, -8.95, g); halo.castShadow = false;
  box(0.9, 1.05, 0.5, '#8f5633', -4.6, 0.85, -5.6, S, 0.04); const lid = box(1.05, 0.08, 0.7, '#7a4527', -4.6, 1.42, -5.55, S); lid.rotation.x = 0.3; box(0.1, 0.5, 0.03, '#ffd23c', -4.6, 0.9, -5.34, S); box(0.34, 0.1, 0.03, '#ffd23c', -4.6, 1, -5.34, S);
  flowers(S, -5.9, 0.3, -5.1); flowers(S, 5.9, 0.3, -5.1);
  /* benches: three rows on each side */
  R.rows = [-1.5, 0.9, 3.3];
  for (const z of R.rows) for (const s of [-1, 1]) {
    const x = s * 3.35; box(4.2, 0.09, 0.62, '#b87340', x, 0.38, z, S, 0.02); box(4.2, 0.62, 0.09, '#a8693f', x, 0.76, z + 0.33, S, 0.02); box(4.2, 0.1, 0.13, '#8f5633', x, 1.1, z + 0.33, S, 0.03);
    for (const k of [-2.05, 2.05]) box(0.1, 1.05, 0.74, '#8f5633', x + k, 0.52, z + 0.03, S, 0.03); box(4, 0.05, 0.54, '#a83240', x, 0.44, z, S, 0.02);
    for (let i = 0; i < 4; i++) R.seats.push({ x: s * (1.75 + i * 1.05), z, y: 0.09, taken: false }); for (let i = 0; i < 6; i++) R.solids.push({ x: s * (1.55 + i * 0.75), z: z + 0.05, r: 0.5 });
  }
  /* coloured windows, with their light on the floor */
  ['fish', 'dove', 'heart'].forEach((k, i) => { const map = glass(k), m = new T.MeshBasicMaterial({ map, transparent: true, side: T.DoubleSide }), spill = new T.MeshBasicMaterial({ map, transparent: true, opacity: 0.2, depthWrite: false }); for (const s of [-1, 1]) { const w = mesh(new T.PlaneGeometry(1.5, 3), m, s * 6.44, 3.35, -2.6 + i * 3.6, g); w.rotation.y = -s * Math.PI / 2; w.castShadow = false; const f = mesh(new T.PlaneGeometry(1.5, 3), spill, s * 4.6, 0.02 + i * 0.002, -2.4 + i * 3.6, g); f.rotation.set(-Math.PI / 2, 0, -s * Math.PI / 2); f.castShadow = f.receiveShadow = false; } });
  const lampMat = new T.MeshBasicMaterial({ color: '#ffe6a8' }); for (const x of [-3.4, 3.4]) for (const z of [-3.4, 2.2]) { tube(0.02, 0.02, 1.4, '#5a3a28', x, 5.9, z, S, 6); mesh(new T.SphereGeometry(0.26, 18, 12), lampMat, x, 5.1, z, g).castShadow = false; }
  /* a keyboard and two drums that she can tap */
  const keys = new T.Group(); keys.position.set(4.3, 0.32, -5.5); keys.rotation.y = -0.35; g.add(keys); box(1.9, 0.16, 0.6, '#26323a', 0, 0.86, 0, keys, 0.04); for (let i = 0; i < 12; i++) box(0.125, 0.05, 0.36, '#fffdf6', -0.77 + i * 0.14, 0.95, 0.08, keys, 0.01); for (const i of [0, 1, 3, 4, 5, 7, 8, 10]) box(0.07, 0.05, 0.2, '#17130f', -0.7 + i * 0.14, 0.98, 0, keys); for (const s of [-1, 1]) { const l = box(0.07, 1.05, 0.07, '#5c5f63', 0, 0.42, 0, keys); l.rotation.z = s * 0.85; } bake(keys); R.keys = keys;
  R.drums = [[5.4, -7.1, 0.34, '#e8344e'], [4.4, -7.4, 0.28, '#2b9fc4']].map(([x, z, r, c]) => { const d = new T.Group(); d.position.set(x, 0.32, z); g.add(d); tube(r, r * 0.72, 0.95, c, 0, 0.48, 0, d, 22); tube(r * 1.04, r * 1.04, 0.09, '#ffd23c', 0, 0.9, 0, d, 22); tube(r * 0.96, r * 0.96, 0.03, '#fff6e6', 0, 0.96, 0, d, 22); return bake(d); });
  bake(S);
  /* people */
  R.grace = put(R, person({ skin: '#6b4129', cloth: ankara(['#2b9fc4', '#ffffff', '#ffd23c'], 1), hair: 'gele', gele: '#ffd23c', beads: '#ffffff', shoes: '#ffffff', size: 1.3 }), -2.9, -5, 0.35, 0.32);
  const kids = [[{ skin: '#86543a', cloth: ankara(['#ff8a1f', '#ffffff', '#2b4c9b'], 0), hair: 'puffs', ribbon: '#ffffff' }, 5], [{ skin: '#5c3a28', cloth: '#ffffff', trousers: '#2b3a5c', hair: 'low' }, 6], [{ skin: '#7d4c33', cloth: ankara(['#1f8a70', '#ffd23c', '#ffffff'], 2), hair: 'bun' }, 10], [{ skin: '#6b4129', cloth: ankara(['#e84a7f', '#ffffff', '#5a2a9c'], 1), trousers: '#17130f', hair: 'low' }, 13], [{ skin: '#4f3222', cloth: '#ffd23c', hair: 'puffs', ribbon: '#2b9fc4' }, 20]];
  R.kids = kids.map(([o, i], n) => { const s = R.seats[i]; s.taken = true; const p = put(R, person({ ...o, size: 0.88 + n * 0.03 }), s.x, s.z, Math.PI, s.y); p.sit(); p.beat = n * 1.7; return p; });
  R.solids.push({ x: -4.6, z: -4.4, r: 0.4 }); R.stage = V(0, 0.32, -6.5);
  return R;
}

/* ---------- school ---------- */
export function schoolRoom() {
  const g = new T.Group(), R = { id: 'school', g, solids: [], people: [], seats: [], min: [-6.5, -6.6], max: [6.5, 7.7], entry: V(0, 0, 8), inside: V(0, 0, 5.4) }, S = new T.Group(); g.add(S);
  const solid = (x, z, r) => R.solids.push({ x, z, r }), flat = (w, h, m, x, y, z, ry = 0) => { const o = mesh(new T.PlaneGeometry(w, h), m, x, y, z, g); o.rotation.y = ry; o.castShadow = false; return o; };
  shell(g, { w: 14, front: 8, back: -8, h: 5.4, wall: wainscot('#fff6da', '#7cc4b8', '#ffffff'), floor: boards('#e3c08d', '#dab47e', 7, 4), half: 1.05, dh: 2.75 });
  R.doors = doorway(g, 0, 8, 1.05, 2.75, '#1f8a70', '#ffffff');
  /* chalkboard: board(draw) puts a new picture on it */
  box(6.5, 2.7, 0.14, '#a8693f', 0, 2.65, -7.95, S, 0.03); box(6.3, 0.09, 0.3, '#a8693f', 0, 1.3, -7.8, S); for (const [x, c] of [[-1, '#ffffff'], [-0.7, '#ffd23c'], [1.2, '#ff9ec2']]) box(0.22, 0.05, 0.05, c, x, 1.37, -7.72, S);
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 410; const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; flat(6.2, 2.45, lam(tex), 0, 2.65, -7.86);
  R.board = draw => { const c = cv.getContext('2d'); c.fillStyle = '#2c5a4c'; c.fillRect(0, 0, 1024, 410); c.fillStyle = 'rgba(255,255,255,.035)'; for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse((i * 389) % 1024, (i * 173) % 410, 120, 26, -0.3, 0, 7); c.fill(); } c.fillStyle = c.strokeStyle = '#fffdf2'; c.textAlign = 'center'; c.textBaseline = 'middle'; draw(c, 1024, 410); tex.needsUpdate = true; };
  R.board(c => { c.font = '700 112px Andika'; c.fillText('Ẹ káàbọ̀!', 512, 150); c.font = '400 64px Andika'; c.fillText('Welcome to class', 512, 290); });
  /* windows, posters and a line of letters */
  const win = lam(canvasTex(256, 192, c => { c.fillStyle = '#8fd0ea'; c.fillRect(0, 0, 256, 192); c.fillStyle = '#ffffff'; for (const [x, y, r] of [[60, 60, 20], [84, 54, 26], [110, 62, 18], [190, 90, 16], [208, 86, 20]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.fillStyle = '#5fb75a'; c.beginPath(); c.ellipse(70, 200, 110, 54, 0, 0, 7); c.ellipse(200, 204, 90, 46, 0, 0, 7); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 12; c.strokeRect(0, 0, 256, 192); c.lineWidth = 8; c.beginPath(); c.moveTo(128, 0); c.lineTo(128, 192); c.moveTo(0, 96); c.lineTo(256, 96); c.stroke(); })); win.emissive.set('#ffffff'); win.emissiveMap = win.map; win.emissiveIntensity = 0.35;
  for (const s of [-1, 1]) for (const z of [-3.8, 1.4]) flat(2.6, 1.9, win, s * 6.95, 3, z, -s * Math.PI / 2);
  const poster = (bg, draw) => lam(canvasTex(192, 256, c => { c.fillStyle = bg; c.fillRect(0, 0, 192, 256); c.strokeStyle = '#ffffff'; c.lineWidth = 10; c.strokeRect(5, 5, 182, 246); c.textAlign = 'center'; c.fillStyle = '#17130f'; draw(c); }));
  const word = (big, small, art) => c => { c.font = '700 44px Andika'; c.fillText(big, 96, 190); c.font = '400 26px Andika'; c.fillText(small, 96, 226); art(c); };
  flat(1.25, 1.67, poster('#ffd23c', word('ọ̀rẹ́', 'friend', c => { for (const [x, k] of [[68, '#7d4c33'], [124, '#5c3a28']]) { c.fillStyle = k; c.beginPath(); c.arc(x, 88, 34, 0, 7); c.fill(); c.strokeStyle = '#17130f'; c.lineWidth = 5; c.beginPath(); c.arc(x, 92, 16, 0.3, 2.85); c.stroke(); c.fillStyle = '#17130f'; for (const d of [-12, 12]) { c.beginPath(); c.arc(x + d, 80, 4, 0, 7); c.fill(); } } })), -4.6, 2.75, -7.95);
  flat(1.25, 1.67, poster('#ff9ec2', word('ìwé', 'book', c => { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(96, 62); c.quadraticCurveTo(60, 40, 28, 58); c.lineTo(28, 128); c.quadraticCurveTo(60, 110, 96, 132); c.quadraticCurveTo(132, 110, 164, 128); c.lineTo(164, 58); c.quadraticCurveTo(132, 40, 96, 62); c.fill(); c.strokeStyle = '#7b2d5c'; c.lineWidth = 5; c.stroke(); c.beginPath(); c.moveTo(96, 62); c.lineTo(96, 132); c.stroke(); })), 4.6, 2.75, -7.95);
  const line = lam(canvasTex(1024, 64, c => { [...'1234567890'].forEach((n, i) => { c.fillStyle = ['#e8344e', '#ff8a1f', '#ffd23c', '#35b56a', '#2b9fc4'][i % 5]; c.fillRect(i * 102.4, 0, 102.4, 64); c.fillStyle = i % 5 === 2 ? '#17130f' : '#ffffff'; c.font = '700 46px Andika'; c.textAlign = 'center'; c.fillText(n === '0' ? '10' : n, i * 102.4 + 51, 48); }); })); flat(9, 0.56, line, 0, 4.55, -7.95);
  /* desks and chairs */
  R.desks = [];
  for (const z of [-3, -0.5]) for (const x of [-3.3, 0, 3.3]) {
    box(1.55, 0.09, 0.75, '#d99a5b', x, 0.72, z, S, 0.03); for (const a of [-0.68, 0.68]) for (const b of [-0.28, 0.28]) tube(0.035, 0.035, 0.7, '#5c5f63', x + a, 0.35, z + b, S, 8); box(0.42, 0.04, 0.3, ['#e8344e', '#2b9fc4', '#35b56a'][(x + 3.3) / 3.3 | 0], x - 0.3, 0.785, z, S, 0.01); const p = tube(0.018, 0.018, 0.3, '#ffd23c', x + 0.25, 0.785, z, S, 8); p.rotation.set(Math.PI / 2, 0, 0.6);
    const c = z + 0.82; box(0.62, 0.07, 0.55, '#2b6cb0', x, 0.38, c, S, 0.03); box(0.62, 0.4, 0.07, '#2b6cb0', x, 0.78, c + 0.27, S, 0.03); for (const a of [-0.25, 0.25]) for (const b of [-0.2, 0.24]) tube(0.028, 0.028, 0.38, '#5c5f63', x + a, 0.19, c + b, S, 8);
    R.seats.push({ x, z: c, y: 0.04, taken: false }); solid(x - 0.45, z, 0.42); solid(x + 0.45, z, 0.42); solid(x, c + 0.05, 0.38);
  }
  /* teacher's desk, shelf, cupboard, toy box, plant and the round table: five of these are hiding places */
  box(2.3, 1, 0.9, '#a8693f', 4.3, 0.5, -5.7, S, 0.03); box(2.5, 0.1, 1.05, '#8f5633', 4.3, 1.04, -5.7, S, 0.03); for (const [i, c] of ['#e8344e', '#ffd23c', '#2b9fc4'].entries()) box(0.62, 0.11, 0.45, c, 3.7 + i * 0.03, 1.15 + i * 0.11, -5.7, S, 0.02); tube(0.13, 0.18, 0.1, '#5a3a28', 5, 1.14, -5.7, S); ball(0.28, '#3f9fd6', 5, 1.5, -5.7, S); ball(0.2, '#5fb75a', 5.08, 1.56, -5.56, S); ball(0.13, '#5fb75a', 4.84, 1.42, -5.55, S); for (const x of [3.5, 4.3, 5.1]) solid(x, -5.7, 0.55);
  box(1.1, 2.3, 1.5, '#ff8a1f', -6.4, 1.15, -4.4, S, 0.04); box(0.05, 2, 0.05, '#17130f', -5.83, 1.15, -4.4, S); for (const k of [-0.12, 0.12]) ball(0.05, '#ffd23c', -5.81, 1.2, -4.4 + k, S); solid(-6.4, -4.4, 0.95);
  box(0.7, 1.7, 2.6, '#c9824f', -6.6, 0.85, 0.2, S, 0.03); for (let r = 0; r < 3; r++) { box(0.08, 0.44, 2.4, '#5b3524', -6.24, 0.36 + r * 0.52, 0.2, S); for (let i = 0; i < 11; i++) box(0.3, 0.3 + (i * 7 % 4) * 0.03, 0.15, ['#e8344e', '#ffd23c', '#2b9fc4', '#35b56a', '#8a5ad8', '#ff9ec2'][(i * 5 + r) % 6], -6.2, 0.32 + r * 0.52, -0.9 + i * 0.21, S, 0.01); } for (const z of [-0.8, 0.2, 1.2]) solid(-6.6, z, 0.75);
  box(1.9, 0.95, 1.1, '#e84a7f', 5.6, 0.475, 5.4, S, 0.05); box(2, 0.12, 1.2, '#ffd23c', 5.6, 0.97, 5.4, S, 0.03); ball(0.32, '#ffffff', 5.2, 1.34, 5.4, S); for (let i = 0; i < 6; i++) ball(0.1, '#17130f', 5.2 + Math.cos(i * 1.05) * 0.24, 1.36 + Math.sin(i * 2.1) * 0.14, 5.4 + Math.sin(i * 1.05) * 0.24, S); for (const x of [5, 5.6, 6.2]) solid(x, 5.4, 0.6);
  tube(0.55, 0.4, 0.85, '#2b9fc4', -5.6, 0.42, 5.6, S, 22); for (let i = 0; i < 15; i++) { const a = i * 2.4, l = ball(0.42, i % 2 ? '#3f8f45' : '#58ad54', -5.6 + Math.cos(a) * 0.45, 1.25 + (i % 5) * 0.24, 5.6 + Math.sin(a) * 0.45, S); l.scale.set(0.9, 0.55, 0.6); l.rotation.set(0, -a, 0.5); } solid(-5.6, 5.6, 0.75);
  tube(1.25, 1.25, 0.1, '#ffffff', 4.1, 0.62, 2.7, S, 34); tube(1.27, 1.27, 0.05, '#2b9fc4', 4.1, 0.585, 2.7, S, 34); tube(0.14, 0.2, 0.6, '#5c5f63', 4.1, 0.3, 2.7, S); solid(4.1, 2.7, 1.2); R.table = V(4.1, 0.67, 2.7);
  const rug = mesh(new T.CircleGeometry(1.9, 40), '#8a5ad8', -2.7, 0.012, 3.7, S); rug.rotation.x = -Math.PI / 2; const rug2 = mesh(new T.CircleGeometry(1.4, 40), '#c9b2f2', -2.7, 0.02, 3.7, S); rug2.rotation.x = -Math.PI / 2;
  const lampMat = new T.MeshBasicMaterial({ color: '#fff6d8' }); for (const x of [-3.5, 3.5]) mesh(new T.BoxGeometry(2.2, 0.1, 0.5), lampMat, x, 5.2, -1.5, g).castShadow = false;
  bake(S);
  R.hides = [{ x: 4.3, z: -6.7, look: [4.3, -5.7] }, { x: -6.1, z: -5.7, look: [-6.4, -4.4] }, { x: 5.6, z: 4.35, look: [5.6, 5.4] }, { x: -5.7, z: 4.6, look: [-5.6, 5.6] }, { x: -6.1, z: 2.1, look: [-6.6, 0.8] }];
  /* people */
  const cloth = uniform(), boy = { cloth, trousers: '#1f3f6b', hair: 'low', shoes: '#ffffff' }, girl = { cloth, shoes: '#ffffff' };
  R.bello = put(R, person({ skin: '#6b4129', cloth: ankara(['#5a2a9c', '#ffd23c', '#ff7ab8'], 2), hair: 'bun', glasses: '#17130f', beads: '#ffd23c', shoes: '#5a2a4e', size: 1.32 }), -4.2, -6, 0.4);
  R.friends = {
    kemi: put(R, person({ ...girl, skin: '#86543a', hair: 'bun', beads: '#ff5d73', size: 0.98 }), -2.7, 3.4, 0.3), tobi: put(R, person({ ...boy, skin: '#5c3a28', size: 1.02 }), 1.9, 5.1, -0.5),
    zainab: put(R, person({ ...girl, skin: '#a0704c', hair: 'scarf', scarf: '#ffffff', size: 0.96 }), 4.1, 1.05, 0), chidi: put(R, person({ ...boy, skin: '#6b4129', glasses: '#17130f', size: 0.99 }), -4.9, 0.9, 1.1),
  };
  R.kids = [[{ ...boy, skin: '#7d4c33' }, 0], [{ ...girl, skin: '#4f3222', hair: 'puffs', ribbon: '#ffffff' }, 5], [{ ...girl, skin: '#86543a', hair: 'puffs', ribbon: '#2b6cb0' }, 2]].map(([o, i], n) => { const s = R.seats[i]; s.taken = true; const p = put(R, person({ ...o, size: 0.92 }), s.x, s.z, Math.PI, s.y); p.sit(); p.beat = n * 2.1; return p; });
  return R;
}
