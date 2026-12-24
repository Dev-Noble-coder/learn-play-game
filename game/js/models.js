// Everything you can see is built from simple shapes here: people, vehicles, trees, houses, food.
import * as T from '../lib/three.module.js';
import { RoundedBoxGeometry } from '../lib/RoundedBoxGeometry.js';
import { mergeGeometries } from '../lib/BufferGeometryUtils.js';

const cache = {};
export const mat = c => (cache[c] ||= Object.assign(new T.MeshLambertMaterial({ color: c }), { userData: { plain: true } }));
const VC = new T.MeshLambertMaterial({ vertexColors: true });

export function mesh(geo, m, x = 0, y = 0, z = 0, parent) {
  const o = new T.Mesh(geo, typeof m === 'object' ? m : mat(m));
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true;
  parent?.add(o); return o;
}
export const box = (w, h, d, m, x, y, z, p, r = 0) =>
  mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new T.BoxGeometry(w, h, d), m, x, y, z, p);
export const ball = (r, m, x, y, z, p) => mesh(new T.SphereGeometry(r, r < 0.04 ? 7 : r < 0.12 ? 12 : 20, r < 0.04 ? 5 : r < 0.12 ? 9 : 14), m, x, y, z, p);
export const tube = (a, b, h, m, x, y, z, p, n = 18) => mesh(new T.CylinderGeometry(a, b, h, n), m, x, y, z, p);

// Joins all plain-coloured parts of a model into one mesh, so phones have far less to draw.
export function bake(g) {
  g.updateMatrixWorld(true);
  const inv = g.matrixWorld.clone().invert(), geos = [], old = [];
  g.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.material.userData?.plain) return;
    const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k);
    q.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const n = q.attributes.position.count, c = o.material.color, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    q.setAttribute('color', new T.BufferAttribute(a, 3)); q.clearGroups();
    geos.push(q); old.push(o);
  });
  old.forEach(o => o.removeFromParent());
  if (geos.length) mesh(mergeGeometries(geos), VC, 0, 0, 0, g);
  return g;
}

export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
export const sign = (text, bg, fg, w = 512, h = 128) => new T.MeshLambertMaterial({ map: canvasTex(w, h, g => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(9, 9, w - 18, h - 18);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let s = h * 0.56; do g.font = `700 ${s--}px Andika, sans-serif`; while (g.measureText(text).width > w - 56);
  g.fillText(text, w / 2, h * 0.54);
}) });

// Ankara cloth: bold rings, petals or waves in three colours.
export function ankara([a, b, c], kind = 0) {
  const map = canvasTex(128, 128, g => {
    g.fillStyle = a; g.fillRect(0, 0, 128, 128);
    const ring = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    if (kind === 0) for (const [x, y] of [[32, 32], [96, 96]]) { ring(x, y, 28, b); ring(x, y, 20, c); ring(x, y, 12, a); ring(x, y, 5, b); }
    if (kind === 0) for (const [x, y] of [[96, 32], [32, 96]]) { ring(x, y, 11, c); ring(x, y, 5, b); }
    if (kind === 1) for (const [x, y] of [[64, 64], [0, 0], [128, 0], [0, 128], [128, 128]]) {
      for (let i = 0; i < 6; i++) { g.save(); g.translate(x, y); g.rotate(i * Math.PI / 3); g.fillStyle = i % 2 ? b : c; g.beginPath(); g.ellipse(0, 24, 9, 21, 0, 0, 7); g.fill(); g.restore(); }
      ring(x, y, 9, b);
    }
    if (kind === 2) for (let y = -16; y < 144; y += 32) {
      g.lineWidth = 9; g.strokeStyle = (y / 32 + 8.5) % 2 < 1 ? b : c; g.beginPath();
      for (let x = -4; x <= 132; x += 4) g.lineTo(x, y + Math.sin(x / 128 * Math.PI * 4) * 11); g.stroke();
      for (let x = 16; x < 128; x += 32) ring(x, y + 16, 4, b);
    }
  }, [3, 1]);
  return new T.MeshLambertMaterial({ map });
}

