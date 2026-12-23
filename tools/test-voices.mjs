// Checks voice-note cutting and saving, using made-up sounds and a throwaway folder. Run: node tools/test-voices.mjs
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { split, polish, wav, RATE } from '../studio/audio-tools.js';
import { VOICES } from '../game/js/words.js';

/* cutting: words with pauses, background hiss, and different loudness */
const noteOf = (words, pause, hiss, vol) => {
  const x = [], quiet = s => { for (let i = 0; i < s * RATE; i++) x.push((Math.random() - 0.5) * hiss); }, starts = [];
  quiet(0.8);
  words.forEach((parts, w) => {
    starts.push(x.length);
    parts.forEach((len, p) => { if (p) quiet(0.3); for (let i = 0, n = len * RATE; i < n; i++) x.push(Math.sin(i * 0.04 * (1 + w * 0.05)) * vol * (0.6 + 0.4 * (w % 2)) * Math.sin(Math.PI * i / n) ** 0.4 + (Math.random() - 0.5) * hiss); });
    quiet(pause);
  });
  return { x: Float32Array.from(x), starts };
};
const words = Array.from({ length: 17 }, (_, i) => (i % 5 === 0 ? [0.4, 0.5] : [0.25 + (i % 4) * 0.15])); // some lines have a comma pause
for (const [name, pause, hiss, vol] of [['clear', 2, 0.002, 0.5], ['noisy room', 2, 0.03, 0.4], ['quiet phone', 1.5, 0.002, 0.04], ['quick reader', 1, 0.01, 0.5]]) {
  const { x, starts } = noteOf(words, pause, hiss, vol), got = split(x);
  assert.equal(got.length, 17, `${name}: found ${got.length} of 17`);
  got.forEach(([a, b], i) => { assert.ok(a <= starts[i] + 0.05 * RATE && a > starts[i] - 0.25 * RATE, `${name}: word ${i + 1} starts in the wrong place`); assert.ok(b > a); });
}
assert.equal(split(new Float32Array(RATE)).length, 0); assert.equal(split(new Float32Array(10)).length, 0);
const loud = v => Math.max(...polish(Float32Array.from({ length: RATE }, (_, i) => Math.sin(i * 0.05) * v)));
assert.ok(Math.abs(loud(0.03) - loud(0.6)) < 0.02, 'quiet and loud clips should end up alike');
console.log('cutting ok: 17 of 17 words found in clear, noisy, quiet and quick voice notes');

const ids = VOICES.flatMap(g => g.lines.map(l => l.id));
assert.equal(new Set(ids).size, ids.length); console.log(`${ids.length} lines to record: ${VOICES.map(g => `${g.who} ${g.lines.length}`).join(', ')}`);

/* saving */
const top = await mkdtemp(join(tmpdir(), 'learn-play-')), dir = join(top, 'voices'), PORT = 5191, base = `http://localhost:${PORT}`;
const server = spawn(process.execPath, [fileURLToPath(new URL('./serve.mjs', import.meta.url))], { env: { ...process.env, PORT, VOICES_DIR: dir }, stdio: ['ignore', 'pipe', 'inherit'] });
try {
  await new Promise(r => server.stdout.once('data', r));
  const clip = Buffer.from(wav(new Float32Array(4000).fill(0.1)));
  const send = (id, method, data, origin = base) => fetch(`${base}/voices/${id}`, { method, body: data, headers: { origin } });
  assert.deepEqual(await (await fetch(`${base}/voices/voices.json`)).json(), {});
  const all = await Promise.all(ids.map(id => send(id, 'PUT', clip))); assert.ok(all.every(r => r.ok));
  assert.equal(Object.keys(await (await fetch(`${base}/voices/voices.json`)).json()).length, ids.length, 'every save should be listed');
  assert.equal((await readFile(join(dir, 'mama-eja.wav'))).length, clip.length);
  await send('mama-eja', 'PUT', clip); assert.deepEqual((await (await send('baba-1', 'DELETE')).json())['baba-1'], undefined);
  assert.equal((await readdir(join(top, 'old-voices'))).length, 2, 'replaced and removed clips should be kept');
  assert.equal((await send('mama-eja', 'PUT', clip, 'https://example.com')).status, 403);
  assert.equal((await fetch(`${base}/voices/mama-eja`, { method: 'PUT', body: clip })).status, 403);
  assert.equal((await send('not-aword', 'PUT', clip)).status, 404); assert.equal((await send('mama-eja', 'PUT', Buffer.alloc(5000))).status, 400);
  // choosing the Yoruba computer voice
  await mkdir(join(dir, 'computer'), { recursive: true }); const file = join(dir, 'computer', 'list.json'), said = async () => JSON.parse(await readFile(file, 'utf8'));
  await writeFile(file, JSON.stringify({ yo: 'yo-meta', en: {}, packs: { 'yo-meta': {}, 'yo-spitch': {} } }));
  assert.equal((await send('yoruba', 'PUT', 'yo-spitch', 'https://example.com')).status, 403); assert.equal((await send('yoruba', 'PUT', 'yo-other')).status, 400); assert.equal((await said()).yo, 'yo-meta');
  assert.equal((await send('yoruba', 'PUT', 'yo-spitch')).status, 200); assert.equal((await said()).yo, 'yo-spitch');
  assert.equal((await fetch(`${base}/compare`)).url, `${base}/compare/`); assert.match(await (await fetch(`${base}/compare/`)).text(), /Which Yoruba voice/);
  for (const p of ['/voice-keys.txt', '/..%2fvoice-keys.txt', '/record/..%2fvoice-keys.txt', '/voices/..%2f..%2fvoice-keys.txt']) assert.equal((await fetch(base + p)).status, 404, 'the keys must never be served');
  assert.equal((await fetch(`${base}/..%2f..%2fREADME.md`)).status, 404); assert.equal((await fetch(`${base}/record/`)).status, 200);
  console.log('saving ok: saves, lists, keeps old copies, stores the chosen Yoruba voice, hides the keys, and turns away other websites');
} finally { server.kill(); await new Promise(r => server.once('exit', r)); await rm(top, { recursive: true, force: true }); }
