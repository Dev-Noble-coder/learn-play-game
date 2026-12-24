// "Tell us how to improve the game". What people send goes to the table "feedback" in the Supabase project (tools/feedback.sql). Only the owner of the project can read it.
import { ACCOUNT } from './account-config.js';

const FACES = [['love', 'I love it', 'M8 14c1.200 2.600 6.800 2.600 8 0Z'], ['okay', 'It is okay', 'M8.500 15.500h7'], ['no', 'I don’t like it', 'M8.500 16.500c1.200-1.900 5.800-1.900 7 0']];
const ABOUT = [['idea', 'I have an idea'], ['broken', 'Something is broken'], ['hard', 'Too hard'], ['easy', 'Too easy'], ['sound', 'Sound and voices'], ['other', 'Something else']];
export async function send(what, get = (...a) => fetch(...a), { url, key } = ACCOUNT) {
  let r; try { r = await get(`${url}/rest/v1/rpc/send_feedback`, { method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_face: what.face, p_about: what.about, p_words: what.words }) }); } catch { return 'offline'; }
  if (r.ok) return 'sent'; return (await r.json().catch(() => null))?.code === 'PT429' || r.status === 429 ? 'busy' : 'failed';
}
export function feedback({ $, sfx }) {
  const say = { offline: 'No internet. Your words are still here, so you can try again.', busy: 'Many people are writing to us right now. Please try again in an hour.', failed: 'That did not work. Your words are still here, so please try again.' }; let face = null, about = null, busy = false;
  const mark = (box, v) => { for (const b of $(box).children) b.setAttribute('aria-checked', b.dataset.v === v); };
  const fill = (box, list, html, set) => $(box).replaceChildren(...list.map(x => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.v = x[0]; b.innerHTML = html(x); b.append(x[1]); b.onclick = () => { sfx.tap(); $('tellError').textContent = ''; mark(box, set(x[0])); }; return b; }));
  fill('tellFace', FACES, x => `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.500"/><path d="${x[2]}M9 9.500v.01M15 9.500v.01"/></svg>`, v => (face = face === v ? null : v)); fill('tellAbout', ABOUT, () => '', v => (about = about === v ? null : v));
  const show = done => { $('tellForm').hidden = done; $('tellDone').hidden = !done; }, shut = () => { sfx.tap(); $('tell').hidden = true; };
  $('tellClose').onclick = $('tellBye').onclick = shut;
  $('tellForm').onsubmit = async e => {
    e.preventDefault(); if (busy) return; const words = $('tellWords').value.trim(); if (!face && !about && !words) { sfx.oops(); $('tellError').textContent = 'Choose a face or write something first.'; return; }
    busy = true; $('tellGo').disabled = true; $('tellError').textContent = 'Sending…'; const was = await send({ face, about, words }); busy = false; $('tellGo').disabled = false; $('tellError').textContent = say[was] || '';
    if (was === 'sent') { face = about = null; mark('tellFace'); mark('tellAbout'); $('tellWords').value = ''; show(true); sfx.good(); }
  };
  return { open() { sfx.tap(); show(false); mark('tellFace', face); mark('tellAbout', about); $('tellError').textContent = ''; $('tell').hidden = false; $('tell').firstElementChild.scrollTop = 0; } };
}
