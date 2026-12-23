import { VOICES } from '/js/words.js';
import { split, polish, wav, RATE } from './audio-tools.js';

const $ = id => document.getElementById(id);
let have = await fetch('/voices/voices.json').then(r => r.json()).catch(() => ({}));
let group = VOICES[0], n = 0, busy = false, mic = null, rec = null, pieces = [], player = null;
const line = () => group.lines[n];

/* ---------- page ---------- */
$('who').innerHTML = VOICES.map(() => '<button><span></span><small></small></button>').join('');
const tabs = [...$('who').children];
tabs.forEach((b, i) => { b.onclick = () => { if (!rec) { group = VOICES[i]; n = Math.max(0, group.lines.findIndex(l => !have[l.id])); say(''); clearCuts(); draw(); } }; });
function draw() {
  VOICES.forEach((g, i) => {
    tabs[i].children[0].textContent = g.who; tabs[i].setAttribute('aria-pressed', g === group);
    tabs[i].children[1].textContent = `${g.lines.filter(l => have[l.id]).length} of ${g.lines.length} recorded`;
  });
  $('title').textContent = group.who; $('tip').textContent = group.tip;
  $('pos').textContent = `${n + 1} of ${group.lines.length}`; $('yo').textContent = line().yo; $('en').textContent = line().en;
  $('play').disabled = $('remove').disabled = !have[line().id] || !!rec; $('prev').disabled = !n || !!rec; $('next').disabled = n === group.lines.length - 1 || !!rec;
  $('rec').textContent = rec ? 'Stop' : have[line().id] ? 'Again' : 'Record'; $('rec').className = rec ? 'on' : ''; $('rec').disabled = busy;
  $('list').replaceChildren(...group.lines.map((l, i) => {
    const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('span'), e = document.createElement('small'), k = document.createElement('i');
    s.lang = 'yo'; s.textContent = l.yo + ' '; e.lang = 'en'; e.textContent = l.en; s.append(e); k.textContent = have[l.id] ? 'Recorded' : 'Not yet';
    b.className = have[l.id] ? 'done' : ''; b.setAttribute('aria-current', i === n); b.append(s, k); b.onclick = () => go(i); li.append(b); return li;
  }));
}
const say = (t, bad) => { $('msg').textContent = t; $('msg').className = bad ? 'bad' : ''; };
const go = i => { if (rec || i < 0 || i >= group.lines.length) return; n = i; say(''); draw(); };
$('prev').onclick = () => go(n - 1); $('next').onclick = () => go(n + 1);

/* ---------- saving ---------- */
async function store(id, data) {
  const r = await fetch(`/voices/${id}`, { method: data ? 'PUT' : 'DELETE', body: data || undefined });
  if (!r.ok) throw new Error(await r.text());
  have = await r.json();
}
function listen(src) { player?.pause(); player = new Audio(src); return player.play().catch(() => {}); }
$('play').onclick = () => listen(`/voices/${have[line().id]}?${Date.now()}`);
$('remove').onclick = async () => { const l = line(); try { await store(l.id); say('Removed from the game. The old recording is kept in the old-voices folder.'); } catch { say('Could not remove it. Is the black window still open?', true); } draw(); };

/* ---------- microphone ---------- */
const decode = async blob => (await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await blob.arrayBuffer()));
const mono = b => { const x = new Float32Array(b.length); for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] += d[i] / b.numberOfChannels; } return x; };
async function start() {
  busy = true; draw(); player?.pause();
  try { mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); }
  catch (e) {
    busy = false; draw();
    return say(e.name === 'NotFoundError' ? 'No microphone found. Plug one in, or add a voice note below.' : 'The microphone is blocked. Allow it in your browser, or open this page in Chrome.', true);
  }
  const got = [], id = line().id, c = new AudioContext(), a = c.createAnalyser(), buf = new Float32Array(1024);
  c.createMediaStreamSource(mic).connect(a);
  rec = new MediaRecorder(mic); rec.ondataavailable = e => got.push(e.data);
  const meter = () => { if (!rec) return; a.getFloatTimeDomainData(buf); $('rec').style.setProperty('--lvl', Math.min(1, Math.max(...buf.map(Math.abs)) * 1.6)); requestAnimationFrame(meter); };
  const limit = setTimeout(stop, 8000);
  rec.onstop = async () => {
    clearTimeout(limit); mic.getTracks().forEach(t => t.stop()); c.close(); rec = null; $('rec').style.setProperty('--lvl', 0); busy = true; draw();
    try {
      const x = mono(await decode(new Blob(got, { type: got[0]?.type }))), parts = split(x);
      if (!parts.length) say('I could not hear anything. Move closer and try again.', true);
      else {
        const clip = wav(polish(x.slice(parts[0][0], parts[parts.length - 1][1]))); // keeps pauses inside a phrase
        await store(id, clip); say('Saved. Listen to check it, then go to the next word.'); listen(URL.createObjectURL(new Blob([clip], { type: 'audio/wav' })));
      }
    } catch { say('That did not save. Is the black window still open?', true); }
    busy = false; draw();
  };
  rec.start(); busy = false; say('Recording. Read the Yoruba out loud, then press Stop.'); draw(); meter();
}
const stop = () => { if (rec?.state === 'recording') rec.stop(); };
$('rec').onclick = () => (rec ? stop() : start());

