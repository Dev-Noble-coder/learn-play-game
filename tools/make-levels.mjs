// Finds go-slow puzzles: tries random layouts, explores every position each one can reach, and keeps
// starting positions that need the right number of moves. Every puzzle is solved before it is kept.
// Run: node tools/make-levels.mjs      Writes game/js/levels.js. Uses up to six workers, and stops after about 45 seconds.
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { explore, slides, pack, N } from '../game/js/jam-rules.js';

const EACH = 60; // puzzles in each area
const AREAS = [ // name, fewest moves from and to, number of vehicles from and to
  ['Yaba', 2, 5, 4, 8], ['Surulere', 6, 9, 7, 11], ['Ikeja', 10, 13, 9, 12], ['Ojuelegba', 14, 17, 10, 13], ['Oshodi', 18, 50, 10, 13]];
const code = ps => ps.map(p => `${p.r}${p.c}${p.len}${p.dir}`).join('');

if (!isMainThread) {
  let seed = workerData.seed; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32), int = n => Math.floor(rnd() * n);
  const pool = []; // the hardest layouts so far: changing one vehicle in a hard puzzle often gives another hard one
  const layout = (count, base) => {
    const used = new Set(), ps = [];
    const put = p => { const cells = Array.from({ length: p.len }, (_, k) => (p.r + (p.dir === 'v' ? k : 0)) * N + p.c + (p.dir === 'h' ? k : 0)); if (cells.some(c => used.has(c))) return; cells.forEach(c => used.add(c)); ps.push(p); };
    if (base) { const skip = 1 + int(base.length - 1); base.forEach((p, i) => { if (i !== skip) put(p); }); } else put({ r: 2, c: int(4), len: 2, dir: 'h' });
    for (let t = 0; t < 90 && ps.length < count; t++) { const len = rnd() < 0.28 ? 3 : 2, dir = rnd() < 0.55 ? 'v' : 'h', a = int(N), b = int(N - len + 1); if (dir === 'h' && a === 2) continue; put(dir === 'v' ? { r: b, c: a, len, dir } : { r: a, c: b, len, dir }); }
    return ps;
  };
  const end = Date.now() + workerData.ms; let turn = workerData.seed % 5, stop = false; const full = new Set();
  parentPort.on('message', m => { if (m === 'stop') stop = true; else full.add(m); });
  while (!stop && Date.now() < end) {
    await new Promise(setImmediate);
    const open = [0, 1, 2, 3, 4].filter(a => !full.has(a)); if (!open.length) break;
    const area = open[turn++ % open.length], [, , , a, b] = AREAS[area], ps = area > 1 && pool.length && rnd() < 0.7 ? layout(a + int(b - a + 1), pool[int(pool.length)].ps) : layout(a + int(b - a + 1));
    const all = explore(ps, () => false, 9000); if (all.cut) continue;
    // distance from every reachable position to the nearest solved one
    const dist = new Int16Array(all.at.length).fill(-1), open2 = slides(ps); let edge = [];
    all.at.forEach((q, i) => { if (q[0] + 2 === N) { dist[i] = 0; edge.push(i); } }); if (!edge.length) continue;
    const place = q => ps.map((p, i) => (p.dir === 'h' ? { ...p, c: q[i] } : { ...p, r: q[i] })); let last = edge;
    for (let d = 1; edge.length; d++) {
      last = edge; const next = [];
      for (const e of edge) for (const [i, v] of open2(all.at[e])) { const t = all.at[e].slice(); t[i] = v; const k = all.seen.get(pack(t)); if (dist[k] < 0) { dist[k] = d; next.push(k); } }
      edge = next;
    }
    const top = dist[last[0]];
    if (top > 9) { pool.push({ ps, top }); pool.sort((x, y) => y.top - x.top); pool.length = Math.min(pool.length, 24); }
    // One start for this area, and one for the area below, so a good layout is not wasted.
    for (const k of [...new Set([open.filter(o => AREAS[o][1] <= top).at(-1), area])]) {
      if (k === undefined || AREAS[k][1] > top) continue;
      const [, from, to] = AREAS[k], best = Math.min(top, to), want = k > 2 ? best : from + int(best - from + 1), picks = []; dist.forEach((v, i) => { if (v === want) picks.push(i); });
      if (picks.length) parentPort.postMessage({ area: k, best: want, code: code(place(all.at[picks[int(picks.length)]])) });
    }
  }
  parentPort.postMessage('done');
} else {
  const got = AREAS.map(() => new Map()), shape = new Set(), family = new Map(), workers = [3, 1007, 20011, 777777, 424243, 90001].slice(0, Math.max(2, Math.min(6, availableParallelism() - 2))).map(seed => new Worker(new URL(import.meta.url), { workerData: { seed, ms: Number(process.argv[2]) || 44000 } })), t0 = Date.now();
  await Promise.all(workers.map(w => new Promise((ok, no) => {
    w.on('error', no); w.on('exit', ok);
    w.on('message', m => {
      if (m === 'done') return w.terminate();
      const g = got[m.area]; if (g.size >= EACH || shape.has(m.code)) return;
      // the same vehicles in the same lanes feel like the same puzzle, so allow only two of a kind
      const kin = m.code.match(/..../g).map(v => (v[3] === 'h' ? `${v[0]}h` : `${v[1]}v`) + v[2]).sort().join(); if ((family.get(kin) || 0) > 1) return;
      family.set(kin, (family.get(kin) || 0) + 1); shape.add(m.code); g.set(m.code, m.best);
      if (g.size === EACH) workers.forEach(x => x.postMessage(m.area)); if (got.every(x => x.size >= EACH)) workers.forEach(x => x.postMessage('stop'));
    });
  })));
  const out = AREAS.map(([name], a) => ({ name, list: [...got[a]].sort((x, y) => x[1] - y[1] || x[0].length - y[0].length) }));
  writeFileSync(new URL('../game/js/levels.js', import.meta.url), `// Made by tools/make-levels.mjs. Each puzzle is [fewest moves, vehicles], four characters per vehicle: row, column, length, direction.
const read = s => s.match(/..../g).map(v => ({ r: +v[0], c: +v[1], len: +v[2], dir: v[3] }));
export const AREAS = [
${out.map(o => `  { name: '${o.name}', levels: [\n${o.list.map(([c, b]) => `    [${b}, '${c}'],`).join('\n')}\n  ] },`).join('\n')}
];
export const LEVELS = AREAS.flatMap((a, k) => a.levels.map(([best, code], i) => ({ area: k, n: i + 1, best, code, get pieces() { return read(code); } })));
`);
  console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s`, out.map(o => `${o.name}: ${o.list.length} (${o.list[0]?.[1]}-${o.list.at(-1)?.[1]} moves)`).join(', '));
}
