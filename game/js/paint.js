// A big sheet of paper to paint on with a finger, a pen or the mouse. In "cloth" mode everything is mirrored, so any drawing becomes a pattern.
import { flood } from './studio-rules.js';

const COLORS = [['Black', '#17130f'], ['White', '#ffffff'], ['Red', '#e8344e'], ['Orange', '#ff8a1f'], ['Yellow', '#ffd23c'], ['Light green', '#8fd14f'], ['Green', '#1f8a4c'], ['Light blue', '#5ec3ff'], ['Blue', '#2b5fd0'], ['Purple', '#8a5ad8'], ['Pink', '#ff9ec2'], ['Dark brown', '#6b4129'], ['Brown', '#b9794a'], ['Grey', '#9aa3ad']];
const TOOLS = {
  brush: ['Brush', 'M4 20c3 0 5-1 5-4a2.500 2.500 0 0 0-5-1c0 2-1 3-2 4ZM9 14 19 3l2 2L11 16'], rainbow: ['Rainbow brush', 'M3 19a9 9 0 0 1 18 0M6.500 19a5.500 5.500 0 0 1 11 0M10 19a2 2 0 0 1 4 0'], pot: ['Paint pot', 'M4 11 12 3l8 8-8 8ZM4 11h16M21 16c1 2 1 3 0 4-1-1-1-2 0-4'],
  star: ['Star stamp', 'M12 3l2.700 6 6.300.600-4.800 4.300 1.500 6.300L12 16.800 6.300 20.200 7.800 13.900 3 9.600 9.300 9Z'], heart: ['Heart stamp', 'M12 20C4 14 3 10 5 7c2-2.500 5.500-2 7 1.500C13.500 5 17 4.500 19 7c2 3 1 7-7 13Z'], flower: ['Flower stamp', 'M12 9.500a3 3 0 1 1 2.400-4.800 3 3 0 1 1 1.900 5 3 3 0 1 1-1.500 5.100 3 3 0 1 1-5.600 0 3 3 0 1 1-1.500-5.100 3 3 0 1 1 1.900-5A3 3 0 0 1 12 9.500Z'], rub: ['Rubber', 'M8 20 3 15 14 4l6 6-10 10ZM8 10l6 6M10 20h10'],
};
const SIZES = [10, 24, 52], svg = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`, rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));

export function painter({ $, sfx }) {
  const paper = $('paper'), over = $('paperLines'), desk = $('desk'), c = paper.getContext('2d', { willReadFrequently: true }), o = over.getContext('2d', { willReadFrequently: true });
  let color = '#e8344e', tool = 'brush', size = 1, cloth = false, past = [], line = null, hue = 0, finish = null, ink = null;
  const button = (html, name, on) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = html; b.setAttribute('aria-label', name); b.title = name; b.onclick = on; return b; };
  const marks = () => { [...$('paintColors').children].forEach((b, i) => b.setAttribute('aria-pressed', COLORS[i][1] === color && tool !== 'rub' && tool !== 'rainbow')); [...$('paintTools').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tool || b.dataset.s === `${size}`)); };
  $('paintColors').replaceChildren(...COLORS.map(([name, v]) => { const b = button('', name, () => { color = v; if (tool === 'rub' || tool === 'rainbow') tool = 'brush'; sfx.tap(); marks(); }); b.style.background = v; return b; }));
  $('paintTools').replaceChildren(...Object.entries(TOOLS).map(([k, [name, d]]) => { const b = button(svg(d), name, () => { tool = k; sfx.tap(); marks(); }); b.dataset.t = k; return b; }), ...SIZES.map((_, i) => { const b = button(`<i style="width:${8 + i * 9}px;height:${8 + i * 9}px"></i>`, ['Thin', 'Middle', 'Thick'][i], () => { size = i; sfx.tap(); marks(); }); b.dataset.s = i; return b; }));

  // In cloth mode a drawing step is repeated in all eight mirror positions.
  const all = fn => { if (!cloth) return fn(); const h = paper.width / 2; for (const s of [0, 1]) for (const a of [-1, 1]) for (const b of [-1, 1]) { c.save(); c.translate(h, h); if (s) c.transform(0, 1, 1, 0, 0, 0); c.scale(a, b); c.translate(-h, -h); fn(); c.restore(); } };
  const copy = () => { const q = document.createElement('canvas'); q.width = paper.width; q.height = paper.height; q.getContext('2d').drawImage(paper, 0, 0); return q; }, remember = () => { past.push(copy()); if (past.length > 9) past.shift(); $('paintUndo').disabled = false; };
  const show = () => { if (!cloth) return; const q = document.createElement('canvas'); q.width = q.height = 120; q.getContext('2d').drawImage(paper, 0, 0, 120, 120); desk.style.backgroundImage = `url(${q.toDataURL()})`; };
  const clean = () => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, paper.width, paper.height); };
  const width = () => SIZES[size] * paper.width / 1024 * (cloth ? 1.1 : 1.3), at = e => { const r = paper.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * paper.width, y: (e.clientY - r.top) / r.height * paper.height }; };
  const paintColor = () => (tool === 'rub' ? '#ffffff' : tool === 'rainbow' ? `hsl(${hue},88%,60%)` : color);
  function dab(p) { all(() => { c.fillStyle = paintColor(); c.beginPath(); c.arc(p.x, p.y, width() / 2, 0, 7); c.fill(); }); }
  function stroke(p) {
    const { last, mid } = line, m = { x: (last.x + p.x) / 2, y: (last.y + p.y) / 2 }, d = Math.hypot(p.x - last.x, p.y - last.y); if (d < 1.5) return; hue = (hue + d * 0.7) % 360;
    all(() => { c.strokeStyle = paintColor(); c.lineWidth = width(); c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(mid.x, mid.y); c.quadraticCurveTo(last.x, last.y, m.x, m.y); c.stroke(); }); line = { ...line, last: p, mid: m };
  }
  function stamp(p) { const s = width() * 4.2 / 24, path = new Path2D(TOOLS[tool][1]); all(() => { c.save(); c.translate(p.x - 12 * s, p.y - 12 * s); c.scale(s, s); c.fillStyle = color; c.fill(path); if (tool === 'flower') { c.fillStyle = color === '#ffd23c' ? '#ff8a1f' : '#ffd23c'; c.beginPath(); c.arc(12, 11.800, 2.600, 0, 7); c.fill(); } c.restore(); }); sfx.seed(3); }
  function pour(p) {
    const w = paper.width, h = paper.height, pic = c.getImageData(0, 0, w, h), px = pic.data, [r, g, b] = rgb(color), same = (k, a) => Math.abs(px[k] - a[0]) + Math.abs(px[k + 1] - a[1]) + Math.abs(px[k + 2] - a[2]) < 96; let n = 0;
    const fill = (x, y) => { x = Math.max(0, Math.min(w - 1, x | 0)); y = Math.max(0, Math.min(h - 1, y | 0)); const k = (y * w + x) * 4, from = [px[k], px[k + 1], px[k + 2]]; if (from[0] === r && from[1] === g && from[2] === b) return; const seen = new Uint8Array(w * h), dye = i => { px[i * 4] = r; px[i * 4 + 1] = g; px[i * 4 + 2] = b; }; n += flood(w, h, x, y, i => !seen[i] && !(ink && ink[i]) && same(i * 4, from), (l, q, row) => { for (let i = row * w + l; i <= row * w + q; i++) { seen[i] = 1; dye(i); } });
      for (let k = 1; k < 3; k++) for (let i = w; i < w * h - w; i++) if (!seen[i] && (seen[i - 1] === k || seen[i + 1] === k || seen[i - w] === k || seen[i + w] === k)) { seen[i] = k + 1; dye(i); } }; // two pixels further, so that no pale edge stays
    if (cloth) { const q = w / 2, a = p.x - q, d = p.y - q; for (const [x, y] of [[a, d], [d, a]]) for (const i of [-1, 1]) for (const j of [-1, 1]) fill(q + x * i, q + y * j); } else fill(p.x, p.y); if (n) { c.putImageData(pic, 0, 0); sfx.slide(); }
    return n;
  }
  paper.onpointerdown = e => { if (line || e.button > 0) return; e.preventDefault(); calm(); try { paper.setPointerCapture(e.pointerId); } catch { /* fine */ } const p = at(e); remember(); if (tool === 'pot') { pour(p); show(); return; } if (!['brush', 'rub', 'rainbow'].includes(tool)) { stamp(p); show(); return; } line = { id: e.pointerId, last: p, mid: p }; dab(p); };
  paper.onpointermove = e => { if (!line || e.pointerId !== line.id) return; const more = e.getCoalescedEvents?.() || []; for (const q of more.length ? more : [e]) stroke(at(q)); };
  paper.onpointerup = paper.onpointercancel = e => { if (line && e.pointerId === line.id) { line = null; show(); } };
  $('paintUndo').onclick = () => { const p = past.pop(); if (p) { c.drawImage(p, 0, 0); sfx.tap(); show(); } $('paintUndo').disabled = !past.length; };
  $('paintClean').onclick = () => { remember(); clean(); show(); sfx.slide(); };
  const shut = v => { if (!finish) return; const f = finish; finish = null; line = null; past = []; $('paint').hidden = true; f(v); };
  $('paintDone').onclick = () => { if (!cloth && ink) c.drawImage(over, 0, 0); sfx.good(); asked = ''; shut(copy()); }; 
  // Leaving with something painted asks first, so that one slip of a finger does not throw a picture away.
  let asked = ''; const calm = () => { if (asked) { $('paintTitle').textContent = asked; asked = ''; } };
  $('paintStop').onclick = () => { sfx.tap(); if (past.length && !asked) { asked = $('paintTitle').textContent; $('paintTitle').textContent = 'Keep it? Tap Done. If not, tap X again.'; return; } asked = ''; shut(null); };
  function fit() { if ($('paint').hidden) return; const a = desk.clientWidth - 16, b = desk.clientHeight - 16, k = Math.min(a / paper.width, b / paper.height); for (const q of [paper, over]) { q.style.width = `${paper.width * k}px`; q.style.height = `${paper.height * k}px`; } }
  addEventListener('resize', fit);
  return {
    close: () => shut(null), get open() { return !!finish; },
    // lines(w, h) draws a picture to colour in: black lines on a clear sheet.
    start({ title, pattern, lines }) {
      cloth = !!pattern; $('paint').hidden = false; $('paintTitle').textContent = title; desk.style.backgroundImage = ''; const tall = desk.clientHeight > desk.clientWidth; [paper.width, paper.height] = cloth ? [640, 640] : tall ? [768, 960] : [1024, 768]; over.width = paper.width; over.height = paper.height; clean(); past = []; $('paintUndo').disabled = true; ink = null; tool = lines ? 'pot' : 'brush'; size = 1;
      if (lines) { o.drawImage(lines(over.width, over.height), 0, 0); const d = o.getImageData(0, 0, over.width, over.height).data; ink = new Uint8Array(over.width * over.height); for (let i = 0; i < ink.length; i++) ink[i] = d[i * 4 + 3] > 110 ? 1 : 0; }
      over.hidden = !lines; marks(); fit(); show(); return new Promise(r => { finish = r; });
    },
  };
}
