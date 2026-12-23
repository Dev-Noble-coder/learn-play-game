// Go-slow puzzle rules (sliding cars on a 6x6 grid). No drawing in here, so it can be tested on its own.
// A piece is { r, c, len, dir } where dir is 'h' (slides left/right) or 'v' (slides up/down).
// Piece 0 is always the danfo. It sits on row 2 and leaves through the right-hand side.
export const N = 6;

const grid = ps => {
  const g = Array(N * N).fill(-1);
  ps.forEach((p, i) => {
    for (let k = 0; k < p.len; k++) g[(p.r + (p.dir === 'v' ? k : 0)) * N + p.c + (p.dir === 'h' ? k : 0)] = i;
  });
  return g;
};

// How far piece i can slide: [lowest, highest] value of its moving coordinate.
export function range(ps, i) {
  const g = grid(ps), p = ps[i], h = p.dir === 'h';
  const at = v => (h ? g[p.r * N + v] : g[v * N + p.c]);
  let lo = h ? p.c : p.r, hi = lo;
  while (lo > 0 && at(lo - 1) === -1) lo--;
  while (hi + p.len < N && at(hi + p.len) === -1) hi++;
  return [lo, hi];
}

export const pos = p => (p.dir === 'h' ? p.c : p.r);
export const moved = (ps, i, v) => ps.map((p, k) => (k !== i ? p : p.dir === 'h' ? { ...p, c: v } : { ...p, r: v }));
export const solved = ps => ps[0].c + ps[0].len === N;

// Works on bare positions (one number per vehicle), which keeps searching quick enough for a phone.
// slides(start) gives a function that lists every slide [vehicle, new position] open from some positions.
export function slides(start) {
  const n = start.length, len = start.map(p => p.len), line = start.map(p => (p.dir === 'h' ? p.r * N : p.c)), step = start.map(p => (p.dir === 'h' ? 1 : N)), g = new Int8Array(N * N);
  return q => {
    const out = [];
    g.fill(0); for (let i = 0; i < n; i++) for (let k = 0; k < len[i]; k++) g[line[i] + (q[i] + k) * step[i]] = 1;
    for (let i = 0; i < n; i++) for (const d of [-1, 1])
      for (let v = q[i] + d; v >= 0 && v + len[i] <= N && !g[line[i] + (d < 0 ? v : v + len[i] - 1) * step[i]]; v += d) out.push([i, v]);
    return out;
  };
}
export const pack = q => { let k = 0; for (const v of q) k = k * 5 + v; return k; };

// Visits every position that can be reached from `start`, nearest first, until visit(positions) is true.
export function explore(start, visit, most = Infinity) {
  const open = slides(start), first = start.map(pos), seen = new Map([[pack(first), 0]]), at = [first], from = [-1], move = [null];
  for (let h = 0; h < at.length; h++) {
    if (visit(at[h])) return { at, seen, from, move, found: h };
    if (at.length > most) return { at, seen, from, move, found: -1, cut: true };
    for (const [i, v] of open(at[h])) {
      const t = at[h].slice(); t[i] = v; const k = pack(t);
      if (!seen.has(k)) { seen.set(k, at.length); at.push(t); from.push(h); move.push({ i, to: v }); }
    }
  }
  return { at, seen, from, move, found: -1 };
}

// Shortest list of moves [{ i, to }] that frees the danfo, or null if it cannot be done.
export function solve(start) {
  const { from, move, found } = explore(start, q => q[0] + start[0].len === N);
  if (found < 0) return null;
  const out = []; for (let h = found; from[h] >= 0; h = from[h]) out.unshift(move[h]);
  return out;
}
