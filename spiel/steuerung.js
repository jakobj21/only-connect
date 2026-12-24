/* Steuerung für den Quizmaster */
function ctlV() {
  const g = S.game, k = g.rounds[g.ri], ph = g.phase;
  const tdot = t => `<i class="dot" style="background:${col(t.color)}"></i>`;
  const peek = txt => C.showAnswers ? `<p class="peek">Lösung: <b>${esc(txt)}</b></p>` : '';
  let c = '';
  if (ph === 'intro') {
    c = `<button class="btn pri big" data-act="startRound">Runde starten</button>`;
  } else if (ph === 'qnext') {
    c = `<p>Frage ${g.qi + 1} von ${g.pool[k].length}</p><button class="btn pri big" data-act="startQ">Frage starten</button>`;
  } else if (ph === 'q') {
    const q = g.q, it = g.pool[q.k][q.i], max = R[q.k].max;
    const sol = q.k === 'seq' ? it.c[3] + (str(it.a).trim() ? ' – ' + it.a : '') : it.a;
    const out = q.out.map(i => esc(g.teams[i].name)).join(', ');
    if (q.turn != null) {
      c = `${peek(sol)}<p><b>${esc(g.teams[q.turn].name)}</b> hat bei ${q.val} ${q.val === 1 ? 'Punkt' : 'Punkten'} gebuzzert. Stimmt die Antwort?</p>
<div class="row"><button class="btn pri big" data-act="qjudge" data-a="1">Richtig +${q.val}</button><button class="btn big" data-act="qjudge" data-a="0">Falsch</button></div>`;
    } else if (!q.rev) {
      c = `<button class="btn pri big" data-act="next"${q.shown >= max ? ' disabled' : ''}>${q.shown >= max ? 'Alle Hinweise sichtbar' : `Nächster Hinweis (${q.shown + 1} von ${max})`}</button>
<p class="muted">${q.tu ? 'Die Zeit ist um – niemand kann mehr buzzern.' : 'Warte auf einen Buzzer …'}${out ? ` Raus: ${out}.` : ''}</p>
<div class="tsel">${g.teams.map((t, i) => { const o = q.out.includes(i); return `<button class="tb" style="--tc:${col(t.color)}" data-act="hbuzz" data-a="${i}"${o || q.tu ? ' disabled' : ''}><b>${esc(t.name)}</b><small>${o ? 'falsch · raus' : `Buzzer ${esc(KEYS[i] ?? i + 1)} · von Hand`}</small></button>`; }).join('')}</div>
${peek(sol)}<button class="btn${q.tu ? ' pri big' : ''}" data-act="reveal">Niemand weiß es – auflösen</button>`;
    } else {
      const who = q.got != null ? `<b>${esc(g.teams[q.got].name)}</b> lag richtig: +${q.gp} ${q.gp === 1 ? 'Punkt' : 'Punkte'}.` : 'Niemand hatte die Lösung.';
      c = `<p>Lösung: <b>${esc(sol)}</b></p><p>${who}</p><button class="btn pri big" data-act="finishQ">${g.qi + 1 < g.pool[q.k].length ? 'Weiter zur nächsten Frage' : 'Runde beenden'}</button>`;
    }
  } else if (ph === 'wallnext') {
    c = `<p><b>${esc(g.teams[g.wallTeam].name)}</b> spielt Wand ${g.wallTeam % g.pool.wall.length + 1}.</p><button class="btn pri big" data-act="startWall">Wand starten</button>`;
  } else if (ph === 'wall') {
    const w = g.w, wall = g.pool.wall[w.i], tn = esc(g.teams[w.team].name);
    if (w.st === 'play') {
      c = `<p><b>${tn}</b> spielt.</p>${C.showAnswers ? `<div class="peek">${wall.g.map(x => `<div><b>${esc(x.a)}:</b> ${x.c.map(esc).join(', ')}</div>`).join('')}</div>` : ''}`;
    } else if (!w.res) {
      c = `<p>${w.found.length === 4 ? `<b>${tn}</b> hat die Wand gelöst!` : `Wand eingefroren. <b>${tn}</b> hat ${w.found.length} von 4 Gruppen gefunden.`}</p><button class="btn pri big" data-act="wres">${w.found.length === 4 ? 'Weiter zu den Verbindungen' : 'Wand auflösen'}</button>`;
    } else {
      c = `<p><b>${tn}</b> nennt jetzt die Verbindungen.</p><div class="judge">${wallRows(w).map(r => { const gp = wall.g[r.g]; return `<div class="jrow"><i class="dot" style="background:${GC[r.g]}"></i><span class="grow">${C.showAnswers || w.rev[r.g] ? esc(gp.a) : esc(gp.c[0]) + ' …'}</span><button class="btn sm" data-act="wrev" data-a="${r.g}">${w.rev[r.g] ? 'Verbergen' : 'Zeigen'}</button><button class="ok${w.ok[r.g] === true ? ' on' : ''}" data-act="wok" data-a="${r.g}:1" aria-label="Richtig">✓</button><button class="no${w.ok[r.g] === false ? ' on' : ''}" data-act="wok" data-a="${r.g}:0" aria-label="Falsch">✕</button></div>`; }).join('')}</div><p>Ergebnis: <b>${wallPts(w).sum} Punkte</b></p><button class="btn pri big" data-act="finishWall">Punkte vergeben</button>`;
    }
  } else if (ph === 'vow') {
    const v = g.v, cur = v.list[v.pos], item = cur ? g.pool.vow[cur[0]].items[cur[1]] : null;
    if (!v.go) c = `<p>${v.list.length} Rätsel in ${g.pool.vow.length} Kategorien.${v.t ? ` Zeit für die ganze Runde: ${fmt(v.t.total)} Min.` : ''}</p><button class="btn pri big" data-act="vgo">Los geht's</button>`;
    else if (item == null || v.over) c = `<p>${item == null ? 'Alle Rätsel gespielt.' : 'Die Zeit ist um.'}</p><button class="btn pri big" data-act="endRound">Runde beenden</button>`;
    else if (v.turn != null) c = `${peek(item)}<p><b>${esc(g.teams[v.turn].name)}</b> hat gebuzzert. Stimmt die Antwort?</p><div class="row"><button class="btn pri big" data-act="vjudge" data-a="1">Richtig +1</button><button class="btn big" data-act="vjudge" data-a="0">Falsch −1</button></div>`;
    else if (!v.rev) c = `${peek(item)}<p class="muted">Warte auf einen Buzzer …${v.out.length ? ` Gesperrt: ${v.out.map(i => esc(g.teams[i].name)).join(', ')}.` : ''}</p><button class="btn" data-act="vrev">Niemand weiß es – Lösung zeigen</button>`;
    else c = `<p>Lösung: <b>${esc(item)}</b></p><button class="btn pri big" data-act="vnext">Nächstes Rätsel</button>`;
  } else if (ph === 'end') {
    c = `<p>Das Spiel ist vorbei.</p><button class="btn pri big" data-act="home">Neues Spiel</button>`;
  }
  const sc = `<section class="cbox"><h3>Punktestand</h3>${g.teams.map((t, i) => `<div class="jrow">${tdot(t)}<div class="jn"><b>${esc(t.name)}</b><small data-ph="${i}">${phoneTxt(i)}</small></div><button class="ib" data-act="adj" data-a="${i}:-1" aria-label="${esc(t.name)} minus eins">−</button><strong class="pt">${t.score}</strong><button class="ib" data-act="adj" data-a="${i}:1" aria-label="${esc(t.name)} plus eins">+</button></div>`).join('')}</section>`;
  return `<div class="ctl-h"><div><small>${ph === 'end' ? 'Spielende' : `Runde ${g.ri + 1} von ${g.rounds.length}`}</small><b>${ph === 'end' ? 'Endstand' : R[k].title}</b></div><button class="btn sm" data-act="tv">TV-Fenster</button></div><section class="cbox main">${c}</section>${sc}<div data-join="game">${joinH('game')}</div>`;
}
