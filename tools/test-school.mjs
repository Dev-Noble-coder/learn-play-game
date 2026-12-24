// Checks the thinking games, the Bible stories and the school chats. Run: node tools/test-school.mjs
import assert from 'node:assert/strict';
import { pattern, oddOne, lonely, sharing, same, nameOf, picture } from '../game/js/school-rules.js';
import { CHURCH, STORIES } from '../game/js/stories.js';
import { SCHOOL, FRIENDS } from '../game/js/friends.js';

let n = 0;
for (let level = 0; level < 9; level++) for (let i = 0; i < 1500; i++) {
  const p = pattern(level); n++;
  assert.equal(p.options.filter(o => same(o, p.answer)).length, 1, 'the answer is there once'); assert.equal(new Set(p.options.map(nameOf)).size, p.options.length, 'no answer twice');
  assert.equal(p.options.length, level > 3 ? 4 : 3); assert.ok(p.seq.length >= 4 && p.seq.length <= 8, `${p.seq.length} on the board`); assert.ok(p.options.every(o => o.n === undefined || o.n > 0));
  const o = oddOne(level); assert.equal(o.cards.length, 4); if (o.cards[0].n === undefined) assert.deepEqual(lonely(o.cards), [o.odd]); else assert.equal(new Set(o.cards.map(c => `${c.n}`.length)).size, 1);
  const s = sharing(level); assert.equal(s.total, s.plates * s.each); assert.ok(s.plates <= 4 && s.total <= 20);
}
assert.match(picture({ n: 4 }), /4/); assert.match(picture({ shape: 'star', color: 'red' }), /svg/);

// Every line that the game will ask for has words, and every word is used.
const used = new Set(['hello', 'which', 'think', 'no', 'verse', 'build', 'yay', 'pray', 'music', 'song', 'bye'].map(k => `grace-${k}`)), squash = t => t.replace(/\s+/g, ' ').trim();
for (const s of STORIES) { for (let i = 1; i <= s.beats; i++) used.add(`grace-${s.id}-${i}`); used.add(`grace-${s.id}-q`).add(`grace-${s.id}-v`); assert.equal(squash(s.tiles.join(' ')), CHURCH[`grace-${s.id}-v`], `${s.id}: the tiles make the verse`); assert.equal(new Set(s.tiles).size, s.tiles.length); assert.equal(s.answers.length, 3); }
assert.deepEqual([...used].sort(), Object.keys(CHURCH).sort());
const said = new Set(['hello', 'next', 'yes', 'right', 'no', 'done'].map(k => `bello-${k}`));
for (const f of FRIENDS) { for (const k of ['hi', 'game', 'win', 'oops', 'found', 'bye']) said.add(`${f.id}-s-${k}`); for (const [q, ...a] of f.chats) { said.add(q); assert.equal(a.length, 3); a.forEach(([, back]) => said.add(back)); } }
for (const k of ['kemi-s-turn', 'tobi-s-ready', 'zainab-s-tap', 'chidi-s-done']) said.add(k); said.delete('tobi-s-oops');
assert.deepEqual([...said].sort(), Object.keys(SCHOOL).sort());
console.log(`school ok: ${n} patterns, ${n} puzzle cards and ${n} sharing games each have one right answer`); console.log(`words ok: ${STORIES.length} stories, ${Object.keys(CHURCH).length} church lines (${Object.values(CHURCH).join('').length} letters), ${Object.keys(SCHOOL).length} school lines (${Object.values(SCHOOL).join('').length} letters)`);
