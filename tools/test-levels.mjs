// Solves every go-slow puzzle and checks its "fewest moves". Run: node tools/test-levels.mjs
import assert from 'node:assert/strict';
import { solve, moved, solved, range, N } from '../game/js/jam-rules.js';
import { LEVELS, AREAS } from '../game/js/levels.js';
const part = Number(process.argv[2] || 0), parts = Number(process.argv[3] || 1); let slow = 0;
assert.equal(new Set(LEVELS.map(l => l.code)).size, LEVELS.length, 'two puzzles are the same');
LEVELS.forEach((l, n) => {
  if (n % parts !== part) return;
  const used = new Set(); l.pieces.forEach(p => { for (let k = 0; k < p.len; k++) { const c = [p.r + (p.dir === 'v' ? k : 0), p.c + (p.dir === 'h' ? k : 0)]; assert.ok(c.every(v => v >= 0 && v < N) && !used.has(c.join()), `${n}: vehicles overlap`); used.add(c.join()); } });
  assert.ok(l.pieces[0].r === 2 && l.pieces[0].dir === 'h' && !solved(l.pieces));
  const t = performance.now(), s = solve(l.pieces); slow = Math.max(slow, performance.now() - t); assert.equal(s?.length, l.best, `puzzle ${n} should take ${l.best} moves`);
  let ps = l.pieces; for (const m of s) { const [lo, hi] = range(ps, m.i); assert.ok(m.to >= lo && m.to <= hi); ps = moved(ps, m.i, m.to); } assert.ok(solved(ps));
});
console.log(`levels ok: part ${part + 1} of ${parts}, ${LEVELS.length} puzzles in ${AREAS.length} areas, slowest solve ${slow.toFixed(0)} ms`);
