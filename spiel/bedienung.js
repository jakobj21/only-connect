/* Zeichnen, Klicks und Tasten. Wird als Letztes geladen und startet alles. */
const gameV = () => `<div class="host"><div class="stage">${stage(ds(false), true)}</div><aside class="ctl" aria-label="Steuerung">${ctlV()}</aside></div>`;
const displayV = () => `<div class="disp"><div class="stage">${stage(S.disp || {ph: 'logo'}, false)}</div><div class="dctl"><button class="btn sm" data-act="fs">Vollbild</button></div></div>`;

function render() {
  if (S.view === 'game' && !S.game) S.view = 'home';
  const v = S.view, ctl = app.querySelector('.ctl'), cs = ctl ? ctl.scrollTop : 0;
  document.body.className = 'v-' + v;
  app.innerHTML = v === 'game' ? gameV() : v === 'display' ? displayV() : homeV();
  if (cs) { const c2 = app.querySelector('.ctl'); if (c2) c2.scrollTop = cs; }
  drawThreads();
  updTimers();
}
function commit() { LS.set('rf.game2', S.game); render(); send(); }

let tt = null;
function toast(m) { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 3200); }

/* Aktionen */
const ACT = {
  newgame() { newGame(); },
  resume() { S.view = 'game'; S.game.teams.forEach((t, i) => { t.name = teamName(i); }); commit(); },
  home() { S.view = 'home'; render(); send(); },
  count(a) {
    SETUP.n = +a; LS.set('rf.teams', SETUP); render(); send();
    const b = app.querySelector(`[data-act=count][data-a="${SETUP.n}"]`); if (b) b.focus();
  },
  tv() {
    try { TVW = window.open(location.href.split('#')[0] + '#tv', 'rf-tv', 'width=1280,height=760'); } catch (e) { TVW = null; }
    if (!TVW) { toast('Das TV-Fenster wurde blockiert – bitte Pop-ups für diese Datei erlauben.'); return; }
    toast('TV-Fenster geöffnet.');
    setTimeout(() => send(true), 700); setTimeout(() => send(true), 2000);
  },
  fs() { try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); } catch (e) {} },
  startRound() { startRound(); },
  startQ() { startQ(); commit(); },
  next() { nextClue(); },
  hbuzz(a) { buzz(+a); },
  qjudge(a) { qJudge(a === '1'); },
  reveal() { doReveal(); },
  finishQ() { finishQ(); },
  startWall() { startWall(); },
  tile(a) { doTile(+a); },
  wres() { S.game.w.res = true; commit(); },
  wrev(a) { const w = S.game.w; w.rev[+a] = !w.rev[+a]; commit(); },
  wok(a) { const [g, v] = a.split(':'), w = S.game.w, val = v === '1'; w.ok[+g] = w.ok[+g] === val ? null : val; w.rev[+g] = true; commit(); },
  finishWall() { finishWall(); },
  vgo() { vowGo(); },
  vrev() { S.game.v.rev = true; commit(); },
  vnext() { vowNext(); },
  vjudge(a) { vJudge(a === '1'); },
  endRound() { nextRound(); commit(); },
  adj(a) { const [ti, d] = a.split(':').map(Number); award(ti, d); commit(); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const a = b.dataset.act;
  if (S.view === 'display' && a !== 'fs') return;
  const f = ACT[a];
  if (f) f(b.dataset.a);
});
app.addEventListener('input', e => {
  const i = e.target.dataset.name;
  if (i == null) return;
  SETUP.names[+i] = e.target.value; LS.set('rf.teams', SETUP); send();
});
addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input')) { if (e.key === 'Enter') e.target.blur(); return; }   // Ziffern im Namen sind kein Buzzer
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const ti = KEYS.indexOf(e.key);
  if (ti >= 0 && ti < 4) {
    e.preventDefault();
    if (S.view === 'display') relayBuzz(ti); else buzz(ti);
    return;
  }
  if (S.view !== 'game' || !S.game) return;
  if ((e.key === ' ' || e.key === 'Enter') && e.target.closest && e.target.closest('button')) return;
  const g = S.game, key = e.key.toLowerCase(), space = e.key === ' ' || e.key === 'ArrowRight';
  if (space) e.preventDefault();
  if (g.phase === 'intro' && space) startRound();
  else if (g.phase === 'qnext' && space) { startQ(); commit(); }
  else if (g.phase === 'wallnext' && space) startWall();
  else if (g.phase === 'q' && g.q) {
    const q = g.q;
    if (q.turn != null) { if (key === 'r') qJudge(true); else if (key === 'f') qJudge(false); }
    else if (q.rev) { if (space) finishQ(); }
    else if (space) nextClue();
    else if (e.key === 'Enter') { e.preventDefault(); doReveal(); }
  }
  else if (g.phase === 'vow' && g.v) {
    const v = g.v;
    if (!v.go) { if (space) vowGo(); }
    else if (v.turn != null) { if (key === 'r') vJudge(true); else if (key === 'f') vJudge(false); }
    else if (space && !v.over && v.list[v.pos]) { if (v.rev) vowNext(); else { v.rev = true; commit(); } }
  }
});
addEventListener('hashchange', () => { if (isTv() && S.view !== 'display') { S.view = 'display'; render(); } });

setInterval(() => {
  if (S.view === 'game' && S.game) { const t = curTimer(); if (t && t.end != null && T.left(t) === 0) { T.pause(t); onTimeUp(); } }
  updTimers();
}, 200);
setInterval(() => { if (S.view === 'game' || (TVW && !TVW.closed)) send(true); }, 3000);

/* Start */
render();
tvOpen();
netOpen();
addEventListener('focus', () => netOpen());
