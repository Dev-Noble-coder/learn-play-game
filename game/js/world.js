// The street itself: ground, houses, sky, string lights, traffic, people and fireworks.
import * as T from '../lib/three.module.js';
import { mesh, box, ball, tube, mat, bake, canvasTex, sign, ankara, person, vehicle, shadeTree, palms, goat, house, food, frontage } from './models.js';
import { snowFront, xmasTree } from './snow.js';
import { season } from './christmas.js';
import { FOODS } from './words.js';

const C = c => new T.Color(c);
// Four moments of the day. Each neighbour she helps moves the sky on by one.
const DAY = [
  { top: '#3f9fd6', low: '#ffe3b8', sun: '#fff0d2', si: 2.7, sky: '#d5ecff', gnd: '#c99a6c', hi: 2.05, at: [-9, 15, 10] },
  { top: '#5a93cf', low: '#ffc27d', sun: '#ffcb82', si: 2.8, sky: '#ffe3c4', gnd: '#bd8157', hi: 1.8, at: [-14, 11, 9] },
  { top: '#4b4c9c', low: '#ff8d63', sun: '#ff9b62', si: 2.1, sky: '#c9a5d8', gnd: '#94606a', hi: 1.6, at: [-17, 8, 8] },
  { top: '#10153f', low: '#51407f', sun: '#a9b8ff', si: 1.25, sky: '#6c74c4', gnd: '#5a4668', hi: 1.5, at: [9, 15, 9] },
].map(d => ({ ...d, top: C(d.top), low: C(d.low), sun: C(d.sun), sky: C(d.sky), gnd: C(d.gnd), at: new T.Vector3(...d.at) }));

export const MAMA = new T.Vector3(-9, 0, -5.6), BABA = new T.Vector3(8, 0, 9.3), BISI = new T.Vector3(16.5, 0, 4.7);

