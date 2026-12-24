// How a saved game from an account and the one on this device become one, so that nothing she earned is ever lost.
const isMap = v => v && typeof v === 'object' && !Array.isArray(v), copy = v => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
const CHOICES = ['name', 'who', 'fit', 'set', 'wear', 'done', 'snowman', 'sound', 'cloth', 'at']; // things she chose: the newer copy counts
const KINDS = { name: 'string', who: 'string', fit: 'number', done: 'list', words: 'list', level: 'number', wins: 'number', sound: 'boolean', beads: 'number', stars: 'map', calls: 'map', set: 'map', stories: 'map', verses: 'list', school: 'map', friends: 'map', snow: 'map', wear: 'map', snowman: 'map', art: 'map', been: 'map', tour: 'number', cloth: 'string', at: 'number' };
const kind = v => (Array.isArray(v) ? 'list' : isMap(v) ? 'map' : typeof v), PICTURE = /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/;

// Keeps only what belongs in a saved game.
export function tidy(d) {
  const o = {}; for (const k in KINDS) if (d && d[k] !== undefined && d[k] !== null && kind(d[k]) === KINDS[k]) o[k] = copy(d[k]);
  if (o.name) o.name = o.name.slice(0, 14); if (o.cloth && !PICTURE.test(o.cloth)) delete o.cloth; if (o.who && o.who !== 'boy') o.who = 'girl'; return o;
}
// What she earned: the higher number, every word, every star.
function best(a, b) {
  if (a === undefined || a === null) return copy(b); if (b === undefined || b === null) return copy(a);
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b); if (Array.isArray(a) && Array.isArray(b)) return [...new Set([...a, ...b])];
  if (isMap(a) && isMap(b)) { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = best(a[k], b[k]); return o; } return copy(b);
}
export function merge(here, there, thereIsNewer) {
  const a = tidy(here), b = tidy(there), o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const [x, y] = thereIsNewer ? [b[k], a[k]] : [a[k], b[k]]; o[k] = CHOICES.includes(k) ? copy(x ?? y) : best(a[k], b[k]); } return o;
}
// Puts new values into an object that other parts of the game already hold on to.
export function into(to, from) {
  for (const k in from) { if (isMap(to[k]) && isMap(from[k])) into(to[k], from[k]); else if (Array.isArray(to[k]) && Array.isArray(from[k])) to[k].splice(0, Infinity, ...from[k]); else to[k] = copy(from[k]); } return to;
}
const sorted = v => (Array.isArray(v) ? v.map(sorted) : isMap(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sorted(v[k])])) : v);
export const equal = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
