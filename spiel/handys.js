/* Handy-Buzzer: läuft nur, wenn das Spiel über handy/server.js geöffnet wurde (start.bat).
   st: off = ohne Server, on = verbunden, lost = Server weg, other = ein anderes Spielfenster steuert die Handys */
const NET = {ws: null, st: 'off', info: null, phones: [], had: [], last: ''};
const LOCAL = location.protocol === 'http:' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
// Erst aufrufen, wenn alle Dateien geladen sind (Ende von bedienung.js)
function netOpen() {
  if (!LOCAL || NET.ws || S.view === 'display') return;
  const w = NET.ws = new WebSocket('ws://' + location.host + '/ws');
  w.onmessage = e => {
    let m; try { m = JSON.parse(e.data); } catch (x) { return; }
    if (m.ping) w.send('{"pong":1}');
    if (m.bye) { NET.ws = null; NET.st = 'other'; NET.phones = []; w.close(); netShow(); }
    if (m.info) { if (NET.st !== 'on') NET.last = ''; NET.st = 'on'; NET.info = m.info; netShow(); }
    if (m.phones) { NET.phones = m.phones; NET.phones.forEach((n, i) => { if (n) NET.had[i] = true; }); netShow(); }
    if (m.buzz) buzz(m.buzz.team);
  };
  w.onclose = () => {
    if (NET.ws !== w) return;
    NET.ws = null; NET.phones = [];
    if (NET.st === 'on' || NET.st === 'lost') { NET.st = 'lost'; setTimeout(netOpen, 2000); }
    netShow();
  };
}
const joinInfo = () => NET.st === 'on' && NET.info && NET.info.st === 'on' && NET.info.qr ? {url: NET.info.url, qr: NET.info.qr} : null;
const phoneTxt = i => { const n = NET.phones[i]; return NET.st !== 'on' ? '' : n > 1 ? n + ' Handys' : n ? 'Handy ✓' : NET.had[i] ? 'Handy weg' : ''; };
// Nur die betroffenen Stellen ändern, damit beim Tippen der Namen nichts den Cursor verliert
function netShow() {
  for (const el of document.querySelectorAll('[data-ph]')) el.textContent = phoneTxt(+el.dataset.ph);
  for (const el of document.querySelectorAll('[data-join]')) el.innerHTML = joinH(el.dataset.join);
  send();
}
function netPush() {
  if (NET.st !== 'on' || !NET.ws || NET.ws.readyState !== 1) return;
  const j = JSON.stringify({state: phoneState()});
  if (j !== NET.last) { NET.last = j; NET.ws.send(j); }
}
/* Was die Handys zeigen: je Team ein Zustand und ein Satz, nie Hinweise oder Lösungen */
function phoneState() {
  const g = S.view === 'game' ? S.game : null;
  if (!g) { const teams = setupTeams(); return {teams, st: teams.map(() => ({k: 'test', t: 'Verbunden'}))}; }
  const b = buzzInfo(), o = b ? b.o : {}, out = o.out || [], onWall = g.phase === 'wall' || g.phase === 'wallnext';
  const st = g.teams.map((_, i) => {
    if (i === o.turn) return {k: 'turn', t: 'Ihr seid dran!'};
    if (i === o.got) return {k: 'ok', t: 'Richtig!'};
    if (out.includes(i)) return {k: 'out', t: 'Falsch – ihr seid raus'};
    if (o.turn != null) return {k: 'lock', t: g.teams[o.turn].name + ' antwortet'};
    if (b && b.live) return {k: 'open', t: 'Buzzer frei'};
    if (onWall) return {k: 'wait', t: i === g.wallTeam ? 'Ihr seid an der Wand' : g.teams[g.wallTeam].name + ' ist an der Wand'};
    return {k: 'wait', t: g.phase === 'end' ? 'Das Spiel ist vorbei' : 'Gleich geht’s weiter'};
  });
  return {teams: g.teams.map(t => ({n: t.name, c: t.color, s: t.score})), st};
}
