// Turns raw recordings into short, clean clips. Nothing here touches the page, so it can be tested on its own.
export const RATE = 24000;

const loudness = (x, size) => {
  const out = [];
  for (let i = 0; i + size <= x.length; i += size) {
    let s = 0; for (let k = i; k < i + size; k++) s += x[k] * x[k];
    out.push(Math.sqrt(s / size));
  }
  return out;
};

// Finds the spoken parts, using quiet gaps of at least `gap` seconds to tell them apart.
// Returns [[start, end], ...] in samples, with a little room left around each one.
export function split(x, gap = 0.7, rate = RATE) {
  const size = Math.round(rate * 0.02), e = loudness(x, size);
  if (!e.length) return [];
  const sorted = e.slice().sort((a, b) => a - b), at = q => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
  const loud = at(0.97), floor = at(0.1);
  if (loud < 0.004) return []; // nothing but silence
  const limit = Math.min(loud * 0.35, Math.max(0.003, loud * 0.07, floor * 2.5));
  const runs = [];
  e.forEach((v, i) => {
    if (v < limit) return;
    const r = runs[runs.length - 1];
    if (r && i - r[1] <= gap / 0.02) r[1] = i; else runs.push([i, i]);
  });
  return runs.filter(([a, b]) => b - a >= 5) // clicks and taps are shorter than a tenth of a second
    .map(([a, b]) => [Math.max(0, Math.round(a * size - rate * 0.09)), Math.min(x.length, Math.round((b + 1) * size + rate * 0.16))]);
}

// Evens out the volume, so a quiet phone and a loud one sound alike, and softens both ends.
export function polish(x, rate = RATE) {
  let peak = 0; for (const v of x) peak = Math.max(peak, Math.abs(v));
  const e = loudness(x, Math.round(rate * 0.02)).filter(v => v > peak * 0.05);
  const level = Math.sqrt(e.reduce((a, v) => a + v * v, 0) / (e.length || 1)) || 1;
  const gain = Math.min(0.15 / level, 0.95 / (peak || 1), 30), fade = Math.min(x.length / 4, rate * 0.012), out = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) out[i] = x[i] * gain * Math.min(1, i / fade, (x.length - 1 - i) / fade);
  return out;
}

export function wav(x, rate = RATE) {
  const b = new ArrayBuffer(44 + x.length * 2), d = new DataView(b), text = (o, s) => [...s].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0)));
  text(0, 'RIFF'); d.setUint32(4, 36 + x.length * 2, true); text(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
  d.setUint32(24, rate, true); d.setUint32(28, rate * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); text(36, 'data'); d.setUint32(40, x.length * 2, true);
  for (let i = 0; i < x.length; i++) d.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true);
  return b;
}
