/* Was die Bühne zeigt (ohne Lösungen, bis sie aufgedeckt sind) */
function ds(forSend) {
  const g = S.game;
  if (!g) return {ph: 'logo'};
  const k = g.rounds[g.ri];
  const d = {ph: g.phase, rk: k, rn: g.ri + 1, rt: g.rounds.length, teams: g.teams.map(t => ({n: t.name, s: t.score, c: t.color})), bump: g.bump || null};
  if (g.phase === 'q' || g.phase === 'qnext') { d.qn = g.qi + 1; d.qt = g.pool[k].length; }
  if (g.phase === 'q' && g.q) {
    const q = g.q, it = g.pool[q.k][q.i];
    Object.assign(d, {k: q.k, qid: q.k + q.i, shown: q.shown, rev: q.rev, t: tds(q.t), tu: !!q.tu, turn: q.turn ?? null, val: q.val, out: q.out || [], got: q.got ?? null, gp: q.gp, buzz: q.buzz || null, cards: it.c.map((x, j) => q.rev || j < q.shown ? x : null), ans: q.rev ? it.a : null});
  } else if (g.phase === 'wallnext') {
    d.team = g.wallTeam; d.wn = g.wallTeam % g.pool.wall.length + 1;
  } else if (g.phase === 'wall' && g.w) {
    const w = g.w, wall = g.pool.wall[w.i];
    Object.assign(d, {team: w.team, wid: w.i + '-' + w.team, st: w.st, lives: w.lives, ml: C.wallLives, t: tds(w.t), shake: w.shake, res: w.res, solved: w.found.length === 4, pts: w.res ? wallPts(w) : null});
    d.rows = wallRows(w).map(r => {
      const o = {g: r.g, f: r.found, x: r.ids.map(n => wall.g[n >> 2].c[n & 3]), s: r.ids.map(n => w.sel.includes(n)), con: r.g != null && w.rev[r.g] ? wall.g[r.g].a : null, ok: r.g != null ? w.ok[r.g] : null};
      if (!forSend) o.ids = r.ids;
      return o;
    });
  } else if (g.phase === 'vow' && g.v) {
    const v = g.v, cur = v.list[v.pos];
    Object.assign(d, {go: v.go, done: !cur, pos: v.pos, tot: v.list.length, t: tds(v.t), over: !!v.over, turn: v.turn ?? null, out: v.out || [], got: v.got ?? null});
    if (cur) { const c = g.pool.vow[cur[0]]; d.cat = c.cat; if (v.go) d.puz = vowelless(c.items[cur[1]]); d.ans = v.rev ? c.items[cur[1]] : null; }
  }
  return d;
}