export function buildWorld(scene) {
  const W = { solids: [], cars: [], tods: 0, force: null, night: 0, lit: [0, 0, 0], flow: false, words: [] };
  const street = new T.Group(); scene.add(street); W.street = street;
  const solid = (x, z, r) => W.solids.push({ x, z, r });

  /* light and sky */
  const hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1), sun = new T.DirectionalLight(0xffffff, 2);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 60 });
  scene.add(hemi, sun, sun.target); W.sun = sun;
  scene.fog = new T.Fog(0xffffff, 34, 95);
  const skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: C('#fff') }, low: { value: C('#fff') } },
    vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 v;uniform vec3 top,low;void main(){float h=normalize(v).y;gl_FragColor=vec4(mix(low,top,smoothstep(-.02,.5,h)),1.);\n#include <colorspace_fragment>\n}' });
  const sky = new T.Mesh(new T.SphereGeometry(150, 32, 20), skyMat); sky.renderOrder = -2; scene.add(sky); W.sky = sky;
  const dot = canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.18, 'rgba(255,255,255,.75)'); r.addColorStop(0.5, 'rgba(255,255,255,.18)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const points = (pos, size, color, op = 1) => { const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); if (color) b.setAttribute('color', new T.Float32BufferAttribute(color, 3)); return new T.Points(b, new T.PointsMaterial({ size, map: dot, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, vertexColors: !!color, fog: false })); };
  const st = []; for (let i = 0; i < 260; i++) { const h = k => Math.abs(Math.sin(i * k) * 43758.5453) % 1, a = h(12.9898) * 6.283, y = 0.1 + h(78.233) * 0.82, r = Math.sqrt(1 - y * y); st.push(Math.cos(a) * r * 140, y * 140, Math.sin(a) * r * 140); }
  const stars = points(st, 1.9, null, 0); sky.add(stars);

  /* ground */
  const flat = (w, d, m, x, y, z) => { const o = mesh(new T.PlaneGeometry(w, d), m, x, y, z, street); o.rotation.x = -Math.PI / 2; o.castShadow = false; return o; };
  flat(260, 200, '#d9a673', 0, -0.03, 0);
  const road = canvasTex(256, 256, g => { g.fillStyle = '#5b5a63'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 520; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.05)'; g.fillRect((i * 97) % 256, (i * 57) % 256, 5, 3); } g.fillStyle = '#ffe9b0'; g.fillRect(30, 123, 130, 9); g.fillStyle = '#e9e2d4'; g.fillRect(0, 5, 256, 6); g.fillRect(0, 245, 256, 6); }, [32, 1]);
  flat(190, 7, new T.MeshLambertMaterial({ map: road }), 0, 0.01, 0);
  const pave = canvasTex(128, 128, g => { g.fillStyle = '#e6d3bb'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#dcc5a8'; g.fillRect(0, 0, 63, 63); g.fillRect(65, 65, 63, 63); }, [80, 2]);
  for (const [z, d] of [[-5.75, 4.5], [4.5, 2]]) { const k = box(190, 0.16, d, new T.MeshLambertMaterial({ map: pave }), 0, 0.02, z, street); k.castShadow = false; }
  const lawn = mesh(new T.CircleGeometry(1, 48), '#8fbf5a', 6, 0.02, 11.6, street); lawn.scale.set(15, 6.4, 1); lawn.rotation.x = -Math.PI / 2; lawn.castShadow = false;
  for (let i = 0; i < 7; i++) flat(0.55, 6.2, '#f6efe2', -2.4 + i * 0.95, 0.02, 0).castShadow = false;

  /* houses and skyline */
  W.festive = season(); W.houses = [
    { w: 7, h: 5.8, wall: '#f2a65a', trim: '#fff3df', roof: '#b4513a', name: 'TAILOR', bg: '#7b2d5c', fg: '#ffe9f2' },
    { w: 8, door: 'church' },
    { w: 7, h: 5.8, wall: '#ef7f6d', trim: '#ffeede', roof: '#a8472f', name: 'BUKA', bg: '#ffd23c', fg: '#17130f' },
    { w: 8.4, h: 8.7, wall: '#ffd36b', trim: '#ffffff', roof: '#b4513a', balcony: 1, name: 'ILÉ AYÒ', bg: '#1f6f54', fg: '#fff6d8' },
    { w: 7, h: 5.8, wall: '#8bb6e0', trim: '#ffffff', roof: 'flat', tank: 1, name: 'BARBER', bg: '#d8322c', fg: '#ffffff' },
    { w: 8, door: 'snow' },
    { w: 9, door: 'school' },
    { w: 8, h: 8.7, wall: '#e8965a', trim: '#fff1dd', roof: 'flat', tank: 1, balcony: 1 },
  ];
  let x = -31.5; const glows = []; W.doors = {};
  W.houses.forEach((o, i) => {
    if (o.door) { const g = o.door === 'snow' ? snowFront(W.festive) : frontage(o.door); if (g.santa) W.santa = g.santa; g.position.set(x + o.w / 2, 0.02, -8.6); street.add(g); glows.push(g.glow); if (g.glow2 !== g.glow) glows.push(g.glow2); W.doors[o.door] = { id: o.door, g, at: g.position.clone(), doors: g.doors }; x += o.w + 0.55; return; }
    const g = house(o, i + 1); g.position.set(x + o.w / 2, 0, -8.6); street.add(g); glows.push(g.glow); g.userData.word = 'ile'; g.userData.lift = o.h * 0.6; W.words.push(g); x += o.w + 0.55; });
  const far = new T.Group(); street.add(far);
  for (let i = 0; i < 34; i++) { const h = 11 + ((i * 7919) % 17), w = 4 + (i * 31) % 5; box(w, h, 4, ['#c9a7a0', '#b99aa6', '#d2b19d'][i % 3], -78 + i * 4.8, h / 2, -40 - (i % 4) * 7, far).castShadow = false; }
  bake(far).children.forEach(m => { m.castShadow = m.receiveShadow = false; });

  /* plants */
  const tree = shadeTree(1); tree.position.set(9.6, 0, 7); street.add(tree); solid(9.6, 7, 0.7); tree.userData.word = 'igi'; tree.userData.lift = 4.4; W.words.push(tree); W.leaves = tree.leaves;
  const spots = [[-24, 7.2, 5.2, 0.8], [-15.5, 7.6, 6, -0.7], [22.5, 8.2, 5.6, 0.9], [27, 6.6, 6.3, -0.6], [-29, 9, 6, 0.5], [-33, -5.5, 7, 0.7]];
  const pm = palms(spots); street.add(pm); spots.forEach(([a, b]) => solid(a, b, 0.4)); pm.userData.word = 'igi'; pm.userData.touch = true; W.words.push(pm);
  const tufts = new T.Group(); street.add(tufts);
  for (let i = 0; i < 44; i++) { const a = i * 2.4, r = 0.35 + (i % 9) / 14, px = 6 + Math.cos(a) * r * 14.5, pz = 11.6 + Math.sin(a) * r * 6; if (Math.hypot(px - 8, pz - 10.4) < 2.6) continue; ball(0.05, '#4f9a45', px, 0.12, pz, tufts); ball(0.085, ['#ff5d73', '#ffffff', '#ffb02e', '#c86bd8'][i % 4], px, 0.22, pz, tufts); }
  bake(tufts);
  if (W.festive) { W.xmas = xmasTree(0.95); W.xmas.position.set(-7, 0, 8.4); street.add(W.xmas); solid(-7, 8.4, 1.5); }

  /* market stall */
  const stall = new T.Group(); stall.position.set(MAMA.x, 0, MAMA.z); street.add(stall); W.stall = stall;
  const table = mesh(new T.BoxGeometry(4, 0.12, 1.5), '#a8693f', 0, 0.86, 0.95, stall); table.rotation.x = 0.2;
  box(3.9, 0.78, 0.08, '#c9824f', 0, 0.4, 1.6, stall); for (const s of [-1.9, 1.9]) { box(0.1, 0.8, 1.2, '#8f5633', s, 0.4, 0.95, stall); tube(0.05, 0.05, 2.9, '#f4ead9', s, 1.45, 1.55, stall, 10); tube(0.05, 0.05, 3.1, '#f4ead9', s, 1.55, -0.6, stall, 10); }
  for (let i = 0; i < 8; i++) { const a = box(0.55, 0.07, 2.9, i % 2 ? '#ffffff' : '#e8344e', -1.93 + i * 0.55, 3.02, 0.5, stall); a.rotation.x = 0.09; mesh(new T.CylinderGeometry(0.275, 0.275, 0.06, 18, 1, false, Math.PI / 2, Math.PI), i % 2 ? '#ffffff' : '#e8344e', -1.93 + i * 0.55, 2.86, 1.95, stall).rotation.x = Math.PI / 2 ; }
  tube(0.42, 0.3, 0.3, '#d8a04e', 2.45, 0.16, 1.3, stall, 20); mesh(new T.TorusGeometry(0.42, 0.045, 8, 24), '#b97f35', 2.45, 0.31, 1.3, stall).rotation.x = Math.PI / 2;
  bake(stall); W.foods = {};
  Object.keys(FOODS).forEach((k, i) => { const f = food(k), col = i % 5, row = i / 5 | 0; f.position.set(-1.52 + col * 0.76, row ? 0.83 : 0.99, row ? 1.4 : 0.55); f.rotation.x = 0.2; f.userData.home = f.position.clone(); f.userData.food = k; stall.add(f); W.foods[k] = f; });
  W.basket = new T.Vector3(2.45, 0.42, 1.3);
  for (let d = -2.2; d <= 2.6; d += 0.8) solid(MAMA.x + d, MAMA.z + 0.9, 0.95);

  /* people */
  const add = (p, v, ry = 0) => { p.position.copy(v); p.rotation.y = ry; street.add(p); return p; };
  W.mama = add(person({ skin: '#7a4a30', cloth: ankara(['#8a2f7c', '#ffc93c', '#ffffff'], 1), hair: 'gele', gele: '#ffb02e', beads: '#ff5d73', shoes: '#5a2a4e', size: 1.32 }), MAMA.clone().add(new T.Vector3(0, 0, -0.35)));
  W.baba = add(person({ skin: '#6b4129', cloth: ankara(['#f2f6fb', '#3f7fc0', '#1d4e89'], 2), hair: 'fila', fila: '#1d4e89', shoes: '#3a2a20', size: 1.28 }), BABA.clone().setY(0.12)); W.baba.sit(); solid(BABA.x, BABA.z, 0.7);
  const stool = tube(0.4, 0.34, 0.5, '#8f5633', BABA.x, 0.25, BABA.z - 0.05, street); stool.scale.x = 1.4;
  W.bisi = add(person({ skin: '#5f3a26', cloth: '#f6ecd6', trousers: '#7b2430', hair: 'cap', hat: '#7b2430', beads: '#ffd23c', shoes: '#17130f', size: 1.24 }), BISI, 0); box(0.36, 0.3, 0.04, '#ff8a1f', 0, 0.68, 0.235, W.bisi.torso).castShadow = false; solid(BISI.x, BISI.z, 0.55);
  W.walkers = [
    [{ skin: '#7d4c33', cloth: ankara(['#1f8a70', '#ffe066', '#ff6b4a'], 0), hair: 'low', tray: true, shoes: '#ff8a1f', size: 1.2 }, -6.9, 0.8, -22],
    [{ skin: '#5c3a28', cloth: ankara(['#ff7a45', '#fff1c9', '#2b4c9b'], 2), trousers: '#2b3a5c', hair: 'low', shoes: '#ffffff', size: 1.22 }, 4.9, -0.7, 4],
    [{ skin: '#86543a', cloth: ankara(['#e84a7f', '#ffffff', '#ffd23c'], 1), hair: 'bun', shoes: '#ffd23c', size: 0.95 }, 5.3, 0.62, -20],
    [{ skin: '#6b4129', cloth: '#ffffff', trousers: '#3a6ea5', hair: 'low', shoes: '#d8322c', size: 1.2 }, -7.2, -0.75, 17],
  ].map(([o, z, v, sx]) => { const p = add(person(o), new T.Vector3(sx, 0.09, z), v > 0 ? Math.PI / 2 : -Math.PI / 2); p.userData = { v, z, wait: 0 }; return p; });
  W.goat = goat(); W.goat.position.set(2.5, 0, 9); street.add(W.goat); W.goat.userData = { word: 'ewure', lift: 1.2, to: new T.Vector3(2.5, 0, 9), rest: 2 }; W.words.push(W.goat);

  /* ayò table: carved board with 12 pits and two end bowls */
  const ayo = new T.Group(); ayo.position.set(BABA.x, 0, BABA.z + 1.15); street.add(ayo); W.ayo = ayo;
  for (const s of [-1, 1]) box(0.16, 0.5, 0.85, '#6d3f22', s * 1.2, 0.25, 0, ayo, 0.04);
  box(3.96, 0.2, 1.2, '#9a5a2e', 0, 0.6, 0, ayo, 0.09); box(3.8, 0.04, 1.06, '#b87340', 0, 0.7, 0, ayo, 0.018);
  W.pits = [];
  for (let i = 0; i < 12; i++) { const px = i < 6 ? -1.25 + i * 0.5 : 1.25 - (i - 6) * 0.5, pz = i < 6 ? 0.26 : -0.26; W.pits.push(new T.Vector3(px, 0.715, pz)); tube(0.205, 0.205, 0.012, '#5f3218', px, 0.72, pz, ayo, 26); mesh(new T.TorusGeometry(0.21, 0.02, 8, 28), '#d08a50', px, 0.724, pz, ayo).rotation.x = Math.PI / 2; }
  for (const s of [-1, 1]) { const b = tube(0.19, 0.19, 0.012, '#5f3218', s * 1.69, 0.72, 0, ayo, 26); b.scale.z = 2.1; const r = mesh(new T.TorusGeometry(0.195, 0.02, 8, 28), '#d08a50', s * 1.69, 0.724, 0, ayo); r.rotation.x = Math.PI / 2; r.scale.y = 2.1; }
  bake(ayo); W.stores = [new T.Vector3(1.69, 0.72, 0), new T.Vector3(-1.69, 0.72, 0)];
  W.pitGlow = W.pits.map(p => { const m = new T.Mesh(new T.RingGeometry(0.205, 0.25, 32), new T.MeshBasicMaterial({ color: '#ffe066', transparent: true, opacity: 0 })); m.position.copy(p).setY(0.752); m.rotation.x = -Math.PI / 2; ayo.add(m); return m; });
  W.seeds = new T.InstancedMesh(new T.SphereGeometry(0.056, 12, 9), new T.MeshLambertMaterial({ color: '#ffffff' }), 48); W.seeds.castShadow = true; W.seeds.frustumCulled = false; ayo.add(W.seeds);
  for (let i = 0; i < 48; i++) W.seeds.setColorAt(i, C(['#8fa39a', '#a7b8ab', '#78908a', '#bcc6b2'][i % 4]));
  for (const d of [-1.7, -0.6, 0.6, 1.7]) solid(BABA.x + d, BABA.z + 1.15, 0.65);

  /* traffic: jammed until the go-slow is cleared */
  const right = [['danfo'], ['car', '#d8322c'], ['okada', '#2f9e8f'], ['car', '#ffffff'], ['molue'], ['icecream'], ['lorry', '#6a5acd'], ['car', '#e88ab0'], ['danfo'], ['police', '#1d3b78']];
  const left = [['tanker', '#2b6cb0'], ['taxi', '#ffc21a'], ['keke'], ['brt'], ['okada', '#d8322c'], ['danfo'], ['ambulance'], ['car', '#2f9e8f'], ['brt', '#c9302c'], ['keke']];
  const lane = (dir, list) => { let ahead = 5.4, behind = -15; list.forEach(([k, c], i) => {
    const v = vehicle(k, c), h = v.length / 2; let x; if (i < 7) { x = ahead + h; ahead += v.length + 1.5; } else { x = behind - h; behind -= v.length + 6; }
    v.position.set(x, 0, dir * 1.75); v.rotation.y = dir > 0 ? 0 : Math.PI; v.userData = { dir, v: 0, word: 'oko', lift: 2.3, n: i, look: k + (c || ''), hop: 0 }; street.add(v); W.cars.push(v); W.words.push(v);
  }); };
  lane(1, right); lane(-1, left);

  /* poles, wires and three groups of string lights */
  const bulbs = [], poles = new T.Group(); street.add(poles);
  const wire = new T.LineBasicMaterial({ color: '#3a2f3a' }), col = ['#ffd23c', '#ff4d6a', '#4fe08a', '#5ec3ff', '#ff9a3c'].map(C);
  const strand = (a, b, n, sag, k) => { const pts = []; for (let i = 0; i <= n * 2; i++) { const t = i / (n * 2), p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * sag; pts.push(p); if (i % 2) bulbs.push({ p: p.clone().setY(p.y - 0.11), k, c: col[bulbs.length % 5], s: Math.random() * 7 }); } street.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), wire)); };
  const V = (a, b, c) => new T.Vector3(a, b, c), px = [-28, -23.6, -14, -4.6, 3.4, 8.4, 18, 27.6], group = v => (v < -4.7 ? 0 : v < 12 ? 1 : 2);
  px.forEach((p, i) => {
    for (const z of [-3.75, 5.2]) { tube(0.06, 0.08, 5.6, '#7d5a44', p, 2.8, z, poles, 10); ball(0.12, '#ffd23c', p, 5.65, z, poles); solid(p, z, 0.18); }
    strand(V(p, 5.5, -3.75), V(p, 5.5, 5.2), 13, 1.1, group(p));
    if (px[i + 1] !== undefined) { const m = group((p + px[i + 1]) / 2); strand(V(p, 5.5, -3.75), V(px[i + 1], 5.5, -3.75), 11, 0.8, m); strand(V(p, 5.5, -3.75), V(px[i + 1], 5.5, 5.2), 14, 1.2, m); }
  });
  bake(poles);
  const bm = new T.InstancedMesh(new T.SphereGeometry(0.085, 10, 8), new T.MeshBasicMaterial({ fog: false }), bulbs.length), d = new T.Object3D();
  bulbs.forEach((b, i) => { d.position.copy(b.p); d.updateMatrix(); bm.setMatrixAt(i, d.matrix); bm.setColorAt(i, b.c); }); street.add(bm);
  const halo = points(bulbs.flatMap(b => b.p.toArray()), 1.15, bulbs.flatMap(b => b.c.toArray())); halo.frustumCulled = false; street.add(halo);
  const lamps = [[-9, -1], [6, 5], [17, 2]].map(([a, b]) => { const l = new T.PointLight('#ffb45e', 0, 22, 1.5); l.position.set(a, 4.6, b); street.add(l); return l; });

  /* small notice for what comes next */
  const bd = new T.Group(); bd.position.set(-26, 0, 6.4); bd.rotation.y = 0.35; street.add(bd); for (const s of [-1.1, 1.1]) tube(0.07, 0.08, 2.4, '#8f5633', s, 1.2, 0, bd, 10); bake(bd); mesh(new T.BoxGeometry(3, 1.1, 0.12), sign('BEACH: OPENING SOON', '#2b9fc4', '#ffffff', 512, 188), 0, 1.95, 0.08, bd); solid(-26, 6.4, 1.1);

  /* oranges for the helping game */
  W.oranges = Array.from({ length: 5 }, () => { const o = new T.Group(); ball(0.3, '#ff8a1f', 0, 0.3, 0, o); const l = ball(0.12, '#2e8b45', 0.1, 0.62, 0, o); l.scale.set(1.3, 0.35, 0.7); l.rotation.z = 0.4; o.visible = false; street.add(o); return o; });

  /* fireworks */
  const FN = 900, fp = new Float32Array(FN * 3).fill(-999), fc = new Float32Array(FN * 3), fire = points(fp, 0.85, fc), sparks = Array.from({ length: FN }, () => ({ life: 0 })); fire.frustumCulled = false; street.add(fire); let head = 0;
  W.burst = (x, y, z) => { const c = col[Math.random() * 5 | 0]; for (let i = 0; i < 90; i++) { const s = sparks[head], u = Math.random() * 2 - 1, a = Math.random() * 6.283, r = Math.sqrt(1 - u * u), v = 4.6 + Math.random() * 1.6; Object.assign(s, { life: 1.7 + Math.random() * 0.5, c, vx: Math.cos(a) * r * v, vy: u * v, vz: Math.sin(a) * r * v }); fp.set([x, y, z], head * 3); head = (head + 1) % FN; } };

  const mix = (a, b, t, k, out) => out.copy(a[k]).lerp(b[k], t), cur = { sun: C('#fff'), sky: C('#fff'), gnd: C('#fff'), at: new T.Vector3() };
  let twinkle = 0;
  W.update = (dt, t, focus, me, still, noon) => { // the puzzle always gets clear daylight
    W.tods += Math.min(1, dt * 0.55) * ((W.force ?? W.lit.reduce((a, b) => a + (b ? 1 : 0), 0)) - W.tods); // the settings can hold the sky at one time of day
    const tod = noon ? W.indoors || 0 : W.tods, i = Math.min(2, tod | 0), f = tod - i, A = DAY[i], B = DAY[i + 1]; W.night = T.MathUtils.smoothstep(tod, 1.2, 2.9);
    mix(A, B, f, 'top', skyMat.uniforms.top.value); mix(A, B, f, 'low', skyMat.uniforms.low.value); scene.fog.color.copy(skyMat.uniforms.low.value);
    sun.color.copy(mix(A, B, f, 'sun', cur.sun)); sun.intensity = T.MathUtils.lerp(A.si, B.si, f); hemi.color.copy(mix(A, B, f, 'sky', cur.sky)); hemi.groundColor.copy(mix(A, B, f, 'gnd', cur.gnd)); hemi.intensity = T.MathUtils.lerp(A.hi, B.hi, f);
    mix(A, B, f, 'at', cur.at); sun.target.position.copy(focus); sun.position.copy(focus).addScaledVector(cur.at, 1.5);
    stars.material.opacity = W.night * 0.9; for (const g of glows) g.emissiveIntensity = W.night * 1.05;
    lamps.forEach((l, k) => { l.intensity = (W.lit[k] ? 1 : 0) * (6 + W.night * 42); });
    if ((twinkle -= dt) < 0) { // bulbs only need a new colour a few times a second
      twinkle = 0.12; const c = C('#000'), hc = halo.geometry.attributes.color;
      bulbs.forEach((b, n) => { const v = W.lit[b.k] ? (still ? 0.9 : 0.72 + 0.28 * Math.sin(t * 2.6 + b.s)) : 0; c.copy(b.c).multiplyScalar(v ? 0.45 + v * 0.75 : 0.22); bm.setColorAt(n, c); const h = v * (0.28 + W.night * 0.5); hc.setXYZ(n, b.c.r * h, b.c.g * h, b.c.b * h); });
      bm.instanceColor.needsUpdate = hc.needsUpdate = true;
    }
    for (const v of W.cars) {
      const u = v.userData; let want = W.flow || (u.dir > 0 ? v.position.x < -13 : false) ? 4.2 : 0;
      const gap = o => (o.x - v.position.x) * u.dir;
      const g = gap(me); if (g > 0 && g < 6.5 && Math.abs(me.z - v.position.z) < 1.9) want = 0;
      for (const o of W.cars) if (o !== v && o.userData.dir === u.dir) { const q = gap(o.position); if (q > 0 && q < (o.length + v.length) / 2 + 2.2) want = Math.min(want, o.userData.v * 0.9); }
      u.v += (want - u.v) * Math.min(1, dt * 2.5); v.position.x += u.v * u.dir * dt; if (v.position.x * u.dir > 56) v.position.x = -56 * u.dir;
      u.hop = Math.max(0, u.hop - dt); v.position.y = Math.abs(Math.sin(t * (u.v > 0.5 ? 9 : 14) + u.n * 2)) * (u.v > 0.5 ? 0.025 : 0.01) + Math.abs(Math.sin(u.hop * 8)) * u.hop * 0.35;
    }
    for (const p of W.walkers) { const u = p.userData; const near = Math.hypot(me.x - p.position.x, me.z - p.position.z) < 1.5; u.sp = (u.sp ?? 1) + ((near ? 0 : 1) - (u.sp ?? 1)) * Math.min(1, dt * 5); p.position.x += u.v * u.sp * dt; if (p.position.x * Math.sign(u.v) > 32) p.position.x *= -1; p.pose(t * 0.75 + u.z, u.sp * 0.7); }
    const go = W.goat, gu = go.userData, dx = gu.to.x - go.position.x, dz = gu.to.z - go.position.z, dd = Math.hypot(dx, dz);
    if (dd > 0.1) { go.position.x += dx / dd * dt * 0.7; go.position.z += dz / dd * dt * 0.7; go.rotation.y = Math.atan2(dx, dz); go.position.y = Math.abs(Math.sin(t * 9)) * 0.05; } else if ((gu.rest -= dt) < 0) { gu.rest = 3 + Math.random() * 5; gu.to.set(-1 + Math.random() * 5, 0, 7.5 + Math.random() * 4); }
    W.mama.pose(t, 0, W.mama.wave || 0); W.baba.pose(t + 2, 0, W.baba.wave || 0); W.bisi.pose(t + 4, 0, W.bisi.wave || 0); W.santa?.pose(t + 1, 0, 1); W.xmas?.shine(dt, t);
    for (let n = 0; n < FN; n++) { const s = sparks[n]; if (s.life <= 0) continue; s.life -= dt; s.vy -= 2.6 * dt; const k = 1 - 0.9 * dt; s.vx *= k; s.vy *= k; s.vz *= k; fp[n * 3] += s.vx * dt; fp[n * 3 + 1] += s.vy * dt; fp[n * 3 + 2] += s.vz * dt; const b = Math.max(0, Math.min(1, s.life)); fc.set([s.c.r * b, s.c.g * b, s.c.b * b], n * 3); if (s.life <= 0) fp[n * 3 + 1] = -999; }
    fire.geometry.attributes.position.needsUpdate = fire.geometry.attributes.color.needsUpdate = true;
  };
  return W;
}

