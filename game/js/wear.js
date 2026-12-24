// Presents she can wear. Each one is a small model that sits on the head or on the body of a person.
import * as T from '../lib/three.module.js';
import { mesh, box, ball, tube, bake } from './models.js';

export const PART = { santa: 'head', antlers: 'head', star: 'head', muffs: 'head', scarf: 'body', wings: 'body' };
export function starShape(r, deep = 0.06) { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? r * 0.46 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return new T.ExtrudeGeometry(s, { depth: deep, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 }).translate(0, 0, -deep / 2); }
const MAKE = {
  santa(g) {
    const rim = mesh(new T.TorusGeometry(0.33, 0.07, 10, 28), '#ffffff', 0, 0.42, -0.03, g); rim.rotation.x = Math.PI / 2 - 0.16;
    const a = tube(0.19, 0.33, 0.3, '#d8322c', 0, 0.57, -0.05, g, 24), b = tube(0.08, 0.19, 0.24, '#d8322c', 0.07, 0.79, -0.09, g, 20), c = tube(0.045, 0.085, 0.2, '#c9302c', 0.21, 0.88, -0.1, g, 16); a.rotation.x = -0.12; b.rotation.z = -0.35; c.rotation.z = -1.35; ball(0.085, '#ffffff', 0.33, 0.87, -0.1, g);
  },
  antlers(g) {
    const band = mesh(new T.TorusGeometry(0.385, 0.03, 8, 28, Math.PI), '#d8322c', 0, 0.2, -0.02, g); band.scale.y = 1.02; ball(0.062, '#e8344e', 0, 0.158, 0.36, g);
    for (const s of [-1, 1]) { const h = (l, x, y, r) => { const m = mesh(new T.CapsuleGeometry(0.033, l, 4, 8), '#8a5a3c', s * x, y, -0.02, g); m.rotation.z = -s * r; }; h(0.34, 0.24, 0.74, 0.38); h(0.15, 0.37, 0.78, 1.05); h(0.13, 0.27, 0.92, -0.35); const e = ball(0.075, '#a8703f', s * 0.33, 0.53, 0, g); e.scale.set(1.3, 0.6, 0.6); }
  },
  star(g) {
    const r = mesh(new T.TorusGeometry(0.36, 0.035, 8, 30), '#ffd23c', 0, 0.4, 0, g); r.rotation.x = Math.PI / 2 - 0.14; mesh(starShape(0.17, 0.04), '#ffd23c', 0, 0.55, 0.33, g).rotation.x = -0.2;
    for (const s of [-1, 1]) { mesh(starShape(0.1, 0.03), '#fff1a8', s * 0.24, 0.48, 0.25, g).rotation.y = s * 0.7; ball(0.035, '#e8344e', s * 0.12, 0.43, 0.345, g); }
  },
  muffs(g) {
    const b = mesh(new T.TorusGeometry(0.41, 0.028, 8, 30, Math.PI), '#ffffff', 0, 0.17, -0.02, g); b.scale.y = 1.06;
    for (const s of [-1, 1]) { ball(0.13, '#ff9ec2', s * 0.4, 0.17, -0.01, g).scale.x = 0.7; for (let i = 0; i < 7; i++) ball(0.055, '#ffb8d2', s * 0.45, 0.17 + Math.cos(i * 0.9) * 0.09, Math.sin(i * 0.9) * 0.09, g); }
  },
  scarf(g) {
    const r = mesh(new T.TorusGeometry(0.19, 0.075, 10, 26), '#d8322c', 0, 0.95, 0.01, g); r.rotation.x = Math.PI / 2 - 0.12; r.scale.z = 1.15;
    const a = box(0.13, 0.42, 0.05, '#d8322c', 0.12, 0.74, 0.25, g, 0.02); a.rotation.set(-0.16, 0, 0.12); for (const y of [0.88, 0.74, 0.6]) { const q = box(0.135, 0.05, 0.056, '#ffffff', 0.12 + (0.74 - y) * 0.12, y, 0.25 + (0.74 - y) * 0.16, g); q.rotation.set(-0.16, 0, 0.12); }
  },
  wings(g) {
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const w = mesh(new T.SphereGeometry(0.2, 14, 10), i % 2 ? '#ffffff' : '#fff6d8', s * (0.24 + i * 0.11), 0.92 - i * 0.12, -0.27, g); w.scale.set(1.35, 0.5, 0.22); w.rotation.z = s * (0.8 - i * 0.34); }
    const h = mesh(new T.TorusGeometry(0.22, 0.026, 8, 28), '#ffd23c', 0, 1.98, -0.05, g); h.rotation.x = 1.4;
  },
};
export const wearable = id => { const g = new T.Group(); MAKE[id](g); return bake(g); };
export function putOn(p, id) { if (MAKE[id]) (PART[id] === 'head' ? p.head : p.torso).add(wearable(id)); return p; }
// A wrapped present: the lid and the bow come off together.
export function present(a, b, size = 0.5) {
  const g = new T.Group(), low = new T.Group(), lid = new T.Group(), s = size; g.add(low, lid); box(s, s * 0.76, s, a, 0, s * 0.38, 0, low, 0.02); for (const r of [0, 1]) box(r ? s * 1.012 : s * 0.17, s * 0.765, r ? s * 0.17 : s * 1.012, b, 0, s * 0.385, 0, low);
  lid.position.y = s * 0.76; box(s * 1.1, s * 0.16, s * 1.1, a, 0, s * 0.08, 0, lid, 0.02); for (const r of [0, 1]) box(r ? s * 1.112 : s * 0.18, s * 0.165, r ? s * 0.18 : s * 1.112, b, 0, s * 0.082, 0, lid); for (const k of [-1, 1]) { const l = mesh(new T.TorusGeometry(s * 0.15, s * 0.045, 8, 18), b, k * s * 0.15, s * 0.25, 0, lid); l.rotation.set(0.5, 0, k * 0.5); } ball(s * 0.07, b, 0, s * 0.2, 0, lid); bake(low); bake(lid); g.lid = lid; return g;
}
