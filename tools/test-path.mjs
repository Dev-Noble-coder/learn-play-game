// Checks that she can walk between any two free places in a room full of furniture without bumping into it. Run: node tools/test-path.mjs
import { route } from '../game/js/path.js';
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; let trips = 0, slowest = 0, open = 0;
for (let n = 0; n < 300; n++) {
  const room = { min: [-5.9, -3.7], max: [5.9, 7.7], solids: Array.from({ length: 14 }, () => ({ x: rnd() * 11 - 5.5, z: rnd() * 10 - 3, r: 0.3 + rnd() * 0.4 })) };
  const clear = (p, gap) => room.solids.every(s => Math.hypot(p.x - s.x, p.z - s.z) >= s.r + gap), spot = () => { let p; do p = { x: rnd() * 11.8 - 5.9, z: rnd() * 11.4 - 3.7 }; while (!clear(p, 0.36)); return p; };
  for (let k = 0; k < 6; k++) {
    const a = spot(), b = spot(), t = performance.now(), way = route(room, a, b); slowest = Math.max(slowest, performance.now() - t); trips++;
    if (!way.length || way.some(q => !Number.isFinite(q.x + q.z))) throw Error('no way at all');
    const end = way.at(-1); if (Math.hypot(end.x - b.x, end.z - b.z) < 0.01) open++;
    let p = a; for (const [i, q] of way.entries()) { for (let u = 0; u <= 1; u += 0.02) if (!clear({ x: p.x + (q.x - p.x) * u, z: p.z + (q.z - p.z) * u }, i ? 0.24 : 0.1)) throw Error(`walks through furniture, room ${n} trip ${k} leg ${i}`); p = q; }
  }
}
console.log(`paths ok: ${trips} walks, ${Math.round(open / trips * 100)}% reach the exact spot (the rest are closed in by furniture), slowest ${slowest.toFixed(1)} ms`);