/* ---------- people ---------- */
// What the arms can do besides walking and waving: [how far forward, how far out] at time t.
const ACTS = { clap: t => [-1.25, -0.22 + Math.abs(Math.sin(t * 7)) * 0.55], pray: () => [-1.5, -0.34], hide: () => [-2.35, -0.3], cheer: t => [0, 2.5 + Math.sin(t * 10) * 0.25], read: () => [-0.95, -0.12] };
// The school uniform: checked cloth.
let check; export const uniform = () => (check ||= new T.MeshLambertMaterial({ map: canvasTex(64, 64, g => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(43,111,190,.5)'; g.fillRect(0, 0, 32, 64); g.fillRect(0, 0, 64, 32); }, [14, 5]) }));
export function person(o) {
  const g = new T.Group(), skin = o.skin, H = new T.Group(), torso = new T.Group();
  g.add(torso); torso.add(H); H.position.y = 1.12;
  const cloth = o.cloth.isMaterial ? o.cloth : mat(o.cloth);
  const shape = o.trousers
    ? [[0.2, 0.34], [0.27, 0.4], [0.27, 0.62], [0.24, 0.84], [0.12, 0.95], [0, 0.96]]
    : [[0.4, 0.3], [0.41, 0.33], [0.32, 0.55], [0.235, 0.75], [0.215, 0.86], [0.12, 0.95], [0, 0.96]];
  const dress = mesh(new T.LatheGeometry(shape.map(p => new T.Vector2(...p)), 22), cloth, 0, 0, 0, torso);
  dress.material.side = T.DoubleSide; g.dress = dress;

  ball(0.36, skin, 0, 0.2, 0, H).scale.set(1, 0.96, 0.95);
  for (const s of [-1, 1]) {
    ball(0.07, skin, s * 0.35, 0.17, 0, H);
    ball(0.05, '#1c1210', s * 0.135, 0.22, 0.318, H).scale.set(1, 1.25, 0.5);
    ball(0.016, '#ffffff', s * 0.135 + 0.017, 0.245, 0.342, H);
    ball(0.05, o.cheek || '#b5543c', s * 0.215, 0.11, 0.268, H).scale.set(1, 0.62, 0.35);
    if (o.beads) ball(0.028, o.beads, s * 0.36, 0.08, 0.02, H);
  }
  ball(0.035, skin, 0, 0.155, 0.345, H);
  const smile = mesh(new T.TorusGeometry(0.075, 0.013, 8, 16, Math.PI), '#5a1d18', 0, 0.09, 0.325, H);
  smile.rotation.set(-0.25, 0, Math.PI);

  const hair = o.hairColor || '#1d1412';
  const cap = (r, c, tilt, cut) => { const m = mesh(new T.SphereGeometry(r, 24, 14, 0, Math.PI * 2, 0, Math.PI * cut), c, 0, 0.21, -0.015, H); m.rotation.x = tilt; return m; };
  if (o.hair === 'puffs') {
    cap(0.378, hair, -0.42, 0.5);
    for (const s of [-1, 1]) {
      const p = new T.Group(); p.position.set(s * 0.29, 0.5, -0.05); H.add(p);
      for (const [x, y, z, r] of [[0, 0, 0, 0.17], [0.09, 0.06, 0.03, 0.1], [-0.09, 0.05, 0.02, 0.1], [0, 0.11, -0.03, 0.11], [0.02, 0.02, 0.1, 0.1], [0, 0, -0.1, 0.1]]) ball(r, hair, x, y, z, p);
      const t = mesh(new T.TorusGeometry(0.1, 0.035, 8, 18), o.ribbon || '#e8344e', s * 0.225, 0.42, -0.04, H);
      t.rotation.set(Math.PI / 2, s * -0.62, 0);
    }
  } else if (o.hair === 'gele') {
    cap(0.375, hair, -0.4, 0.5);
    const w = o.gele;
    for (const [r, k, y, z, tx, tz] of [[0.31, 0.12, 0.4, -0.03, 1.35, 0.1], [0.33, 0.12, 0.52, -0.06, 1.45, -0.16], [0.27, 0.13, 0.64, -0.09, 1.5, 0.2]]) {
      const m = mesh(new T.TorusGeometry(r, k, 12, 26), w, 0, y, z, H); m.rotation.set(tx, tz, 0);
    }
    const fan = ball(0.25, w, 0.2, 0.66, -0.06, H); fan.scale.set(1.15, 0.85, 0.42); fan.rotation.z = -0.55;
  } else if (o.hair === 'fila') {
    cap(0.372, o.grey || '#d9d4cf', -0.55, 0.46);
    const f = tube(0.25, 0.335, 0.32, o.fila, 0.03, 0.52, -0.03, H, 24); f.rotation.z = -0.16;
    const f2 = ball(0.25, o.fila, 0.09, 0.67, -0.03, H); f2.scale.set(1.05, 0.42, 1); f2.rotation.z = -0.35;
    for (const s of [-1, 0, 1]) ball(0.07, '#efeae4', s * 0.09, -0.06 - (s ? 0 : 0.03), 0.27, H);
  } else if (o.hair === 'cap') {
    cap(0.375, hair, -0.4, 0.5);
    tube(0.39, 0.36, 0.17, o.hat, 0, 0.45, -0.02, H, 24);
    const v = tube(0.27, 0.27, 0.03, '#17130f', 0, 0.38, 0.22, H, 24); v.scale.set(1.05, 1, 0.8); v.rotation.x = 0.16;
  } else if (o.hair === 'scarf') { // a scarf over the hair and round the neck
    cap(0.4, o.scarf, -0.32, 0.56); mesh(new T.TorusGeometry(0.335, 0.075, 10, 30), o.scarf, 0, 0.19, 0.09, H); ball(0.31, o.scarf, 0, -0.1, -0.06, H).scale.set(1.16, 0.72, 0.92);
  } else if (o.hair === 'long') {
    cap(0.385, hair, -0.42, 0.56); ball(0.3, hair, 0, 0.02, -0.17, H).scale.set(1.12, 1.15, 0.62);
  } else {
    cap(0.378, hair, -0.4, 0.5);
    if (o.hair === 'bun') ball(0.18, hair, 0, 0.62, -0.1, H);
  }
  if (o.beard) { for (const x of [-0.2, -0.1, 0, 0.1, 0.2]) ball(0.085, o.beard, x, -0.05 + Math.abs(x) * 0.5, 0.265 - Math.abs(x) * 0.45, H); }
  if (o.glasses) { for (const s of [-1, 1]) mesh(new T.TorusGeometry(0.092, 0.013, 8, 22), o.glasses, s * 0.135, 0.215, 0.35, H).rotation.y = s * 0.3; box(0.08, 0.018, 0.018, o.glasses, 0, 0.225, 0.37, H); }
  if (o.crown) { tube(0.27, 0.25, 0.16, o.crown, 0, 0.6, -0.02, H, 24); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; mesh(new T.ConeGeometry(0.07, 0.16, 8), o.crown, Math.cos(a) * 0.23, 0.74, -0.02 + Math.sin(a) * 0.23, H); ball(0.03, '#e8344e', Math.cos(a) * 0.265, 0.6, -0.02 + Math.sin(a) * 0.265, H); } }
  if (o.tray) {
    tube(0.42, 0.36, 0.07, '#c9ccd1', 0, 0.68, 0, H, 24);
    for (let i = 0; i < 12; i++) ball(0.1, i % 3 ? '#ff9124' : '#ffa942', Math.cos(i * 2.4) * 0.09 * Math.sqrt(i), 0.77 + (i < 4 ? 0.09 : 0), Math.sin(i * 2.4) * 0.09 * Math.sqrt(i), H);
  }
  g.limbs = [];
  for (const s of [-1, 1]) {
    const arm = new T.Group(); arm.position.set(s * 0.22, 0.86, 0); arm.rotation.z = s * 0.28; torso.add(arm);
    mesh(new T.CapsuleGeometry(0.07, 0.12, 4, 10), cloth, 0, -0.06, 0, arm);
    mesh(new T.CapsuleGeometry(0.058, 0.26, 4, 10), skin, 0, -0.22, 0, arm);
    ball(0.075, skin, 0, -0.41, 0, arm); bake(arm);
    const leg = new T.Group(); leg.position.set(s * 0.12, 0.42, 0); g.add(leg);
    mesh(new T.CapsuleGeometry(0.075, 0.24, 4, 10), o.trousers || skin, 0, -0.16, 0, leg);
    box(0.17, 0.1, 0.27, o.shoes || '#ffffff', 0, -0.36, 0.045, leg, 0.045); bake(leg);
    g.limbs.push({ arm, leg, s });
  }
  bake(H); g.head = H; g.torso = torso;
  g.scale.setScalar(o.size || 1);
  g.pose = (t, walk, wave = 0) => { // walk 0..1, wave 0..1
    const a = Math.sin(t * 10) * 0.75 * walk;
    for (const { arm, leg, s } of g.limbs) {
      if (!g.sitting) leg.rotation.x = a * s;
      arm.rotation.x = -a * s * 0.8;
      arm.rotation.z = s * (0.28 + Math.sin(t * 2) * 0.025);
      if (s > 0 && wave) { arm.rotation.z = 0.28 + wave * (2.25 + Math.sin(t * 9) * 0.28); }
      const A = ACTS[g.act]; if (A) { const [x, z] = A(t); arm.rotation.x = x; arm.rotation.z = s * z; }
    }
    torso.position.y = Math.abs(Math.cos(t * 10)) * 0.05 * walk;
    torso.scale.y = 1 + Math.sin(t * 2.2) * 0.012 * (1 - walk);
    H.rotation.z = Math.sin(t * 1.3) * 0.035;
  };
  g.sit = () => { g.sitting = true; g.limbs.forEach(l => { l.leg.rotation.x = -1.45; }); }; g.stand = () => { g.sitting = false; };
  return g;
}

/* ---------- vehicles: front is +x ---------- */
const DARK = '#26323a', TYRE = '#1b1a1c';
export function vehicle(kind, color) {
  const g = new T.Group(), L = { molue: 5.6, tanker: 5.6, brt: 5.6, lorry: 5.6, keke: 2.3, okada: 1.9 }[kind] || 3.6;
  const wheels = (xs, r = 0.33, w = 0.78) => xs.forEach(x => [-w, w].forEach(z => {
    const t = tube(r, r, 0.24, TYRE, x, r, z, g, 20); t.rotation.x = Math.PI / 2;
    const h = tube(r * 0.5, r * 0.5, 0.26, '#c9ccd1', x, r, z, g, 14); h.rotation.x = Math.PI / 2;
  }));
  const lamps = (x, y, z) => [-z, z].forEach(k => { const a = tube(0.12, 0.12, 0.08, '#fff6cf', x, y, k, g, 14); a.rotation.z = Math.PI / 2; box(0.06, 0.13, 0.2, '#d8322c', -x, y, k, g); });
  if (kind === 'danfo' || kind === 'molue') {
    const y = color || '#ffc21a', H = kind === 'molue' ? 1.7 : 1.42;
    box(L, H, 1.62, y, 0, 0.32 + H / 2, 0, g, 0.24);
    for (const k of [0, 1]) box(L - 0.12, 0.085, 1.65, '#17130f', 0, 0.74 + k * 0.17, 0, g);
    const n = kind === 'molue' ? 5 : 3, w = (L - 0.9) / n, top = 0.32 + H - 0.42;
    for (let i = 0; i < n; i++) box(w - 0.13, 0.46, 1.64, DARK, -L / 2 + 0.4 + w * (i + 0.5), top, 0, g, 0.06);
    box(0.1, 0.52, 1.3, DARK, L / 2 - 0.035, top - 0.02, 0, g, 0.04); box(0.1, 0.4, 1.1, DARK, -L / 2 + 0.035, top, 0, g, 0.04);
    box(0.14, 0.14, 1.5, '#8d9298', L / 2, 0.42, 0, g, 0.05); box(0.14, 0.14, 1.5, '#8d9298', -L / 2, 0.42, 0, g, 0.05);
    lamps(L / 2 + 0.01, 0.62, 0.56); wheels([-L / 2 + 0.75, L / 2 - 0.75]);
    if (kind === 'danfo') { box(1.9, 0.05, 1.2, '#5c5f63', -0.3, 1.8, 0, g); box(0.7, 0.34, 0.8, '#b0573a', -0.75, 1.98, 0, g, 0.1); box(0.62, 0.26, 0.7, '#3f7fae', 0.05, 1.94, 0.1, g, 0.1); }
  } else if (kind === 'tanker') {
    box(1.35, 1.5, 1.6, color, L / 2 - 0.72, 1.15, 0, g, 0.18); box(0.1, 0.55, 1.3, DARK, L / 2 - 0.05, 1.45, 0, g, 0.04); box(0.6, 0.45, 1.62, DARK, L / 2 - 0.65, 1.47, 0, g, 0.06);
    const t = tube(0.76, 0.76, 3.9, '#e9edf0', -0.75, 1.28, 0, g, 26); t.rotation.z = Math.PI / 2;
    for (const x of [-2.5, -1.6, -0.7, 0.2, 1]) { const r = tube(0.785, 0.785, 0.09, color, x, 1.28, 0, g, 26); r.rotation.z = Math.PI / 2; }
    box(L - 0.4, 0.16, 1.2, '#3a3d42', -0.1, 0.5, 0, g); lamps(L / 2 - 0.02, 0.66, 0.55); wheels([-2.1, -1.35, 1.9], 0.36);
  } else if (kind === 'brt') { // the long city bus
    const y = color || '#2b6cb0'; box(L, 1.75, 1.62, y, 0, 1.2, 0, g, 0.2); box(L - 0.1, 0.24, 1.65, '#ffffff', 0, 0.86, 0, g); box(L - 0.6, 0.62, 1.64, DARK, -0.1, 1.55, 0, g, 0.08);
    for (let i = 0; i < 4; i++) box(0.09, 0.64, 1.66, y, -1.75 + i * 1.12, 1.55, 0, g); box(0.1, 0.85, 1.34, DARK, L / 2 - 0.035, 1.42, 0, g, 0.05); box(0.12, 0.2, 1, '#ffd23c', L / 2 - 0.03, 1.94, 0, g, 0.03); box(1.5, 0.16, 1, '#e9edf0', -0.7, 2.12, 0, g, 0.06);
    lamps(L / 2 + 0.01, 0.6, 0.56); wheels([-1.85, 1.75], 0.36);
  } else if (kind === 'lorry') { // sacks of rice from the market
    box(1.35, 1.5, 1.6, color, L / 2 - 0.72, 1.15, 0, g, 0.18); box(0.1, 0.55, 1.3, DARK, L / 2 - 0.05, 1.45, 0, g, 0.04); box(0.6, 0.45, 1.62, DARK, L / 2 - 0.65, 1.47, 0, g, 0.06);
    box(4, 0.2, 1.6, '#8f5633', -0.75, 0.68, 0, g); for (const z of [-0.77, 0.77]) box(4, 0.5, 0.08, '#c9824f', -0.75, 0.98, z, g); box(0.08, 0.5, 1.6, '#c9824f', -2.72, 0.98, 0, g);
    for (let i = 0; i < 12; i++) box(0.85, 0.36, 0.66, ['#f2e3c2', '#e6cf9f', '#f7edd6'][i % 3], -2.2 + (i % 4) * 0.95 + (i > 7 ? 0.3 : 0), 0.98 + (i / 8 | 0) * 0.34, i > 7 ? 0 : (i / 4 | 0) ? 0.36 : -0.36, g, 0.14);
    box(L - 0.4, 0.16, 1.2, '#3a3d42', -0.1, 0.5, 0, g); lamps(L / 2 - 0.02, 0.66, 0.55); wheels([-2.1, -1.35, 1.9], 0.36);
  } else if (kind === 'ambulance' || kind === 'icecream') {
    const ice = kind === 'icecream', c = ice ? '#ff9ec2' : '#ffffff', t = ice ? '#fff6e6' : '#d8322c';
    box(2.5, 1.5, 1.6, c, -0.5, 1.12, 0, g, 0.18); box(1.3, 0.9, 1.56, c, 1.1, 0.82, 0, g, 0.2); box(3.5, 0.2, 1.63, t, 0, 0.8, 0, g, 0.03); box(0.62, 0.45, 1.4, DARK, 0.92, 1.38, 0, g, 0.1);
    if (ice) { box(1.2, 0.55, 1.63, '#fff6e6', -0.6, 1.4, 0, g, 0.05); const k = mesh(new T.ConeGeometry(0.26, 0.62, 16), '#d9a05b', -0.6, 2.14, 0, g); k.rotation.x = Math.PI; ball(0.3, '#fff6e6', -0.6, 2.52, 0, g); ball(0.09, '#e8344e', -0.6, 2.84, 0, g); }
    else { for (const z of [-0.81, 0.81]) { box(0.5, 0.16, 0.02, t, -0.6, 1.4, z, g); box(0.16, 0.5, 0.02, t, -0.6, 1.4, z, g); } box(0.02 + 0.5, 0.02, 0.16, t, -0.6, 1.88, 0, g); box(0.16, 0.02, 0.5, t, -0.6, 1.88, 0, g); box(0.24, 0.16, 0.9, '#2b6cff', 0.45, 1.93, 0, g, 0.05); }
    lamps(L / 2 - 0.02, 0.66, 0.52); wheels([-1.12, 1.12]);
  } else if (kind === 'okada') { // motorbike and rider
    for (const x of [-0.62, 0.62]) { const w = tube(0.29, 0.29, 0.12, TYRE, x, 0.29, 0, g, 20); w.rotation.x = Math.PI / 2; const h = tube(0.13, 0.13, 0.14, '#c9ccd1', x, 0.29, 0, g, 12); h.rotation.x = Math.PI / 2; }
    box(0.85, 0.24, 0.26, color, 0.05, 0.62, 0, g, 0.1); box(0.7, 0.1, 0.28, '#17130f', -0.35, 0.78, 0, g, 0.04); const f = tube(0.035, 0.035, 0.72, '#8d9298', 0.55, 0.62, 0, g, 8); f.rotation.z = 0.32; tube(0.03, 0.03, 0.62, '#17130f', 0.42, 0.98, 0, g, 8).rotation.x = Math.PI / 2; ball(0.1, '#fff6cf', 0.6, 0.86, 0, g);
    mesh(new T.CapsuleGeometry(0.19, 0.4, 6, 14), '#ff8a1f', -0.22, 1.2, 0, g).rotation.z = -0.16; ball(0.24, '#ffd23c', -0.08, 1.74, 0, g); box(0.14, 0.17, 0.32, DARK, 0.1, 1.74, 0, g, 0.05);
    for (const z of [-0.2, 0.2]) { const a = mesh(new T.CapsuleGeometry(0.06, 0.42, 4, 10), '#ff8a1f', 0.14, 1.18, z * 1.15, g); a.rotation.z = 1.15; const l = mesh(new T.CapsuleGeometry(0.08, 0.36, 4, 10), '#2b3a5c', 0, 0.76, z, g); l.rotation.z = 1.2; mesh(new T.CapsuleGeometry(0.07, 0.3, 4, 10), '#2b3a5c', 0.17, 0.47, z, g); }
  } else if (kind === 'keke') {
    box(2, 0.6, 1.25, color || '#ffc21a', -0.1, 0.62, 0, g, 0.18); box(1.55, 0.1, 1.3, '#17130f', -0.2, 1.72, 0, g, 0.05);
    for (const [x, z] of [[-0.9, 0.55], [-0.9, -0.55], [0.55, 0.5], [0.55, -0.5]]) box(0.07, 0.95, 0.07, '#17130f', x, 1.25, z, g);
    box(0.06, 0.6, 1, '#9cc7d6', 0.62, 1.3, 0, g); box(0.4, 0.4, 1.1, '#7b2d26', -0.7, 1, 0, g, 0.1);
    wheels([-0.7], 0.25, 0.6); const f = tube(0.25, 0.25, 0.16, TYRE, 0.95, 0.25, 0, g, 18); f.rotation.x = Math.PI / 2; ball(0.12, '#fff6cf', 1, 0.75, 0, g);
  } else {
    box(L, 0.62, 1.6, color, 0, 0.66, 0, g, 0.24); box(2.05, 0.62, 1.4, color, -0.22, 1.2, 0, g, 0.24);
    box(1.72, 0.38, 1.43, DARK, -0.22, 1.2, 0, g, 0.1); box(2.09, 0.38, 1.16, DARK, -0.22, 1.2, 0, g, 0.1);
    lamps(L / 2 - 0.02, 0.72, 0.52); box(0.08, 0.12, 0.6, '#33363b', L / 2, 0.55, 0, g); wheels([-1.12, 1.12]);
    if (kind === 'taxi') { box(L - 0.1, 0.12, 1.63, '#17130f', 0, 0.72, 0, g); box(0.5, 0.2, 0.3, '#ffffff', -0.22, 1.6, 0, g, 0.05); }
    if (kind === 'police') { box(1.5, 0.36, 1.63, '#ffffff', -0.1, 0.68, 0, g, 0.04); box(0.22, 0.15, 0.42, '#e8344e', -0.22, 1.58, -0.24, g, 0.05); box(0.22, 0.15, 0.42, '#2b6cff', -0.22, 1.58, 0.24, g, 0.05); }
  }
  g.length = L; return bake(g);
}

/* ---------- plants and animals ---------- */
export function shadeTree(s = 1) {
  const g = new T.Group(), trunk = new T.Group(); g.add(trunk);
  tube(0.24, 0.42, 3.2, '#6d4630', 0, 1.6, 0, trunk); const b = tube(0.12, 0.2, 1.8, '#6d4630', 0.6, 3.2, 0, trunk); b.rotation.z = -0.8;
  const b2 = tube(0.12, 0.2, 1.8, '#6d4630', -0.6, 3.1, 0.1, trunk); b2.rotation.z = 0.85; bake(trunk);
  const leaves = new T.Group(); g.add(leaves);
  for (const [x, y, z, r, c] of [[0, 4.7, 0, 1.7, '#3f8f45'], [1.5, 4.2, 0.2, 1.25, '#357d3f'], [-1.5, 4.1, 0.1, 1.3, '#357d3f'], [0.4, 4.1, 1.1, 1.15, '#4a9c4c'], [-0.6, 5.5, -0.2, 1.1, '#58ad54'], [0.9, 5.3, 0.3, 1, '#58ad54'], [-0.2, 4.1, -1.1, 1.2, '#2f7239']])
    mesh(new T.IcosahedronGeometry(r, 2), c, x, y, z, leaves).scale.y = 0.8;
  for (let i = 0; i < 16; i++) ball(0.13, i % 2 ? '#ffb02e' : '#f0712c', Math.cos(i * 2.4) * (1 + i * 0.09), 3.25 + (i % 5) * 0.16, 0.3 + Math.sin(i * 2.4) * (0.9 + i * 0.05), leaves);
  bake(leaves);
  g.leaves = leaves.children[0]; g.leaves.material = VC.clone(); g.leaves.material.transparent = true;
  g.scale.setScalar(s); return g;
}
export function palms(spots) { // all palm leaves share one draw call
  const g = new T.Group(), trunks = new T.Group(); g.add(trunks);
  const blade = new T.PlaneGeometry(0.62, 2.5, 4, 9); blade.translate(0, 1.25, 0);
  const p = blade.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const v = p.getY(i) / 2.5, x = p.getX(i) * Math.sin(Math.min(1, v * 1.15 + 0.1) * Math.PI) * (1 + 0.25 * Math.sin(v * 60));
    p.setXYZ(i, x, 0.55 * Math.sin(v * 2.1) - v * v * 1.25 - Math.abs(x) * 0.45, v * 2.3);
  }
  blade.computeVertexNormals();
  const fr = new T.InstancedMesh(blade, new T.MeshLambertMaterial({ color: '#4fa64f', side: T.DoubleSide }), spots.length * 11);
  fr.castShadow = true; const d = new T.Object3D(); let k = 0;
  for (const [x, z, h, lean] of spots) {
    let px = x, py = 0;
    for (let i = 0; i < 6; i++) { const t = tube(0.13 - i * 0.008, 0.17 - i * 0.008, h / 6 + 0.06, i % 2 ? '#8d6b4c' : '#9c7857', px, py + h / 12, z, trunks, 12); t.rotation.z = -lean * i * 0.09; px += Math.sin(lean * i * 0.09) * h / 6; py += Math.cos(lean * i * 0.09) * h / 6; }
    for (let i = 0; i < 3; i++) ball(0.15, '#7a5a2e', px + Math.cos(i * 2) * 0.17, py - 0.12, z + Math.sin(i * 2) * 0.17, trunks);
    for (let i = 0; i < 11; i++) { d.position.set(px, py, z); d.rotation.set(0, i * 2.4, 0); d.scale.setScalar(0.85 + (i % 3) * 0.13); d.updateMatrix(); fr.setMatrixAt(k, d.matrix); fr.setColorAt(k++, new T.Color(['#5fb75a', '#4a9f4c', '#3c8c45'][i % 3])); }
  }
  bake(trunks); g.add(fr); return g;
}
export function goat() {
  const g = new T.Group(), b = '#f1e6d8', d = '#8a5a3c';
  mesh(new T.CapsuleGeometry(0.2, 0.4, 6, 14), b, 0, 0.5, 0, g).rotation.x = Math.PI / 2;
  ball(0.17, d, 0, 0.53, -0.17, g).scale.set(1.24, 1, 1); ball(0.16, b, 0, 0.8, 0.42, g).scale.set(0.9, 1, 1.25); ball(0.09, d, 0, 0.75, 0.58, g);
  mesh(new T.CapsuleGeometry(0.09, 0.2, 4, 10), b, 0, 0.67, 0.32, g).rotation.x = 0.7;
  for (const s of [-1, 1]) {
    const h = tube(0.015, 0.035, 0.2, '#4d4038', s * 0.07, 0.99, 0.36, g); h.rotation.x = -0.45;
    const e = ball(0.07, d, s * 0.19, 0.82, 0.38, g); e.scale.set(1.3, 0.5, 0.7); ball(0.026, '#17130f', s * 0.115, 0.84, 0.55, g);
    for (const z of [-0.22, 0.22]) tube(0.045, 0.04, 0.36, z > 0 ? b : d, s * 0.11, 0.18, z, g);
  }
  const t = tube(0.02, 0.045, 0.16, d, 0, 0.7, -0.4, g); t.rotation.x = -0.6; return bake(g);
}

/* ---------- houses ---------- */
export function house({ w, h, wall, trim, roof, name, tank, balcony, bg = '#17130f', fg = '#ffd23c' }, seed) {
  const g = new T.Group(), floors = Math.round(h / 2.9), W = 512, HH = Math.round(512 * h / w), lit = [];
  const fh = HH / floors, cols = Math.max(2, Math.round(w / 2.1));
  const map = canvasTex(W, HH, c => {
    c.fillStyle = wall; c.fillRect(0, 0, W, HH);
    c.fillStyle = 'rgba(90,40,20,.13)'; c.fillRect(0, HH - 26, W, 26);
    for (let f = 0; f < floors; f++) {
      const y = f * fh; c.fillStyle = trim; c.fillRect(0, y, W, 9);
      for (let i = 0; i < cols; i++) {
        const x = (i + 0.5) * W / cols, ground = f === floors - 1, door = ground && i === seed % cols;
        const ww = W / cols * (door ? 0.46 : 0.52), wh = door ? fh * 0.72 : fh * 0.46, wy = door ? y + fh - wh : y + fh * 0.27;
        c.fillStyle = trim; c.fillRect(x - ww / 2 - 7, wy - 7, ww + 14, wh + (door ? 7 : 14));
        c.fillStyle = door ? '#5b3524' : '#2f4650'; c.fillRect(x - ww / 2, wy, ww, wh);
        if (door) { c.fillStyle = '#7a4a31'; c.fillRect(x - ww / 2 + 6, wy + 8, ww / 2 - 9, wh - 14); c.fillRect(x + 3, wy + 8, ww / 2 - 9, wh - 14); }
        else {
          c.fillStyle = '#5f8492'; for (let l = 0; l < 6; l++) c.fillRect(x - ww / 2 + 3, wy + 4 + l * wh / 6, ww - 6, wh / 6 - 5);
          c.fillStyle = trim; c.fillRect(x - 2, wy, 4, wh);
          if ((i * 7 + f * 3 + seed) % 4) lit.push([x - ww / 2, wy, ww, wh]);
        }
      }
    }
  });
  const glow = canvasTex(W, HH, c => {
    c.fillStyle = '#000'; c.fillRect(0, 0, W, HH);
    for (const [x, y, a, b] of lit) { c.fillStyle = '#ffbe5c'; c.fillRect(x, y, a, b); c.fillStyle = '#b8742c'; for (let l = 1; l < 6; l++) c.fillRect(x, y + l * b / 6 - 3, a, 3); c.fillRect(x + a / 2 - 2, y, 4, b); }
  });
  const front = new T.MeshLambertMaterial({ map, emissiveMap: glow, emissive: '#ffffff', emissiveIntensity: 0 });
  const side = mat(wall), d = 5;
  const b = mesh(new T.BoxGeometry(w, h, d), front, 0, h / 2, -d / 2, g); b.material = [side, side, side, side, front, side];
  if (roof === 'flat') { box(w + 0.3, 0.4, d + 0.3, trim, 0, h + 0.1, -d / 2, g, 0.06); }
  else {
    const s = new T.Shape([new T.Vector2(-w / 2 - 0.45, 0), new T.Vector2(w / 2 + 0.45, 0), new T.Vector2(w / 2 - 0.9, 1.5), new T.Vector2(-w / 2 + 0.9, 1.5)]);
    const r = mesh(new T.ExtrudeGeometry(s, { depth: d + 0.7, bevelEnabled: false }), roof, 0, h, -d - 0.25, g);
    for (let x = -w / 2; x < w / 2 + 0.3; x += 0.45) box(0.07, 0.07, d + 0.8, '#7f3423', x * 0.86, h + 1.52, -d / 2 + 0.1, g); r.castShadow = true;
  }
  if (tank) { for (const x of [-0.7, 0.7]) box(0.12, 1.1, 1.2, '#5c5f63', w * 0.24 + x, h + 0.7, -2.4, g); tube(0.75, 0.75, 1.25, '#1d1f24', w * 0.24, h + 1.85, -2.4, g, 22); tube(0.3, 0.7, 0.25, '#1d1f24', w * 0.24, h + 2.55, -2.4, g, 22); }
  if (balcony) {
    const y = h / floors; box(w * 0.82, 0.16, 1, trim, 0, y, 0.45, g); box(w * 0.82, 0.1, 0.1, trim, 0, y + 0.86, 0.9, g);
    for (let x = -w * 0.41; x <= w * 0.411; x += w * 0.082) tube(0.05, 0.07, 0.8, trim, x, y + 0.45, 0.9, g, 10);
    for (const x of [-w * 0.38, w * 0.38]) tube(0.09, 0.11, y, trim, x, y / 2, 0.85, g, 12);
  }
  bake(g);
  if (name) { const s = mesh(new T.BoxGeometry(Math.min(w * 0.62, 4.6), 0.95, 0.12), sign(name, bg, fg), 0, h / floors - 0.32 + (balcony ? 0.35 : 0), balcony ? 1.02 : 0.1, g); s.castShadow = false; }
  g.glow = front; return g;
}

/* ---------- food for the market ---------- */
export function food(k) {
  const g = new T.Group();
  const leaf = (x, y, z, c = '#3f8f45', r = 0.09) => { const l = ball(r, c, x, y, z, g); l.scale.set(1.5, 0.35, 0.7); return l; };
  if (k === 'eja') {
    ball(0.2, '#6fa3bd', 0, 0.16, 0, g).scale.set(1.5, 0.78, 0.55); ball(0.17, '#dbe8ec', 0.02, 0.11, 0.01, g).scale.set(1.45, 0.62, 0.62);
    for (const s of [-1, 1]) { const f = mesh(new T.ConeGeometry(0.1, 0.24, 4), '#4b7f9b', -0.34, 0.16 + s * 0.07, 0, g); f.rotation.z = -Math.PI / 2 + s * 0.6; f.scale.z = 0.35; }
    const f = mesh(new T.ConeGeometry(0.08, 0.16, 4), '#4b7f9b', 0, 0.33, 0, g); f.scale.z = 0.35; ball(0.034, '#ffffff', 0.19, 0.2, 0.082, g); ball(0.02, '#17130f', 0.2, 0.2, 0.108, g);
  } else if (k === 'eyin') [[-0.13, 0.05], [0.13, 0.05], [0, -0.12]].forEach(([x, z], i) => { ball(0.12, ['#f7e4cf', '#f3d5b5', '#fbeedd'][i], x, 0.15, z, g).scale.y = 1.28; });
  else if (k === 'osan') { [[-0.15, 0.15, 0.03], [0.15, 0.15, 0.03], [0, 0.38, 0]].forEach(p => ball(0.155, '#ff8a1f', ...p, g)); leaf(0.07, 0.55, 0); }
  else if (k === 'ogede') for (let i = 0; i < 3; i++) { const b = mesh(new T.TorusGeometry(0.3, 0.068, 10, 18, 1.75), ['#ffd23c', '#f5c02a', '#ffd84f'][i], -0.02, 0.36 - i * 0.01, (i - 1) * 0.12, g); b.rotation.z = Math.PI + 0.7; b.rotation.y = (i - 1) * 0.12; if (i === 1) box(0.09, 0.11, 0.3, '#6a4a22', 0.27, 0.42, 0, g, 0.03); }
  else if (k === 'isu') { const a = mesh(new T.CapsuleGeometry(0.135, 0.42, 6, 16), '#8a5c3b', 0, 0.15, -0.09, g); a.rotation.z = Math.PI / 2; const b = mesh(new T.CapsuleGeometry(0.13, 0.26, 6, 16), '#7d5134', -0.09, 0.14, 0.17, g); b.rotation.z = Math.PI / 2; const c = tube(0.132, 0.132, 0.03, '#fff4dc', 0.17, 0.14, 0.17, g, 20); c.rotation.z = Math.PI / 2; }
  else if (k === 'ata') [[-0.14, 0.03, 0.25], [0.02, 0.1, -0.1], [0.16, -0.01, -0.35]].forEach(([x, z, r], i) => { const p = mesh(new T.ConeGeometry(0.085, 0.4, 14), ['#e02b20', '#f04a22', '#c91f1c'][i], x, 0.22, z, g); p.rotation.set(Math.PI, 0, r); ball(0.085, ['#e02b20', '#f04a22', '#c91f1c'][i], x - Math.sin(r) * 0.2, 0.42, z, g); const s = tube(0.016, 0.022, 0.13, '#3f8f45', x - Math.sin(r) * 0.25, 0.52, z, g); s.rotation.z = r; });
  else if (k === 'tomati') [[-0.15, 0.03], [0.15, 0.03], [0, -0.17]].forEach(([x, z]) => { ball(0.155, '#e8372c', x, 0.135, z, g).scale.y = 0.85; for (let i = 0; i < 5; i++) { const l = ball(0.05, '#3f8f45', x + Math.cos(i * 1.257) * 0.045, 0.265, z + Math.sin(i * 1.257) * 0.045, g); l.scale.set(1.2, 0.3, 0.7); l.rotation.y = -i * 1.257; } });
  else if (k === 'agbado') [-1, 1].forEach(s => {
    const c = new T.Group(); c.position.set(s * 0.13, 0.33, 0); c.rotation.z = -s * 0.22; g.add(c); mesh(new T.CapsuleGeometry(0.09, 0.3, 6, 14), '#ffcf3a', 0, 0.02, 0, c);
    for (let r = 0; r < 7; r++) for (let i = 0; i < 9; i++) ball(0.024, r % 2 ? '#ffda5e' : '#f8bf24', Math.cos((i + r / 2) * 0.698) * 0.088, -0.12 + r * 0.05, Math.sin((i + r / 2) * 0.698) * 0.088, c);
    for (const a of [-1, 1]) { const l = ball(0.1, '#6bb354', a * 0.085, -0.14, 0.01, c); l.scale.set(0.45, 1.9, 0.9); l.rotation.z = -a * 0.22; }
  });
  else if (k === 'epa') [[-0.17, 0.09, 0.4], [0.13, 0.12, -0.5], [0, -0.09, 0.1], [0.2, -0.1, 1], [-0.2, -0.13, -0.8]].forEach(([x, z, r]) => { const p = new T.Group(); p.position.set(x, 0.085, z); p.rotation.y = r; g.add(p); ball(0.088, '#d9a565', -0.07, 0, 0, p); ball(0.082, '#cf9757', 0.075, 0, 0, p); });
  else { ball(0.2, '#6b452c', -0.13, 0.2, -0.05, g); for (const [x, y] of [[-0.17, 0.27], [-0.09, 0.27], [-0.13, 0.2]]) ball(0.026, '#2f1d12', x, y, 0.13, g); const c = new T.Group(); c.position.set(0.2, 0.15, 0.1); c.rotation.set(0.95, 0, -0.3); g.add(c); mesh(new T.SphereGeometry(0.17, 20, 10, 0, 7, Math.PI / 2, Math.PI / 2), '#6b452c', 0, 0, 0, c); mesh(new T.TorusGeometry(0.147, 0.026, 8, 24), '#fffaf0', 0, 0, 0, c).rotation.x = Math.PI / 2; tube(0.14, 0.14, 0.01, '#e4f1f0', 0, -0.02, 0, c, 22); }
  return bake(g);
}

/* ---------- buildings she can go into ---------- */
// Two doors that swing open. set(0) is shut and set(1) is wide open.
export function doorway(parent, x, z, half, h, leaf, frame, round = false) {
  const g = new T.Group(); g.position.set(x, 0, z); parent.add(g); const f = new T.Group(); g.add(f);
  for (const s of [-1, 1]) box(0.16, h, 0.5, frame, s * (half + 0.08), h / 2, 0, f); if (round) { const a = mesh(new T.TorusGeometry(half + 0.08, 0.1, 10, 28, Math.PI), frame, 0, h, 0, f); a.scale.z = 2.2; } else box(half * 2 + 0.32, 0.18, 0.5, frame, 0, h + 0.09, 0, f); bake(f);
  const wings = [-1, 1].map(s => { const w = new T.Group(); w.position.set(s * half, 0, 0); g.add(w); box(half - 0.02, h - 0.03, 0.09, leaf, -s * half / 2, h / 2, 0, w, 0.02); for (const y of [0.28, 0.7]) for (const k of [-1, 1]) box(half * 0.62, h * 0.28, 0.03, frame, -s * half / 2, h * y, k * 0.045, w, 0.01); for (const k of [-1, 1]) ball(0.055, '#ffd23c', -s * (half - 0.13), h * 0.47, k * 0.1, w); bake(w); return { w, s }; });
  return { g, x, z, half, set(k) { wings.forEach(({ w, s }) => { w.rotation.y = -s * k * 1.75; }); } };
}
// Glass with coloured diamonds and a small picture in the middle.
export const glass = (what, arch = true, w = 256, h = arch ? 512 : 256) => canvasTex(w, h, g => {
  const r = w / 2; g.beginPath(); if (arch) { g.moveTo(8, h - 8); g.lineTo(8, r); g.arc(r, r, r - 8, Math.PI, 0); g.lineTo(w - 8, h - 8); g.closePath(); } else g.arc(r, r, r - 8, 0, 7); g.save(); g.clip();
  const C = ['#ffd23c', '#e8344e', '#2b9fc4', '#35b56a', '#8a5ad8', '#ff8a1f'], n = w / 4; for (let y = -n; y < h + n; y += n) for (let x = -n; x < w + n; x += n) { g.fillStyle = C[Math.abs(Math.round(x / n) * 2 + Math.round(y / n) * 3) % 6]; g.beginPath(); g.moveTo(x + n / 2, y); g.lineTo(x + n, y + n / 2); g.lineTo(x + n / 2, y + n); g.lineTo(x, y + n / 2); g.fill(); g.fillStyle = C[Math.abs(Math.round(x / n) + Math.round(y / n) + 4) % 6]; g.beginPath(); g.moveTo(x + n, y + n / 2); g.lineTo(x + n * 1.5, y + n); g.lineTo(x + n, y + n * 1.5); g.lineTo(x + n / 2, y + n); g.fill(); }
  g.strokeStyle = 'rgba(40,24,16,.75)'; g.lineWidth = 4; for (let k = -h; k < h + w; k += n) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.moveTo(k + h, 0); g.lineTo(k, h); g.stroke(); }
  const cy = arch ? h * 0.46 : r; g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(r, cy, r * 0.56, 0, 7); g.fill(); g.stroke(); g.fillStyle = g.strokeStyle = '#7b2d8b'; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round';
  if (what === 'cross') { g.fillRect(r - 9, cy - 46, 18, 92); g.fillRect(r - 32, cy - 24, 64, 18); }
  if (what === 'fish') { g.beginPath(); g.moveTo(r + 44, cy - 24); g.quadraticCurveTo(r - 20, cy + 52, r - 46, cy); g.quadraticCurveTo(r - 20, cy - 52, r + 44, cy + 24); g.stroke(); }
  if (what === 'dove') { g.beginPath(); g.ellipse(r, cy + 8, 34, 17, 0.2, 0, 7); g.arc(r + 34, cy - 6, 13, 0, 7); g.fill(); g.beginPath(); g.moveTo(r - 18, cy + 4); g.quadraticCurveTo(r - 22, cy - 46, r + 6, cy - 44); g.quadraticCurveTo(r + 16, cy - 16, r + 16, cy + 6); g.fill(); g.beginPath(); g.moveTo(r - 26, cy + 8); g.lineTo(r - 56, cy - 6); g.lineTo(r - 52, cy + 24); g.fill(); }
  if (what === 'heart') { g.beginPath(); g.moveTo(r, cy + 40); g.bezierCurveTo(r - 70, cy - 10, r - 34, cy - 56, r, cy - 18); g.bezierCurveTo(r + 34, cy - 56, r + 70, cy - 10, r, cy + 40); g.fill(); }
  g.restore(); g.strokeStyle = '#5a2f1c'; g.lineWidth = 14; g.stroke();
});
// The church or the school as seen from the street, with a real opening behind the doors.
export function frontage(kind) {
  const g = new T.Group(), solid = new T.Group(), church = kind === 'church', w = church ? 8 : 9, h = church ? 4.4 : 6, half = church ? 0.95 : 1.05, dh = church ? 2.3 : 2.75, wall = church ? '#fff0d9' : '#ffd66e', trim = church ? '#a8472f' : '#2b6cb0', top = church ? h + 3 : h; g.add(solid);
  const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-half, 0); s.lineTo(-half, dh); if (church) s.absarc(0, dh, half, Math.PI, 0, true); else s.lineTo(half, dh); s.lineTo(half, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); if (church) s.lineTo(0, top); s.lineTo(-w / 2, h); s.closePath();
  const panes = [], hole = (x, y, a, b, arch) => { const p = new T.Path(); if (b) { p.moveTo(x - a, y); p.lineTo(x + a, y); p.lineTo(x + a, y + b); if (arch) p.absarc(x, y + b, a, 0, Math.PI, false); else p.lineTo(x - a, y + b); p.closePath(); } else p.absarc(x, y, a, 0, 6.2832, false); s.holes.push(p); panes.push([x, b ? y + (b + (arch ? a : 0)) / 2 : y, a * 2, b ? b + (arch ? a : 0) : a * 2, arch, !b]); };
  if (church) { hole(-2.55, 1.1, 0.55, 1.5, true); hole(2.55, 1.1, 0.55, 1.5, true); hole(0, 4.75, 0.72, 0); } else { for (const x of [-3.2, 3.2]) { hole(x, 1.1, 0.75, 1.25); hole(x, 3.9, 0.75, 1.15); } hole(0, 3.9, 1, 1.15); }
  mesh(new T.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: false, curveSegments: 20 }), wall, 0, 0, -0.35, solid);
  for (const k of [-1, 1]) { box(0.3, h, 5.6, wall, k * (w / 2 - 0.15), h / 2, -3.1, solid); box(0.12, 3.1, 3, '#ffe9c4', k * (half + 0.5), 1.55, -1.85, solid); } box(half * 2 + 1.1, 0.1, 3, '#ffe9c4', 0, 3.35, -1.85, solid); box(half * 2 + 1, 0.12, 3.2, church ? '#a83240' : '#7cc4b8', 0, 0.06, -1.7, solid); box(half * 2 + 0.5, 0.1, 1, church ? '#a83240' : '#7cc4b8', 0, 0.07, 0.5, solid);
  const warm = mesh(new T.PlaneGeometry(half * 2 + 1, 3.2), new T.MeshBasicMaterial({ color: church ? '#ffdf9e' : '#fff0c0' }), 0, 1.7, -3.3, g); warm.castShadow = false;
  if (church) {
    const len = Math.hypot(w / 2, 3) + 0.5, a = Math.atan2(3, w / 2); for (const k of [-1, 1]) { const r = box(len, 0.18, 6.6, trim, k * (w / 4 + 0.05), h + 1.5 + 0.06, -2.9, solid); r.rotation.z = -k * a; }
    box(1.5, 1.5, 1.5, wall, 0, top + 0.45, -0.95, solid); for (const k of [-1, 1]) box(0.5, 0.8, 1.54, '#5b3524', k * 0.36, top + 0.5, -0.95, solid); const roof = mesh(new T.ConeGeometry(1.25, 1.5, 4), trim, 0, top + 1.95, -0.95, solid); roof.rotation.y = Math.PI / 4; box(0.12, 1, 0.12, '#ffd23c', 0, top + 3.1, -0.95, solid); box(0.6, 0.12, 0.12, '#ffd23c', 0, top + 3.25, -0.95, solid); ball(0.26, '#ffd23c', 0, top + 0.45, -0.15, solid).scale.y = 1.15;
  } else {
    box(w + 0.4, 0.35, 6.2, trim, 0, h + 0.1, -2.8, solid, 0.06); box(w + 0.1, 0.16, 0.5, trim, 0, 3.2, -0.05, solid); for (const x of [-1.5, 1.5]) tube(0.13, 0.15, 3.15, '#ffffff', x, 1.6, 0.75, solid); box(3.6, 0.2, 1.5, trim, 0, 3.25, 0.45, solid, 0.04);
    tube(0.055, 0.055, 3.4, '#e9edf0', 3.2, h + 1.7, -0.6, solid, 10); for (const [i, c] of ['#1f8a4c', '#ffffff', '#1f8a4c'].entries()) box(0.5, 0.95, 0.04, c, 3.5 + i * 0.5, h + 2.8, -0.6, solid);
  }
  g.updateMatrixWorld(true); bake(solid);
  const mat1 = (map, e = 0) => new T.MeshLambertMaterial({ map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: e, transparent: church, side: T.DoubleSide }), tex = church ? glass('cross') : canvasTex(128, 96, c => { c.fillStyle = '#3d6675'; c.fillRect(0, 0, 128, 96); c.fillStyle = '#83b3c2'; for (let i = 0; i < 6; i++) c.fillRect(4, 5 + i * 15, 120, 9); c.fillStyle = '#ffffff'; c.fillRect(61, 0, 6, 96); }), pane = mat1(tex), rose = church ? mat1(glass('dove', false)) : pane;
  for (const [x, y, a, b, , round] of panes) { const p = mesh(new T.PlaneGeometry(a + 0.06, b + 0.06), round ? rose : pane, x, y, -0.2, g); p.castShadow = false; }
  const name = mesh(new T.BoxGeometry(church ? 3.3 : 5.2, church ? 0.62 : 0.8, 0.1), sign(church ? 'ṢỌ́Ọ̀ṢÌ  CHURCH' : 'ILÉ ÌWÉ  SCHOOL', church ? '#7b2430' : '#2b6cb0', '#ffffff', 640, church ? 120 : 98), 0, church ? 3.62 : 5.52, church ? 0.06 : 0.08, g); name.castShadow = false;
  g.glow = pane; g.glow2 = rose; g.doors = doorway(g, 0, -0.16, half, dh, church ? '#8f4a2a' : '#1f8a70', church ? '#fff6e6' : '#ffffff', church); g.w = w; return g;
}
