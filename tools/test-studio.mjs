// Checks the thinking games of the art room. Run: node tools/test-studio.mjs
import assert from 'node:assert/strict';
import { solve, follow, goatMap, flood, mixed, LEVELS } from '../game/js/studio-rules.js';
import { STUDIO, TASKS } from '../game/js/studio-words.js';

let n = 0; const steps = [];
for (let level = 0; level < LEVELS + 2; level++) for (let i = 0; i < 700; i++) {
  const m = goatMap(level), p = solve(m), r = follow(m, p); n++; assert.equal(r.end, 'food'); assert.equal(p.length, m.best); assert.equal(r.way.length, m.best + 1); (steps[level] ||= []).push(m.best);
  if (p.length > 1) assert.equal(follow(m, p.slice(0, -1)).end, 'short'); const wall = follow({ ...m, rocks: [], from: [0, 0], to: [m.n - 1, m.n - 1] }, ['left']); assert.equal(wall.end, 'bump'); if (m.rocks.length) { const [x, y] = m.rocks[0]; if (x > 0) assert.equal(follow({ ...m, from: [x - 1, y], to: [-9, -9] }, ['right']).end, 'bump'); }
}
assert.equal(solve({ n: 3, rocks: [[1, 0], [0, 1]], from: [0, 0], to: [2, 2] }), null);
// The paint pot fills its own area, stops at a line, and never colours a pixel twice.
for (let i = 0; i < 60; i++) { const w = 40, h = 30, wall = new Uint8Array(w * h), hit = new Uint8Array(w * h); for (let y = 0; y < h; y++) wall[y * w + 18] = 1; for (let k = 0; k < 200; k++) wall[Math.random() * w * h | 0] = 1; const y = Math.random() * h | 0; wall[y * w + 3] = 0; const c = flood(w, h, 3, y, k => !wall[k], (l, r, b) => { for (let x = l; x <= r; x++) { assert.equal(hit[b * w + x]++, 0); assert.ok(x < 18 && !wall[b * w + x]); } }); assert.equal(c, hit.reduce((a, b) => a + b)); }
{ const w = 9, h = 9, hit = new Set(); flood(w, h, 4, 4, k => !(k % w === 2 || k % w === 6 || (k / w | 0) === 2 || (k / w | 0) === 6), (l, r, y) => { for (let x = l; x <= r; x++) hit.add(y * w + x); }); assert.equal(hit.size, 9); }
for (let i = 0; i < 500; i++) { const a = mixed(4); assert.deepEqual([...a].sort(), [0, 1, 2, 3]); assert.notDeepEqual(a, [0, 1, 2, 3]); }
for (const t of TASKS) assert.ok(STUDIO[t]);
console.log(`studio ok: ${n} goat puzzles can all be solved, with ${steps.map(s => `${Math.min(...s)}-${Math.max(...s)}`).join(', ')} steps; the paint pot stays inside the lines; ${Object.keys(STUDIO).length} lines`);
