// The thinking games at school. They make a fresh puzzle every time and get harder as she improves.
// tools/test-school.mjs checks that every puzzle has exactly one right answer.
export const SHAPES = {
  circle: 'M20 3a17 17 0 1 0 .01 0Z', square: 'M5 5h30v30H5Z', triangle: 'M20 4 37 35H3Z', diamond: 'M20 2 36 20 20 38 4 20Z',
  star: 'M20 2l5.300 11.700 12.700 1.400-9.500 8.600 2.700 12.600L20 29.900 8.800 36.300l2.700-12.600L2 15.100l12.700-1.400Z',
  heart: 'M20 36C6 26 3 19 3 13.500 3 8 7 4.500 11.500 4.500c3.500 0 6.700 2 8.500 5.300 1.800-3.300 5-5.300 8.500-5.300C33 4.500 37 8 37 13.500 37 19 34 26 20 36Z',
};
export const COLORS = { red: '#e8344e', yellow: '#ffc21a', blue: '#2b8fd0', green: '#2fa35f', purple: '#8a5ad8' };
const shapes = Object.keys(SHAPES), colors = Object.keys(COLORS);
export const same = (a, b) => a.n === b.n && a.shape === b.shape && a.color === b.color;
export const nameOf = x => (x.n === undefined ? `${x.color} ${x.shape}` : `${x.n}`);
const mix = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, r) => a[r() * a.length | 0], int = (a, b, r) => a + (r() * (b - a + 1) | 0);

// Draws one shape or number. Used for the answer buttons; the board draws the same outlines in chalk.
export const picture = x => (x.n === undefined ? `<svg viewBox="0 0 40 40" class="shape"><path d="${SHAPES[x.shape]}" fill="${COLORS[x.color]}"/></svg>` : `<span class="digit">${x.n}</span>`);

// What comes next? Levels 0 to 7.
export function pattern(level, r = Math.random) {
  const sh = mix(shapes, r), co = mix(colors, r), it = i => ({ shape: sh[i], color: co[i] });
  const loop = p => { const seq = Array.from({ length: Math.max(6, p.length * 2 + 1) }, (_, i) => it(p[i % p.length])); return { seq, wrong: mix([...new Set(p)].map(it), r) }; };
  const run = (start, next, n = 5) => { const seq = [{ n: start }]; while (seq.length < n) seq.push({ n: next(seq[seq.length - 1].n, seq.length) }); return { seq }; };
  const KINDS = [
    () => loop([0, 1]), () => loop(pick([[0, 0, 1], [0, 1, 1]], r)),
    () => loop([0, 1, 2]), () => run(int(1, 5, r), v => v + 1), () => run(int(1, 4, r) * 2, v => v + 2), () => run(int(7, 10, r), v => v - 1),
    () => loop(pick([[0, 1, 2, 1], [0, 0, 1, 2], [0, 0, 1, 1]], r)), () => run(5 * int(1, 3, r), v => v + 5), () => run(10 * int(1, 3, r), v => v + 10), () => run(int(16, 20, r), v => v - 2),
    () => { const seq = Array.from({ length: 7 }, (_, i) => ({ shape: sh[i % 2], color: co[i % 3] })); return { seq }; }, // the shape and the colour each follow their own beat
    () => run(int(1, 3, r), v => v * 2), () => run(int(1, 4, r), (v, i) => v + i), () => run(int(1, 5, r), v => v + 3),
  ];
  const from = [0, 1, 2, 3, 6, 7, 10, 10][Math.min(7, level)], to = [1, 3, 5, 7, 9, 10, 12, 13][Math.min(7, level)], { seq, wrong = [] } = KINDS[int(from, to, r)]();
  const answer = seq.pop(), options = [answer], add = x => { if (options.length < (level > 3 ? 4 : 3) && !options.some(o => same(o, x))) options.push(x); };
  if (answer.n !== undefined) for (const d of mix([-2, -1, 1, 2, 3], r)) { if (answer.n + d > 0) add({ n: answer.n + d }); }
  else { wrong.forEach(add); for (const x of mix([{ shape: sh[0], color: answer.color }, { shape: sh[1], color: answer.color }, { shape: answer.shape, color: co[0] }, { shape: answer.shape, color: co[1] }, it(3), it(4)], r)) add(x); }
  return { seq, answer, options: mix(options, r) };
}

// Which one does not belong? Three cards share something and one does not. Nothing else may set a card apart.
export function lonely(cards) { // the cards that are the only different one in some way
  const out = new Set();
  for (const key of ['shape', 'color']) cards.forEach((c, i) => { const rest = cards.filter((_, j) => j !== i); if (c[key] && rest.every(x => x[key] === rest[0][key]) && c[key] !== rest[0][key]) out.add(i); });
  return [...out];
}
export function oddOne(level, r = Math.random) {
  if (level > 2 && r() < 0.5) { // numbers: counting in twos, fives, or tens
    const [good, bad] = pick([[[2, 4, 6, 8], [3, 5, 7, 9]], [[1, 3, 5, 7, 9], [2, 4, 6, 8]], [[20, 30, 40, 50, 60], [23, 35, 47, 58]], [[15, 25, 35, 45, 55], [12, 24, 38, 46]]], r), odd = { n: pick(bad, r) }, cards = mix([...mix(good, r).slice(0, 3).map(n => ({ n })), odd], r);
    return { cards, odd: cards.indexOf(odd) };
  }
  for (;;) {
    const key = pick(['shape', 'color'], r), other = key === 'shape' ? 'color' : 'shape', set = { shape: mix(shapes, r), color: mix(colors, r) };
    const cards = mix([0, 0, 0, 1].map((v, i) => ({ [key]: set[key][v], [other]: level ? set[other][i % (level > 1 ? 4 : 2)] : set[other][0], mark: v })), r), only = lonely(cards), odd = cards.findIndex(c => c.mark);
    if (only.length === 1 && only[0] === odd) { cards.forEach(c => delete c.mark); return { cards, odd }; }
  }
}
// Fair sharing: how many plates, and how many puff-puff in the bowl.
export function sharing(level, r = Math.random) { const plates = level < 2 ? 2 + level : int(3, 4, r), each = level < 2 ? int(2, 3, r) : int(2, level > 4 ? 5 : 4, r); return { plates, total: plates * each, each }; }
