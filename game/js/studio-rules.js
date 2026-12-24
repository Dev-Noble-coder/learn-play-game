// The rules of the thinking games in the art room, without any pictures, so that they can be tested.
export const DIRS = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
const key = (x, y) => y * 10 + x;

// The shortest plan from the goat to the food, as a list of directions, or null when there is no way.
export function solve({ n, rocks, from, to }) {
  const seen = new Set([key(...from)]), blocked = new Set(rocks.map(r => key(...r))); let edge = [{ at: from, plan: [] }];
  while (edge.length) {
    const next = [];
    for (const { at, plan } of edge) {
      if (at[0] === to[0] && at[1] === to[1]) return plan;
      for (const d in DIRS) { const x = at[0] + DIRS[d][0], y = at[1] + DIRS[d][1], k = key(x, y); if (x < 0 || y < 0 || x >= n || y >= n || blocked.has(k) || seen.has(k)) continue; seen.add(k); next.push({ at: [x, y], plan: [...plan, d] }); }
    }
    edge = next;
  }
  return null;
}
// Follows a plan and says where he goes and how it ends: 'food', 'bump' or 'short'.
export function follow(map, plan) {
  let [x, y] = map.from; const way = [[x, y]];
  for (const d of plan) { const a = x + DIRS[d][0], b = y + DIRS[d][1]; if (a < 0 || b < 0 || a >= map.n || b >= map.n || map.rocks.some(r => r[0] === a && r[1] === b)) return { way, end: 'bump', to: [a, b] }; x = a; y = b; way.push([x, y]); if (x === map.to[0] && y === map.to[1]) return { way, end: 'food' }; }
  return { way, end: 'short' };
}
const LEVEL = [[4, 1, 2, 3, 1], [4, 3, 3, 4, 1], [4, 4, 4, 5, 2], [5, 6, 5, 6, 2], [5, 7, 6, 7, 3], [5, 8, 6, 8, 3], [5, 9, 7, 9, 4]]; // size, rocks, fewest steps from, to, and turns at least
export const LEVELS = LEVEL.length;
const turns = p => p.reduce((s, d, i) => s + (i > 0 && d !== p[i - 1]), 0);
export function goatMap(level, rnd = Math.random) {
  const [n, r, lo, hi, bend] = LEVEL[Math.min(level, LEVEL.length - 1)], spot = () => [rnd() * n | 0, rnd() * n | 0], same = (a, b) => a[0] === b[0] && a[1] === b[1];
  for (;;) {
    const from = spot(), to = spot(), rocks = []; if (same(from, to)) continue; for (let i = 0; i < 60 && rocks.length < r; i++) { const s = spot(); if (!same(s, from) && !same(s, to) && !rocks.some(q => same(q, s))) rocks.push(s); }
    const map = { n, from, to, rocks }, plan = solve(map); if (plan && plan.length >= lo && plan.length <= hi && turns(plan) >= bend) return { ...map, best: plan.length };
  }
}
// Flood fill for the paint pot: calls paint(from, to, row) for each stretch of pixels that belongs to the same area.
export function flood(w, h, x, y, open, paint) {
  const done = new Uint8Array(w * h), todo = [[x, y]]; if (!open(y * w + x)) return 0; let n = 0;
  while (todo.length) {
    const [a, b] = todo.pop(), row = b * w; if (done[row + a] || !open(row + a)) continue; let l = a, r = a; while (l > 0 && !done[row + l - 1] && open(row + l - 1)) l--; while (r < w - 1 && !done[row + r + 1] && open(row + r + 1)) r++;
    for (let i = l; i <= r; i++) done[row + i] = 1; paint(l, r, b); n += r - l + 1;
    for (const c of [b - 1, b + 1]) if (c >= 0 && c < h) { let on = false; for (let i = l; i <= r; i++) { const k = c * w + i, o = !done[k] && open(k); if (o && !on) todo.push([i, c]); on = o; } }
  }
  return n;
}
export const mixed = (n, rnd = Math.random) => { for (;;) { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } if (a.some((v, i) => v !== i)) return a; } }; // never already in order
