// Ayò rules. No drawing in here, so it can be tested on its own.
// Pits 0-5 are the player's side (left to right), pits 6-11 are the other side (right to left).
// Seeds are dropped one by one, anticlockwise. If the last seed makes 2 or 3 in a pit on the
// other side, those seeds are won, and so are the pits just before it that also hold 2 or 3.
export const newGame = () => ({ pits: Array(12).fill(4), store: [0, 0], turn: 0, over: false });

const side = i => (i < 6 ? 0 : 1);
const sum = (p, s) => p.slice(s * 6, s * 6 + 6).reduce((a, b) => a + b, 0);

export function play(g, i) {
  const pits = g.pits.slice(), store = g.store.slice(), path = [], won = [];
  let n = pits[i], at = i;
  pits[i] = 0;
  while (n > 0) {
    at = (at + 1) % 12;
    if (at === i) continue; // the starting pit is skipped on a long lap
    pits[at]++; path.push(at); n--;
  }
  for (let k = at; side(k) !== g.turn && (pits[k] === 2 || pits[k] === 3); k = (k + 11) % 12) won.push(k);
  // Never take everything the other player has left: they must be able to carry on.
  const taking = won.reduce((a, k) => a + pits[k], 0);
  if (taking && taking === sum(pits, 1 - g.turn)) won.length = 0;
  for (const k of won) { store[g.turn] += pits[k]; pits[k] = 0; }
  return { game: { pits, store, turn: 1 - g.turn, over: false }, path, won };
}

export function legal(g) {
  const mine = [0, 1, 2, 3, 4, 5].map(k => k + g.turn * 6).filter(k => g.pits[k] > 0);
  if (sum(g.pits, 1 - g.turn) > 0) return mine;
  return mine.filter(k => sum(play(g, k).game.pits, 1 - g.turn) > 0); // must share seeds if they have none
}

// Ends the game when someone reaches the target or nobody can move. Leftover seeds go to their own side.
export function settle(g, target) {
  if (Math.max(...g.store) >= target) return { ...g, over: true };
  if (legal(g).length) return g;
  return { pits: Array(12).fill(0), store: [g.store[0] + sum(g.pits, 0), g.store[1] + sum(g.pits, 1)], turn: g.turn, over: true };
}

// Bàbá plays kindly: he starts easy, eases off when he is ahead, and gets sharper as she wins (skill 0 to 2).
export function choose(g, skill = 0, rnd = Math.random) {
  const ahead = g.store[g.turn] - g.store[1 - g.turn] >= 3;
  const luck = skill === 0 && ahead ? 40 : [14, 7, 4][skill], care = [0, 0.2, 0.4][skill];
  let best = null, top = -1e9;
  for (const k of legal(g)) {
    const a = play(g, k).game;
    const reply = Math.max(0, ...legal(a).map(m => play(a, m).game.store[a.turn] - a.store[a.turn]));
    const v = a.store[g.turn] - g.store[g.turn] - reply * care + rnd() * luck;
    if (v > top) { top = v; best = k; }
  }
  return best;
}
