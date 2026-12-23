// The pretend phone: who can call, what they say, and the little jobs they ask for.
// Nothing here reaches a real phone or another person.
import * as T from '../lib/three.module.js';
import { person, ankara } from './models.js';

export const CONTACTS = [
  { id: 'agba', name: 'Màmá Àgbà', note: 'Grandma' },
  { id: 'mama', name: 'Màmá Tọ́lá', note: 'Market' },
  { id: 'baba', name: 'Bàbá Àgbà', note: 'Ayò' },
  { id: 'bisi', name: 'Officer Bísí', note: 'Traffic' },
  { id: 'kemi', name: 'Kẹ́mi', note: 'Friend' },
];

// Takes one picture of each person for the phone screen.
export function portraits(W) {
  const faces = {}, r = new T.WebGLRenderer({ antialias: true, alpha: true }), s = new T.Scene(), c = new T.PerspectiveCamera(30, 1, 0.1, 20);
  r.setSize(180, 180, false); s.add(new T.HemisphereLight('#ffffff', '#c99a6c', 2.6)); const l = new T.DirectionalLight('#fff0d2', 2.2); l.position.set(-2, 3, 4); s.add(l);
  const extra = {
    agba: person({ skin: '#6b4129', cloth: ankara(['#7b2430', '#ffd23c', '#ffffff'], 0), hair: 'gele', gele: '#c9a227', beads: '#ffffff', hairColor: '#d9d4cf' }),
    kemi: person({ skin: '#86543a', cloth: ankara(['#ff8a1f', '#ffffff', '#2b9fc4'], 1), hair: 'bun', beads: '#ff5d73' }),
  };
  const shoot = (id, p) => { const home = p.parent, at = p.position.clone(), ry = p.rotation.y, k = p.scale.x; s.add(p); p.position.set(0, 0, 0); p.rotation.y = 0.2; p.scale.setScalar(1); c.position.set(0, 1.45, 3.3); c.lookAt(0, 1.33, 0); r.render(s, c); faces[id] = r.domElement.toDataURL(); s.remove(p); p.position.copy(at); p.rotation.y = ry; p.scale.setScalar(k); home?.add(p); };
  shoot('mama', W.mama); shoot('baba', W.baba); shoot('bisi', W.bisi); shoot('agba', extra.agba); shoot('kemi', extra.kemi);
  r.dispose(); r.forceContextLoss(); return faces;
}

// Each conversation. ask(line, replies) says a line and waits for her answer; job(name) starts a little job.
const yes = ['yes', 'no'];
export const TALKS = {
  async agba({ ask, bead }) {
    if (await ask('howare', ['fine', 'bye'], ['agba-g-miss'])) return ask('bye', []);
    await ask(await ask('eaten', yes) ? 'eat' : 'good', ['bye']); bead();
  },
  async mama({ ask, job }) {
    await ask('howare', ['fine']);
    if (await ask('help', yes, ['mama-g-oranges'])) return ask('bye', []);
    job('oranges');
  },
  async baba({ ask, job, turn }) {
    if (turn % 2) { if (await ask('play', yes, ['baba-g-play'])) return ask('bye', []); return job('ayo'); }
    if (await ask('wheregoat', yes, ['baba-g-goat'])) return ask('bye', []);
    job('goat');
  },
  async bisi({ ask, job }) {
    if (await ask('help', yes, ['bisi-g-new'])) return ask('bye', []);
    job('traffic');
  },
  async kemi({ ask, job, turn }) {
    if (await ask('name', ['myname', 'bye'])) return ask('bye', []);
    const white = turn % 2; await ask('play', ['yes']);
    if (await ask(white ? 'whitecar' : 'redcar', yes, [white ? 'kemi-g-white' : 'kemi-g-red'])) return ask('bye', []);
    job(white ? 'white' : 'red');
  },
};