/* ---------- voice notes ---------- */
$('copy').onclick = async () => {
  const text = `Please record ONE voice note for me. Read each Yoruba line clearly, and wait two seconds before the next one. No need to read the English or the numbers.\n\n${group.lines.map((l, i) => `${i + 1}. ${l.yo}  (${l.en})`).join('\n')}`;
  try { await navigator.clipboard.writeText(text); $('cutMsg').textContent = `Copied the ${group.lines.length} lines for ${group.who}. Paste them into WhatsApp.`; }
  catch { $('copyBox').hidden = false; $('copyBox').value = text; $('copyBox').select(); $('cutMsg').textContent = 'Select this text and copy it.'; }
};
function clearCuts() { pieces.forEach(p => URL.revokeObjectURL(p.url)); pieces = []; $('cuts').replaceChildren(); $('saveAll').hidden = $('dropAll').hidden = true; $('cutMsg').textContent = ''; $('copyBox').hidden = true; }
$('dropAll').onclick = clearCuts;
$('file').onchange = async e => {
  const files = [...e.target.files]; e.target.value = ''; if (!files.length) return;
  clearCuts(); $('cutMsg').textContent = 'Listening for the words…'; const bad = [];
  for (const f of files) {
    try { const x = mono(await decode(f)); for (const [a, b] of split(x)) { const data = wav(polish(x.slice(a, b))); pieces.push({ data, url: URL.createObjectURL(new Blob([data], { type: 'audio/wav' })) }); } }
    catch { bad.push(f.name); }
  }
  const sorry = bad.length ? ` This browser could not open: ${bad.join(', ')}.` : '';
  if (!pieces.length) { $('cutMsg').textContent = `No words found.${sorry}`; return; }
  const first = pieces.length === 1 ? n : 0, same = pieces.length === group.lines.length;
  $('cutMsg').textContent = `Found ${pieces.length} ${pieces.length === 1 ? 'word' : 'words'} for ${group.who}. ${same ? 'That matches the list.' : pieces.length > 1 ? `The list has ${group.lines.length}, so check each one carefully.` : ''} Play each one and fix any in the wrong place, then save.${sorry}`;
  $('cuts').replaceChildren(...pieces.map((p, i) => {
    const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('select'); b.className = 'plain'; b.textContent = 'Play'; b.onclick = () => listen(p.url);
    s.setAttribute('aria-label', `Recording ${i + 1}`); s.add(new Option('Leave this one out', '')); group.lines.forEach(l => s.add(new Option(`${l.yo} (${l.en})`, l.id))); s.value = group.lines[first + i]?.id || ''; p.pick = s; li.append(b, s); return li;
  }));
  $('saveAll').hidden = $('dropAll').hidden = false;
};
$('saveAll').onclick = async () => {
  const use = pieces.filter(p => p.pick.value), ids = use.map(p => p.pick.value);
  if (new Set(ids).size < ids.length) { $('cutMsg').textContent = 'Two recordings are set to the same word. Change one of them first.'; return; }
  if (!use.length) { $('cutMsg').textContent = 'Every recording is set to be left out, so there is nothing to save.'; return; }
  $('saveAll').disabled = true;
  try { for (const p of use) await store(p.pick.value, p.data); clearCuts(); $('cutMsg').textContent = `Saved ${use.length} ${use.length === 1 ? 'recording' : 'recordings'} into the game.`; }
  catch { $('cutMsg').textContent = 'Some did not save. Is the black window still open?'; }
  $('saveAll').disabled = false; draw();
};
draw();
