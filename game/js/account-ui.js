// The gentle question after playing, the page for grown-ups, and saving in the background. The game always works without an account.
import { ACCOUNT } from './account-config.js';
import { account } from './account.js';
import { merge, into, tidy, equal } from './save-rules.js';
import { anyOpen } from './popups.js';

const SAYS = {
  invalid_credentials: 'The email or the password is not right.', user_already_exists: 'This email already has an account. Choose “I have an account”.', email_exists: 'This email already has an account. Choose “I have an account”.',
  weak_password: 'Please choose a longer password.', email_address_invalid: 'That does not look like an email address.', validation_failed: 'That does not look like an email address.', email_not_confirmed: 'First open the email we sent you and tap the link in it. Then log in here.', same_password: 'Please choose a password you have not used here before.',
  email_address_not_authorized: 'New accounts are closed at the moment. The game is still saved on this device.', signup_disabled: 'New accounts are closed at the moment. The game is still saved on this device.', over_email_send_rate_limit: 'We cannot send another email just yet. Please wait a minute and try again. If it still does not work, try again in an hour.', over_request_rate_limit: 'Too many tries. Please wait a few minutes.',
  offline: 'No internet. The game is still saved on this device.', signed_out: 'Please log in again. The game is still saved on this device.',
};
const MASK = m => m.replace(/^(.).*(@.*)$/, '$1•••$2'), says = e => SAYS[e.code] || (e.status === 429 ? SAYS.over_request_rate_limit : 'That did not work. Please try again in a moment. The game is still saved on this device.');

