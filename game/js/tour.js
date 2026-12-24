// Kẹ́mi shows a new player around. She learns by doing: walk somewhere, tap something, look at the buttons, and choose what to do first.
import { TOUR, TODO, PICTURE } from './tour-words.js';
import { sfx, fetchRoom, hush } from './audio.js';

export const HELP = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.400 9.600a2.700 2.700 0 1 1 3.900 2.400c-.9.500-1.300 1-1.300 1.800M12 17v.01';
export function tour(kit) {
  const { $, save, keep, wait, panel, shut, tag } = kit, words = new Set(); let turn = 0, on = false, asked = false, calm = 0, lit = null, arrow = null;
  const fingers = matchMedia('(pointer: coarse)').matches;
  const say = (id, more = '') => ({ yo: '', en: TOUR[id].replace('Hello!', `Hello, ${save.name}!`).replace('Kemi', 'Kẹ́mi') + more, clips: [], guide: [id], tell: 1 });
  const glow = el => { lit?.classList.remove('glow'); lit = el; el?.classList.add('glow'); }, point = at => { arrow?.gone(); arrow = at && tag('mark', '<svg viewBox="0 0 42 52"><path d="M21 49 9 33h7V4h10v29h7L21 49Z"/></svg>', at); };
  // Shows one step. It ends when she presses a button, when she has done it, or when she has gone to do something else.
  async function step(my, id, buttons, done, more) {
    let got = -1; panel('Kẹ́mi', say(id, more), buttons, kit.face).then(i => { got = i; }); if (buttons.length === 1) $('btns').firstChild.className = 'plain';
    for (;;) { if (my !== turn || kit.mode !== 'walk') return 'gone'; if (got >= 0) return buttons[got]; if (done?.()) return 'done'; await wait(0.1); }
  }
  async function start() {
    if (on || kit.mode !== 'walk' || !kit.onStreet) return; const my = ++turn; on = true; asked = false; save.tour = 1; keep(); kit.hud(); fetchRoom('tour');
    try {
      let a = await step(my, 'kemi-t-hello', ['Show me', 'What can I do here?', 'Not now']); if (a === 'What can I do here?') return void list(); if (a !== 'Show me') return;
      const p = kit.me.position, x = p.x, z = p.z; point(kit.spot(x + (x > 20 ? -2.6 : 2.6), 0.2, Math.min(12, z + (innerHeight < 520 ? -1.4 : 0.6))));
      a = await step(my, 'kemi-t-walk', ['Skip'], () => Math.hypot(p.x - x, p.z - z) > 1.3, fingers ? '' : ' You can also use the arrow keys.'); point(null); if (a !== 'done') return; sfx.good();
      words.clear(); a = await step(my, 'kemi-t-word', ['Skip'], () => words.size); if (a !== 'done') return; await wait(2.2); if (my !== turn || kit.mode !== 'walk') return; sfx.good();
      for (const [id, el] of [['kemi-t-places', 'bulbs'], ['kemi-t-tools', 'tools'], ['kemi-t-beads', null]]) { glow(el && $(el)); if (await step(my, id, ['Next', 'Skip']) !== 'Next') return; }
      glow(null); shut(); kit.speak(say('kemi-t-first')); list();
    } finally { if (my === turn) { on = false; glow(null); point(null); if (kit.mode === 'walk') shut(); } }
  }
  function stop() { if (!on) return; turn++; on = false; glow(null); point(null); hush(); shut(); }
  // Everything there is to do. A tap takes her there.
  function list() {
    $('guideList').replaceChildren(...kit.places().map(c => { const b = document.createElement('button'), w = document.createElement('span'), s = document.createElement('small'); b.type = 'button'; b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${PICTURE[c.text] || c.icon}"/></svg>`; w.textContent = c.text; s.textContent = TODO[c.text]; w.append(s); b.append(w); if (c.fresh) b.className = 'fresh'; b.onclick = () => { $('guide').hidden = true; hush(); c.act(); }; const li = document.createElement('li'); li.append(b); return li; }));
    $('guide').hidden = false; $('guide').firstElementChild.scrollTop = 0;
  }
  $('guideClose').onclick = () => { sfx.tap(); hush(); $('guide').hidden = true; };
  return {
    get on() { return on; }, start, stop, list,
    offer() { asked = true; fetchRoom('tour'); }, // for somebody who has never played: starts as soon as nothing else is going on
    heard(id) { words.add(id); },
    tick(dt) { calm = asked && kit.mode === 'walk' && kit.onStreet && $('banner').hidden && $('panel').hidden ? calm + dt : 0; if (calm > 0.7) start(); },
  };
}