// The go-slow board lives far away from the street, so its camera sees nothing else.
export function buildLot(scene) {
  const g = new T.Group(); g.position.set(0, 0, 400); g.visible = false; scene.add(g);
  const slab = (w, d, c, x, y, z) => { const o = mesh(new T.PlaneGeometry(w, d), c, x, y, z, g); o.rotation.x = -Math.PI / 2; o.castShadow = false; return o; };
  g.userData.ground = slab(120, 120, new T.MeshLambertMaterial({ color: '#d9a673' }), 0, -0.05, 0);
  slab(6, 6, new T.MeshLambertMaterial({ map: canvasTex(384, 384, c => { c.fillStyle = '#5b5a63'; c.fillRect(0, 0, 384, 384); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 2; for (let i = 0; i <= 6; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, 384); c.moveTo(0, i * 64); c.lineTo(384, i * 64); c.stroke(); } c.fillStyle = 'rgba(255,210,60,.2)'; c.fillRect(0, 128, 384, 64); }) }), 0, 0, 0);
  slab(34, 1, '#5b5a63', 20, 0.002, -0.5); for (let i = 0; i < 12; i++) slab(0.5, 0.07, '#ffe9b0', 3.9 + i, 0.012, -0.5);
  const kerb = (w, d, x, z) => { const n = Math.round(Math.max(w, d) / 0.5); for (let i = 0; i < n; i++) { const o = (i + 0.5) / n - 0.5; box(w > d ? w / n : w, 0.24, d >= w ? d / n : d, i % 2 ? '#17130f' : '#ffd23c', x + (w > d ? o * w : 0), 0.1, z + (d >= w ? o * d : 0), g); } };
  kerb(6.5, 0.24, 0, -3.13); kerb(6.5, 0.24, 0, 3.13); kerb(0.24, 6, -3.13, 0); kerb(0.24, 2, 3.13, -2); kerb(0.24, 3, 3.13, 1.5);
  for (const [x, z] of [[-4.4, -2.2], [-4.6, 1.4], [4.6, 2.2], [4.7, -2.7], [-2, -4.5], [1.6, -4.6]]) { ball(0.5, '#4a9c4c', x, 0.3, z, g); ball(0.36, '#58ad54', x + 0.42, 0.24, z + 0.2, g); for (let i = 0; i < 5; i++) ball(0.07, ['#ff5d73', '#ffffff'][i % 2], x + Math.cos(i * 1.4) * 0.36, 0.62, z + Math.sin(i * 1.4) * 0.3, g); }
  g.updateMatrixWorld(true); bake(g); return g;
}
export { person, vehicle, ankara };