export function accounts({ $, save, art, store, sfx, refresh, mode, keepBoth, jot }) {
  const box = account({ ...ACCOUNT, store, home: location.origin + location.pathname }), on = !!(ACCOUNT.url && ACCOUNT.key) && (ACCOUNT.open || new URLSearchParams(location.search).has('accounts') || !!box.me || !!box.joining || /[#&](access_token|error_code)=/.test(location.hash)); $('acctPart').hidden = !on; if (!on) return { changed() {}, offer() {}, tick() {}, get me() { return null; } };
  let dirty = false, timer = 0, want = false, calm = 0, asked = false, waiting = null, later = false, noted = 0, savedAt = null, trouble = '', busy = false, then = null, joining = true;
  const mine = () => { const d = tidy(save); if (art.cloth) d.cloth = art.cloth; return d; };
  const status = () => { const m = box.me; $('acctNote').textContent = m ? `${trouble || (savedAt ? `Saved at ${savedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.` : 'Logged in.')} Account: ${MASK(m.email)}` : `${trouble ? `${trouble} ` : box.joining ? `Waiting for a tap on the link in the email to ${MASK(box.joining)}. ` : ''}The game is saved on this device only. With an account, a grown-up can bring it back on another phone or computer.`; $('acctOpen').hidden = !!m; for (const id of ['acctSave', 'acctOut', 'acctDelete']) $(id).hidden = !m; };
  async function push(last) { clearTimeout(timer); timer = 0; if (!box.me || !dirty) return; dirty = false; try { await box.store(mine(), last); savedAt = new Date(); trouble = ''; } catch (e) { dirty = true; trouble = says(e); if (!last) timer = setTimeout(push, 60000); } status(); }
  const use = d => { into(save, d); if (d.cloth) art.cloth = d.cloth; save.owner = box.me?.id; keepBoth(); refresh(); };
  // Brings in what is saved in the account. The first time on a device, her choices from the account count.
  async function sync() {
    const there = await box.load(), id = box.me.id, first = save.owner !== id;
    if (there && first && save.owner) { const fresh = { ...tidy(there), owner: id }; store.setItem('learn-play-1', JSON.stringify(fresh)); store.setItem('learn-play-art-1', JSON.stringify({ pics: [], cloth: fresh.cloth || '' })); location.reload(); return; } // another family used this device before, and their game is safe in their own account
    if (there) { const d = merge(mine(), there, first || (there.at || 0) > (save.at || 0)); if (!equal(d, mine())) { if (mode() === 'title' || mode() === 'walk') use(d); else waiting = there; } dirty = !equal(d, tidy(there)); } else dirty = true;
    save.owner = id; keepBoth(); await push(); if (!dirty) { savedAt = new Date(); trouble = ''; } status();
  }

  /* ---------- when an account is a must ---------- */
  // She tries the game first. Then it stops here until a grown-up has made an account or logged in. While the email is on its way she can play for a day.
  // If the accounts cannot be reached, that is not her fault, so she can carry on and is asked again next time.
  const DAY = 24 * 3600e3, must = !!ACCOUNT.must, locked = () => must && !box.me && !later && !(box.joining && Date.now() - (save.mailed || 0) < DAY);
  const notHers = e => e.code === 'offline' || e.status >= 500 || e.status === 429 || ['email_address_not_authorized', 'signup_disabled'].includes(e.code);
  function wall() {
    $('wallText').textContent = box.joining ? `We are still waiting for a tap on the link in the email to ${MASK(box.joining)}. Tap it, or start again here.` : `You have tried the game${save.beads ? ` and earned ${save.beads} ${save.beads === 1 ? 'bead' : 'beads'}` : ''}. To carry on, ask a grown-up to make a free account with you. Everything you did is kept.`;
    $('wallHead').textContent = `Well done, ${save.name}!`; part('wall');
  }
  $('wallNew').onclick = () => { sfx.tap(); gate(() => form(true)); }; $('wallOld').onclick = () => { sfx.tap(); gate(() => form(false)); }; $('wallLater').onclick = () => { sfx.tap(); later = true; shut(); };

  /* ---------- the page for grown-ups ---------- */
  const part = id => { const stay = locked() && ['wall', 'gate', 'joinForm'].includes(id); for (const b of $('account').querySelectorAll('.x, #gate .shut, #joinForm .shut')) b.hidden = stay; $('wallLater').hidden = true; for (const p of ['wall', 'gate', 'joinForm', 'mailed', 'newPass', 'joined', 'sure']) $(p).hidden = p !== id; $('acctError').textContent = ''; $('account').hidden = false; }, shut = () => { $('account').hidden = true; $('joinPass').value = $('freshPass').value = ''; };
  let sum = 0; const newSum = () => { const a = 6 + Math.random() * 4 | 0, b = 3 + Math.random() * 6 | 0; sum = a * b; $('gateAsk').textContent = `What is ${a} × ${b}?`; $('gateNumber').value = ''; };
  function gate(next) { then = next; newSum(); part('gate'); $('gateNumber').focus(); }
  $('gate').onsubmit = e => { e.preventDefault(); if (Number($('gateNumber').value) === sum) return then(); newSum(); sfx.oops(); $('acctError').textContent = 'Not quite. Please ask a grown-up to help.'; };
  const kind = v => { joining = v; $('joinNew').setAttribute('aria-checked', v); $('joinOld').setAttribute('aria-checked', !v); $('agreePart').hidden = !v; $('agree').required = v; $('forgot').hidden = v; $('joinPass').autocomplete = v ? 'new-password' : 'current-password'; $('joinGo').textContent = v ? 'Create account' : 'Log in'; $('acctError').textContent = ''; };
  const form = v => { kind(v); part('joinForm'); }; $('joinNew').onclick = () => kind(true); $('joinOld').onclick = () => kind(false); $('joinShow').onchange = e => { $('joinPass').type = e.target.checked ? 'text' : 'password'; };
  const joined = () => { sfx.good(); $('joinedText').textContent = `${save.name || 'The game'}${save.name ? '’s game' : ''} is saved. Log in with the same email and password on any phone or computer to carry on.`; part('joined'); };
  const mailed = (email, forgotten) => { $('mailedText').textContent = forgotten ? `If ${email} has an account, an email is on its way. Tap the link in it to choose a new password.` : `We sent an email to ${email}. Open it on this device and tap the link, and the game will be saved. Nothing there? Look in the spam folder.${must ? ' She can carry on playing until tomorrow.' : ''}`; if (!forgotten) { save.mailed = Date.now(); jot(); } part('mailed'); status(); };
  $('forgot').onclick = async () => { const email = $('joinMail').value.trim(); if (busy) return; if (!email || !$('joinMail').checkValidity()) { $('acctError').textContent = 'Type your email above first.'; return; } busy = true; $('acctError').textContent = 'One moment…'; try { await box.forgot(email); mailed(email, true); } catch (x) { $('acctError').textContent = says(x); } finally { busy = false; } };
  $('joinForm').onsubmit = async e => {
    e.preventDefault(); if (busy) return; const email = $('joinMail').value.trim(), pass = $('joinPass').value; if (joining && pass.length < 8) { $('acctError').textContent = 'Please use 8 or more letters and numbers for the password.'; return; }
    busy = true; $('joinGo').disabled = true; $('acctError').textContent = 'One moment…';
    try { if (joining && !(await box.create(email, pass))) { mailed(email); return; } if (!joining) await box.login(email, pass); await sync(); joined(); $('joinPass').value = ''; }
    catch (x) { $('acctError').textContent = box.me ? `You are logged in, but saving did not work yet. ${says(x)}` : says(x); $('wallLater').hidden = !(locked() && notHers(x)); } finally { busy = false; $('joinGo').disabled = false; status(); }
  };
  for (const b of document.querySelectorAll('#account .shut')) b.onclick = () => { sfx.tap(); shut(); };
  $('acctOpen').onclick = () => { sfx.tap(); gate(() => form(true)); }; $('acctSave').onclick = async () => { sfx.tap(); $('acctNote').textContent = 'Saving…'; dirty = true; try { await sync(); sfx.good(); } catch (e) { trouble = says(e); status(); } };
  $('acctOut').onclick = async () => { sfx.tap(); $('acctNote').textContent = 'Logging out…'; await push(); await box.logout(); savedAt = null; trouble = ''; status(); };
  $('acctDelete').onclick = () => { sfx.tap(); gate(() => part('sure')); };
  $('sureYes').onclick = async () => { if (busy) return; busy = true; $('acctError').textContent = 'One moment…'; try { await box.remove(); delete save.owner; keepBoth(); savedAt = null; trouble = 'The account and everything saved in it are deleted.'; shut(); } catch (x) { $('acctError').textContent = says(x); } finally { busy = false; status(); } };

  /* ---------- the question after playing ---------- */
  let showing = false; const hide = () => { showing = false; $('ask').hidden = true; }; $('askNo').onclick = () => { sfx.tap(); hide(); }; $('askYes').onclick = () => { sfx.tap(); hide(); gate(() => form(true)); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) push(true); else if (!box.me && box.wake()) { $('account').hidden = true; sync().catch(() => {}); } else if (box.me && !dirty && mode() !== 'busy') sync().catch(() => {}); });
  /* ---------- coming back through a link in an email ---------- */
  async function arrived() {
    const hash = location.hash; if (!/(^#|&)(access_token|error|error_code)=/.test(hash)) return false; history.replaceState(null, '', location.pathname + location.search); // the link must not stay in the address bar
    try {
      const a = await box.arrive(hash); if (!a) return false; if (a.kind === 'signup') { await sync(); joined(); return true; }
      if (a.kind === 'recovery') { $('freshFor').textContent = `New password for ${MASK(a.email)}`; part('newPass'); $('newPass').onsubmit = async e => { e.preventDefault(); if (busy) return; const v = $('freshPass').value; if (v.length < 8) { $('acctError').textContent = 'Please use 8 or more letters and numbers for the password.'; return; } busy = true; $('acctError').textContent = 'One moment…'; try { await a.change(v); await sync(); joined(); $('freshPass').value = ''; } catch (x) { $('acctError').textContent = says(x); } finally { busy = false; status(); } }; return true; }
      form(false); $('acctError').textContent = a.kind === 'elsewhere' ? 'Your email is confirmed. Now log in on the phone or computer she plays on.' : 'That link is too old or was already used. Try logging in first. If that does not work, make the account again to get a new email.';
    } catch (e) { form(false); $('acctError').textContent = says(e); } return true;
  }
  status(); arrived().then(yes => { if (!yes && box.me) sync().catch(e => { trouble = says(e); status(); }); });
  return {
    get me() { return box.me; }, sync, push,
    changed() { if (!box.me) return; dirty = true; timer ||= setTimeout(push, 6000); },
    offer() { want = true; }, // she has just earned something
    tick(dt) {
      calm = mode() === 'walk' ? calm + dt : 0; if (must) { if (!['title', 'tour'].includes(mode())) save.tried = (save.tried || 0) + dt; if ((noted += dt) > 10) { noted = 0; if (!box.me) jot(); } if (calm > 0.6 && locked() && save.tried >= ACCOUNT.free && $('banner').hidden && navigator.onLine !== false && !anyOpen()) wall(); }
      $('ask').hidden = !showing || calm < 0.4; if (calm > 0.5 && waiting) { const d = waiting; waiting = null; use(merge(mine(), d, false)); }
      const a = save.asked || { n: 0, at: 0 }; if (must || !want || asked || calm < 1.5 || box.me || save.beads < 3 || a.n > 2 || Date.now() - a.at < 20 * 3600e3) return;
      asked = showing = true; want = false; save.asked = { n: a.n + 1, at: Date.now() }; keepBoth(); $('askText').textContent = `${save.name}, shall we keep your ${save.beads} beads safe?`; sfx.bead();
    },
  };
}
