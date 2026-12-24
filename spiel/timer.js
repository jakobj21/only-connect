/* Timer */
const T = {
  make: s => s > 0 ? {total: s * 1000, left: s * 1000, end: null} : null,
  left: t => !t ? 0 : t.end != null ? Math.max(0, t.end - Date.now()) : t.left,
  start(t) { if (t && t.end == null && t.left > 0) t.end = Date.now() + t.left; },
  pause(t) { if (t && t.end != null) { t.left = T.left(t); t.end = null; } },
};
const tds = t => t ? {l: T.left(t), tt: t.total, r: t.end != null} : null;
const fmt = ms => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
let TM = null;
const tmLeft = () => !TM ? 0 : TM.r ? Math.max(0, TM.l - (Date.now() - TM.at)) : TM.l;
const tmPct = l => TM && TM.tt ? l / TM.tt * 100 : 0;
const tmLow = l => l > 0 && l < 10000;
function updTimers() {
  if (!TM) return;
  const left = tmLeft();
  for (const el of document.querySelectorAll('[data-tm]')) {
    el.querySelector('b').textContent = fmt(left);
    el.querySelector('span').style.width = tmPct(left) + '%';
    el.classList.toggle('low', tmLow(left));
  }
}
