/* Spielablauf */
function newGame() {
  const pool = {};
  for (const k of ORDER) pool[k] = clone(ready(k));
  pool.vow = pool.vow.map(v => ({cat: v.cat, items: v.items.filter(x => str(x).trim())}));
  const rounds = (Array.isArray(C.rounds) ? C.rounds : ORDER).filter(k => R[k] && pool[k].length);
  if (!rounds.length) { toast('In QUESTIONS stehen keine vollständigen Fragen für die Runden aus CONFIG.rounds.'); return; }
  S.game = {ver: 3, pool, rounds, ri: 0, phase: 'intro', qi: 0, wallTeam: 0, q: null, w: null, v: null, bump: null, teams: setupTeams().map(t => ({name: t.n, score: 0, color: t.c}))};
  S.view = 'game';
  commit();
}
function award(ti, d) {
  const g = S.game;
  if (!d || !g.teams[ti]) return;
  g.teams[ti].score += d;
  if (!g.bump || Date.now() - g.bump.at > 300) g.bump = {at: Date.now(), t: {}};
  g.bump.t[ti] = (g.bump.t[ti] || 0) + d;
}
function nextRound() { const g = S.game; g.ri++; g.q = g.w = g.v = null; g.phase = g.ri >= g.rounds.length ? 'end' : 'intro'; }
function curTimer() { const g = S.game; if (!g) return null; return g.phase === 'q' ? g.q && g.q.t : g.phase === 'wall' ? g.w && g.w.t : g.phase === 'vow' ? g.v && g.v.t : null; }
function startRound() {
  const g = S.game, k = g.rounds[g.ri];
  if (k === 'conn' || k === 'seq') { g.qi = 0; startQ(); }
  else if (k === 'wall') { g.wallTeam = 0; g.phase = 'wallnext'; }
  else startVow();
  commit();
}
function startQ() {
  const g = S.game, k = g.rounds[g.ri];
  // turn: Team, das gerade antwortet · out: falsch geantwortet, für diese Frage raus · got/gp: richtig, mit Punkten
  g.q = {k, i: g.qi, shown: 1, rev: false, tu: false, turn: null, val: 0, out: [], got: null, gp: 0, buzz: null, t: T.make(C.clueSeconds)};
  T.start(g.q.t);
  g.phase = 'q';
}
function nextClue() { const q = S.game.q; if (!q || q.rev || q.turn != null || q.shown >= R[q.k].max) return; q.shown++; commit(); }
function qJudge(ok) {
  const g = S.game, q = g.q, ti = q ? q.turn : null;
  if (ti == null || q.rev) return;
  q.turn = null;
  if (ok) { award(ti, q.val); q.got = ti; q.gp = q.val; q.rev = true; sfx('ok'); }
  else {
    q.out.push(ti); sfx('no');
    if (q.out.length >= g.teams.length) q.rev = true;
    else if (!q.tu) T.start(q.t);
  }
  commit();
}
function doReveal() { const q = S.game.q; if (!q || q.rev) return; q.turn = null; q.rev = true; T.pause(q.t); commit(); }
function finishQ() {
  const g = S.game, q = g.q;
  if (!q || !q.rev) return;
  g.qi++; g.q = null;
  if (g.qi < g.pool[q.k].length) g.phase = 'qnext'; else nextRound();
  commit();
}
function wallRows(w) {
  const rows = w.found.map(gi => ({g: gi, found: true, ids: [0, 1, 2, 3].map(j => gi * 4 + j)}));
  if (w.res) { for (const gi of [0, 1, 2, 3]) if (!w.found.includes(gi)) rows.push({g: gi, found: false, ids: [0, 1, 2, 3].map(j => gi * 4 + j)}); }
  else { const rest = w.order.filter(n => !w.found.includes(n >> 2)); for (let r = 0; r < rest.length; r += 4) rows.push({g: null, found: false, ids: rest.slice(r, r + 4)}); }
  return rows;
}
const wallPts = w => { const f = w.found.length, c = w.ok.filter(x => x === true).length, b = f === 4 && c === 4 ? 2 : 0; return {f, c, b, sum: f + c + b}; };
function startWall() {
  const g = S.game;
  g.w = {team: g.wallTeam, i: g.wallTeam % g.pool.wall.length, order: shuffle([...Array(16).keys()]), found: [], sel: [], lives: null, t: T.make(C.wallSeconds), st: 'play', res: false, rev: [false, false, false, false], ok: [null, null, null, null], shake: 0};
  T.start(g.w.t);
  g.phase = 'wall';
  commit();
}
function endWall() { const w = S.game.w; w.st = 'over'; w.sel = []; T.pause(w.t); }
function doTile(n) {
  const w = S.game.w;
  if (!w || w.st !== 'play' || w.found.includes(n >> 2)) return;
  const at = w.sel.indexOf(n);
  if (at >= 0) w.sel.splice(at, 1); else w.sel.push(n);
  if (w.sel.length === 4) {
    if (new Set(w.sel.map(x => x >> 2)).size === 1) {
      w.found.push(n >> 2); w.sel = []; sfx('ok');
      if (w.found.length === 2 && w.lives == null) w.lives = C.wallLives;
      if (w.found.length === 3) { w.found.push([0, 1, 2, 3].find(x => !w.found.includes(x))); endWall(); }
    } else {
      w.sel = []; w.shake++; sfx('no');
      if (w.lives != null) { w.lives--; if (w.lives <= 0) endWall(); }
    }
  }
  commit();
}
function finishWall() {
  const g = S.game, w = g.w;
  award(w.team, wallPts(w).sum);
  g.wallTeam++; g.w = null;
  if (g.wallTeam < g.teams.length) g.phase = 'wallnext'; else nextRound();
  commit();
}
function startVow() {
  const g = S.game, list = [];
  g.pool.vow.forEach((c, ci) => c.items.forEach((_, ii) => list.push([ci, ii])));
  g.v = {list, pos: 0, rev: false, go: false, over: false, turn: null, out: [], got: null, t: T.make(C.vowelSeconds)};
  g.phase = 'vow';
}
function vowGo() { const v = S.game.v; v.go = true; T.start(v.t); commit(); }
function vowNext() {
  const v = S.game.v;
  if (v.pos < v.list.length) v.pos++;
  v.rev = false; v.turn = null; v.out = []; v.got = null;
  if (v.pos >= v.list.length) T.pause(v.t);
  commit();
}
function vJudge(ok) {
  const g = S.game, v = g.v, ti = v ? v.turn : null;
  if (ti == null) return;
  v.turn = null;
  if (ok) { award(ti, 1); v.got = ti; v.rev = true; sfx('ok'); }
  else { award(ti, -1); v.out.push(ti); sfx('no'); if (v.out.length >= g.teams.length) v.rev = true; }
  commit();
}
function onTimeUp() {
  const g = S.game;
  sfx('time');
  if (g.phase === 'q') g.q.tu = true;
  else if (g.phase === 'wall' && g.w.st === 'play') endWall();
  else if (g.phase === 'vow') g.v.over = true;
  commit();
}

/* Buzzer */
// o: laufende Frage bzw. Vokalrunde, live: es darf gerade grundsätzlich gebuzzert werden
function buzzInfo() {
  const {phase, q, v} = S.game;
  if (phase === 'q' && q) return {o: q, live: !q.rev && !q.tu};
  if (phase === 'vow' && v) return {o: v, live: v.go && !v.rev && !v.over && !!v.list[v.pos]};
  return null;
}
function buzz(ti) {
  if (!(ti >= 0 && ti < 4)) return;
  if (S.view === 'home') {
    const el = document.getElementById('hb' + ti);
    if (el) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); sfx('buzz', ti); }
    return;
  }
  const g = S.game;
  if (S.view !== 'game' || !g || !g.teams[ti]) return;
  const b = buzzInfo();
  if (!b || !b.live || b.o.turn != null || b.o.out.includes(ti)) return;
  b.o.turn = ti;
  if (g.phase === 'q') { const q = g.q; q.val = R[q.k].pts[q.shown - 1]; q.buzz = {ti, at: Date.now()}; T.pause(q.t); }
  sfx('buzz', ti);
  commit();
}