/* Bühne */
// fresh: true, wenn sich ein Wert seit dem letzten Zeichnen geändert hat (für einmalige Animationen)
const seen = {};
const fresh = (k, v) => { const f = seen[k] !== v; seen[k] = v; return f; };
const ladder = (pts, cur) => `<div class="ladder" aria-label="Punkte">${pts.map((p, i) => `<span class="${i === cur ? 'on' : i < cur ? 'past' : ''}">${p}</span>`).join('')}</div>`;
// Balken gleich mit dem aktuellen Stand erzeugen, sonst startet er beim Neuzeichnen voll und läuft sichtbar zurück
const timerH = t => { if (!t) return ''; const l = tmLeft(); return `<div class="timer${tmLow(l) ? ' low' : ''}" data-tm><b>${fmt(l)}</b><i><span style="width:${tmPct(l)}%"></span></i></div>`; };
const qrOk = q => !!q && q.n > 0 && q.n < 60 && /^[MhvHz0-9 -]+$/.test(str(q.d));
const qrH = q => `<div class="qr"><svg viewBox="-3 -3 ${q.n + 6} ${q.n + 6}" shape-rendering="crispEdges" role="img" aria-label="QR-Code zum Handy-Buzzer"><path d="${q.d}"/></svg></div>`;
const short = u => esc(str(u).replace(/^https?:\/\//, ''));
function logoS(d) {
  const j = d.join && qrOk(d.join.qr) ? d.join : null;
  if (!j) return `<div class="st logo"><div class="logo-in">${ART}<h1>Der rote Faden</h1><p class="lead">Gleich geht's los.</p></div></div>`;
  const ts = Array.isArray(d.teams) ? d.teams : [];
  return `<div class="st logo two"><div class="logo-in"><h1>Der rote Faden</h1><div class="lteams">${ts.map(t => `<span style="--tc:${col(t.c)}">${esc(t.n)}${t.p ? ' ✓' : ''}</span>`).join('')}</div></div><div class="join">${qrH(j.qr)}<span class="jurl">${short(j.url)}</span></div></div>`;
}
function stage(d, host) {
  TM = d.t ? {l: +d.t.l || 0, tt: +d.t.tt || 0, r: !!d.t.r, at: S.view === 'display' ? S.dispAt : Date.now()} : null;
  if (d.ph === 'logo' || (d.ph !== 'end' && !R[d.rk]) || !Array.isArray(d.teams)) return logoS(d);
  const r = R[d.rk];
  const body = d.ph === 'intro' ? introS(d, r) : d.ph === 'qnext' ? qnextS(d, r) : d.ph === 'q' ? qS(d, r) : d.ph === 'wallnext' ? wnextS(d) : d.ph === 'wall' ? wallS(d, host) : d.ph === 'vow' ? vowS(d) : d.ph === 'end' ? finS(d) : '';
  const where = d.ph === 'end' ? 'Endstand' : `Runde ${esc(d.rn)} von ${esc(d.rt)} · ${r.title}${d.qn ? ` · Frage ${esc(d.qn)} von ${esc(d.qt)}` : ''}`;
  return `<div class="st"><header class="st-h"><b class="brand">${MARK}Der rote Faden</b><span>${where}</span></header><div class="st-m">${body}</div>${d.ph === 'end' ? '' : scoreS(d)}</div>`;
}
function scoreS(d) {
  const bz = d.bump && fresh('bump', d.bump.at) ? d.bump.t || {} : {};
  const turn = d.ph === 'vow' ? d.turn : null, out = d.ph === 'vow' && Array.isArray(d.out) ? d.out : [];
  return `<footer class="sc">${d.teams.map((t, i) => `<div class="chip${bz[i] != null ? ' bump' : ''}${i === turn ? ' turn' : ''}${out.includes(i) ? ' out' : ''}" style="--tc:${col(t.c)}"><span>${esc(t.n)}</span><b>${esc(t.s)}</b>${bz[i] != null ? `<em>${+bz[i] > 0 ? '+' : ''}${esc(bz[i])}</em>` : ''}</div>`).join('')}</footer>`;
}
const introS = (d, r) => `<div class="intro"><p class="kick">Runde ${esc(d.rn)}</p><h2>${r.title}</h2></div>`;
const qnextS = (d, r) => `<div class="intro"><p class="kick">Frage ${esc(d.qn)} von ${esc(d.qt)}</p><h2>${r.title}</h2></div>`;
function wnextS(d) {
  const t = d.teams[d.team] || {n: '', c: '#888888'};
  return `<div class="intro"><p class="kick">Wand ${esc(d.wn)}</p><h2><span class="wteam" style="--tc:${col(t.c)}">${esc(t.n)}</span></h2><p class="lead">ist an der Wand. Bereit?</p></div>`;
}
function qS(d, r) {
  const cards = Array.isArray(d.cards) ? d.cards : [];
  const nk = fresh('qcard', d.qid + ':' + d.shown + ':' + d.rev);
  const cardH = cards.map((x, j) => {
    const rot = [-2, 1.5, -1, 2][j] || 0;
    if (x != null) return `<div class="card${nk && (d.rev ? j >= d.shown : j === d.shown - 1) ? ' new' : ''}" style="--r:${rot}deg"><i class="pin" data-tg="q"></i><span class="${fit(x)}">${esc(x)}</span></div>`;
    if (d.k === 'seq' && j === 3) return `<div class="card ask" style="--r:${rot}deg"><span>?</span></div>`;
    return `<div class="card back" style="--r:${rot}deg"><span>${j + 1}</span></div>`;
  }).join('');
  const bzt = d.buzz && fresh('qbuzz', d.qid + ':' + d.buzz.at) ? +d.buzz.ti : -1;
  const out = Array.isArray(d.out) ? d.out : [];
  const locks = d.teams.map((t, i) => {
    let s = d.rev || d.tu ? '–' : 'kann buzzern', cls = '';
    if (i === d.turn) { s = `antwortet · ${d.val} ${+d.val === 1 ? 'Punkt' : 'Punkte'}`; cls = 'on'; }
    else if (i === d.got) { s = `richtig · +${d.gp}`; cls = 'on'; }
    else if (out.includes(i)) { s = 'falsch · raus'; cls = 'no'; }
    else if (d.turn != null) s = 'gesperrt';
    return `<div class="lk ${cls}${i === bzt ? ' buzz' : ''}" style="--tc:${col(t.c)}"><b>${esc(t.n)}</b><span>${esc(s)}</span></div>`;
  }).join('');
  const tt = d.turn != null ? d.teams[d.turn] : null;
  const slot = d.rev
    ? (str(d.ans).trim() ? `<div class="ans${fresh('ans', d.qid) ? ' new' : ''}"><small>${d.k === 'seq' ? 'Die Reihe' : 'Die Verbindung'}</small><b>${esc(d.ans)}</b></div>` : '')
    : `<div class="vtw">${tt ? `<div class="vturn${bzt === d.turn ? ' new' : ''}" style="--tc:${col(tt.c)}">${esc(tt.n)} ist dran!</div>` : ''}</div>`;
  return `<div class="q"><div class="q-top">${ladder(r.pts, d.rev ? -1 : d.shown - 1)}${timerH(d.t)}${d.tu && !d.rev ? '<span class="tu">Zeit!</span>' : ''}</div><div class="cards" data-thread>${cardH}<svg class="thread" aria-hidden="true"></svg></div>${slot}<div class="locks">${locks}</div></div>`;
}
function wallS(d, host) {
  const tm = d.teams[d.team] || {n: '', c: '#888888'};
  const rows = Array.isArray(d.rows) ? d.rows : [];
  const sh = fresh('shake', d.wid + ':' + d.shake) && d.shake > 0;
  const nf = rows.filter(r => r.f).length, newRow = fresh('wfound', d.wid + ':' + nf) ? nf - 1 : -1;
  const rowH = rows.map((rw, ri) => {
    const grp = rw.g != null, gc = grp ? GC[rw.g] || '#888888' : 'transparent';
    const tiles = (rw.x || []).map((x, j) => {
      const id = rw.ids ? rw.ids[j] : null;
      const cls = grp ? (rw.f ? 'tile fd' + (ri === newRow ? ' new' : '') : 'tile miss') : rw.s && rw.s[j] ? 'tile sel' : 'tile';
      const can = host && d.st === 'play' && !grp && id != null;
      return `<button class="${cls}" style="--gc:${gc}" ${can ? `data-act="tile" data-a="${id}"` : 'disabled'}>${grp ? `<i class="pin" data-tg="r${ri}"></i>` : ''}<span class="${fit(x)}">${esc(x)}</span></button>`;
    }).join('');
    const con = rw.con != null ? `<div class="wcon${rw.ok === false ? ' no' : ''}">${esc(rw.con)}${rw.ok === true ? ' ✓' : rw.ok === false ? ' ✕' : ''}</div>` : '';
    return `<div class="wrow">${tiles}${con}</div>`;
  }).join('');
  const lives = d.lives != null ? `<span class="lives" aria-label="${esc(d.lives)} Versuche übrig">${Array.from({length: +d.ml || 3}, (_, i) => `<i class="${i < d.lives ? 'on' : ''}"></i>`).join('')}</span>` : '';
  const status = d.st === 'over' && !d.res ? `<span class="tu">${d.solved ? 'Gelöst!' : 'Eingefroren'}</span>` : '';
  const p = d.pts;
  const pts = p ? `<p class="wpts">Gruppen ${esc(p.f)} · Verbindungen ${esc(p.c)}${p.b ? ' · Bonus 2' : ''} · <b>${esc(p.sum)} Punkte</b></p>` : '';
  return `<div class="wallw"><div class="w-top"><b class="wteam" style="--tc:${col(tm.c)}">${esc(tm.n)}</b>${lives}${status}${timerH(d.t)}</div><div class="wall${sh ? ' shake' : ''}" data-thread="5">${rowH}<svg class="thread" aria-hidden="true"></svg></div>${pts}</div>`;
}
function vowS(d) {
  let mid;
  if (!d.go) mid = `<p class="vready">Bereit? Die erste Kategorie:</p><p class="vcat big">${esc(d.cat)}</p>`;
  else if (d.done) mid = '<p class="vcat big">Alle Rätsel gespielt.</p>';
  else {
    const tt = d.turn != null ? d.teams[d.turn] : null, gt = d.got != null ? d.teams[d.got] : null;
    const nb = fresh('vbuzz', d.pos + ':' + d.turn + ':' + (Array.isArray(d.out) ? d.out.length : 0));
    const banner = tt ? `<div class="vturn${nb ? ' new' : ''}" style="--tc:${col(tt.c)}">${esc(tt.n)} ist dran!</div>` : gt ? `<div class="vturn" style="--tc:${col(gt.c)}">+1 für ${esc(gt.n)}</div>` : '';
    mid = `<p class="vcat">${esc(d.cat)}</p><div class="puz${fresh('puz', d.pos) ? ' new' : ''}">${esc(d.puz)}</div><div class="vans">${d.ans != null ? esc(d.ans) : ''}</div><div class="vtw">${banner}</div>`;
  }
  return `<div class="vow"><div class="q-top"><span class="prog">${d.go && !d.done ? `Rätsel ${esc(+d.pos + 1)} von ${esc(d.tot)}` : ''}</span>${timerH(d.t)}${d.over ? '<span class="tu">Zeit ist um!</span>' : ''}</div>${mid}</div>`;
}
function finS(d) {
  const ts = d.teams.map(t => ({n: t.n, s: +t.s || 0, c: t.c})).sort((a, b) => b.s - a.s);
  const top = ts[0] ? ts[0].s : 0, max = Math.max(1, ...ts.map(t => t.s)), win = ts.filter(t => t.s === top);
  const head = ts.length === 1 ? `${esc(ts[0].n)}: ${top} Punkte` : win.length > 1 ? `Unentschieden: ${win.map(w => esc(w.n)).join(' und ')}` : `${esc(win[0].n)} gewinnt!`;
  return `<div class="fin"><h2>${head}</h2><div class="bars">${ts.map((t, i) => `<div class="barrow"><span class="bn">${i + 1}. ${esc(t.n)}</span><div class="bt2"><i style="width:${Math.max(3, t.s / max * 100)}%;background:${col(t.c)}"></i></div><b>${t.s}</b></div>`).join('')}</div></div>`;
}

/* Roter Faden zwischen den Nadeln */
function drawThreads() {
  for (const box of document.querySelectorAll('[data-thread]')) {
    const svg = box.querySelector(':scope > svg.thread');
    if (!svg) continue;
    const b = box.getBoundingClientRect();
    if (!b.width) continue;
    svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
    const fixed = box.dataset.thread ? +box.dataset.thread : null, grp = {};
    for (const p of box.querySelectorAll('[data-tg]')) {
      const r = p.getBoundingClientRect();
      (grp[p.dataset.tg] = grp[p.dataset.tg] || []).push([r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top]);
    }
    svg.innerHTML = Object.values(grp).filter(ps => ps.length > 1).map(ps => {
      let dd = `M${ps[0][0].toFixed(1)} ${ps[0][1].toFixed(1)}`;
      for (let i = 1; i < ps.length; i++) {
        const [x0, y0] = ps[i - 1], [x1, y1] = ps[i];
        const sag = fixed ?? Math.min(60, Math.hypot(x1 - x0, y1 - y0) * 0.18);
        dd += ` Q${((x0 + x1) / 2).toFixed(1)} ${(Math.max(y0, y1) + sag).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      }
      return `<path d="${dd}"/>`;
    }).join('');
  }
}
const threadObserver = new ResizeObserver(() => drawThreads());
threadObserver.observe(app);
app.addEventListener('animationend', drawThreads);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawThreads);
