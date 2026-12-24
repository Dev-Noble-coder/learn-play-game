// Finds a way round the furniture. solids are circles {x, z, r}; the answer is a list of points to walk through, one after another.
const S = 0.25, floors = new WeakMap();
export function route({ solids, min, max }, from, to) {
  const W = Math.round((max[0] - min[0]) / S) + 1, H = Math.round((max[1] - min[1]) / S) + 1, at = i => ({ x: min[0] + (i % W) * S, z: min[1] + Math.floor(i / W) * S });
  const free = (x, z, gap) => solids.every(s => Math.hypot(x - s.x, z - s.z) >= s.r + gap);
  const sees = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.1); for (let i = 1; i <= n; i++) if (!free(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n, 0.31)) return false; return true; };
  if (sees(from, to)) return [{ x: to.x, z: to.z }];
  let open = floors.get(solids); if (!open) floors.set(solids, open = Array.from({ length: W * H }, (_, i) => { const p = at(i); return free(p.x, p.z, 0.34); })); // furniture stays put, so this is worked out once for each room
  // Spread out from where she stands, square by square, and remember where each square was reached from.
  const nearest = p => { let best = -1, d = 1e9; open.forEach((ok, i) => { if (!ok) return; const q = at(i), k = Math.hypot(q.x - p.x, q.z - p.z); if (k < d) { d = k; best = i; } }); return best; };
  const a = nearest(from), back = new Int32Array(W * H).fill(-1), list = [a]; back[a] = a;
  for (let n = 0; n < list.length; n++) { const i = list[n], x = i % W, z = Math.floor(i / W); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const u = x + dx, v = z + dz, j = v * W + u; if (u < 0 || v < 0 || u >= W || v >= H || back[j] >= 0 || !open[j]) continue; back[j] = i; list.push(j); } }
  // The reachable square closest to where she wants to go, and then the straightest way there.
  let b = a, d = 1e9; for (const i of list) { const q = at(i), k = Math.hypot(q.x - to.x, q.z - to.z); if (k < d) { d = k; b = i; } }
  const all = []; for (let i = b; i !== a; i = back[i]) all.unshift(at(i)); all.unshift(at(a)); if (free(to.x, to.z, 0.31)) all.push({ x: to.x, z: to.z });
  const out = []; let p = { x: from.x, z: from.z }, i = -1; while (i < all.length - 1) { let j = all.length - 1; while (j > i + 1 && !sees(p, all[j])) j--; p = all[j]; out.push(p); i = j; }
  return out;
}
