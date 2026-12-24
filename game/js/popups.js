// Every pop-up gets an X in the corner. It does the same as the pop-up's own way out, and so does the Escape key.
const CROSS = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const shown = el => !el.closest('[hidden]'), wayOut = box => [...box.querySelectorAll('[data-out]')].find(shown);
export const anyOpen = () => [...document.querySelectorAll('.over, #paint')].some(shown);
export function popups() {
  for (const box of document.querySelectorAll('.over, #ask, #ring')) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'x'; b.setAttribute('aria-label', 'Close'); b.innerHTML = CROSS; b.onclick = () => wayOut(box)?.click();
    if (box.matches('.over')) box.firstElementChild.prepend(b); else box.append(b);
  }
  // The pop-up on top is the last one on the page that is open.
  addEventListener('keydown', e => { if (e.key !== 'Escape') return; const top = [...document.querySelectorAll('.over, #ask, #ring')].filter(shown).at(-1); if (top) { e.preventDefault(); wayOut(top)?.click(); } });
}
