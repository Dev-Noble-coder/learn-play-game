// Checks the Ayò rules by playing many random games. Run: node tools/test-rules.mjs
import assert from 'node:assert/strict';
import { newGame, play, legal, settle, choose } from '../game/js/ayo-rules.js';
import { tones } from '../game/js/words.js';

const total = g => g.pits.reduce((a, b) => a + b, 0) + g.store[0] + g.store[1];

// Sowing goes round in order and leaves the starting pit empty.
let r = play(newGame(), 2);
assert.deepEqual(r.path, [3, 4, 5, 6]); assert.equal(r.game.pits[2], 0); assert.equal(r.game.turn, 1);
// A long lap skips the starting pit.
r = play({ pits: [13, 1, 0, 0, 0, 0, 5, 5, 5, 5, 5, 5], store: [0, 0], turn: 0 }, 0);
assert.equal(r.game.pits[0], 0); assert.equal(r.path.length, 13); assert.ok(!r.path.includes(0));
// Winning 2s and 3s, going backwards, only on the other side.
r = play({ pits: [0, 0, 0, 1, 1, 3, 1, 2, 1, 6, 0, 0], store: [0, 0], turn: 0 }, 5);
assert.deepEqual(r.won, [8, 7, 6]); assert.equal(r.game.store[0], 7);
// A move that would take everything wins nothing.
r = play({ pits: [0, 0, 0, 0, 5, 2, 1, 1, 0, 0, 0, 0], store: [0, 0], turn: 0 }, 5);
assert.equal(r.won.length, 0);
// Must share seeds when the other side is empty.
assert.deepEqual(legal({ pits: [1, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0], store: [0, 0], turn: 0 }), [5]);

let turns = 0, most = 0;
for (let n = 0; n < 1500; n++) {
  let g = newGame(), k = 0;
  while (!(g = settle(g, 12)).over && k < 400) {
    const m = legal(g);
    g = play(g, g.turn ? choose(g) : m[Math.floor(Math.random() * m.length)]).game;
    assert.equal(total(g), 48); assert.ok(g.pits.every(p => p >= 0)); k++;
  }
  assert.ok(g.over, 'game did not end'); turns += k; most = Math.max(most, k);
}
console.log(`ayo ok: 1500 games, average ${(turns / 1500).toFixed(1)} turns, longest ${most}`);

assert.deepEqual(tones('ọ̀gẹ̀dẹ̀'), [0, 0, 0]); assert.deepEqual(tones('ẹja'), [1, 1]);
assert.deepEqual(tones('ọkọ̀'), [1, 0]); assert.deepEqual(tones('ewúrẹ́'), [1, 2, 2]);
console.log('tones ok');
