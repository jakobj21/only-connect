/* =========================================================================
   DER ROTE FADEN – Server für die Handy-Buzzer (starten mit start.bat)

   Es laufen zwei getrennte Server, beide nur auf diesem PC:
     Spiel   http://127.0.0.1:8080   index.html mit allen Lösungen, nie öffentlich
     Handys  zufälliger Port         nur handy.html, wird per Cloudflare-Tunnel
                                     unter einer https-Adresse ins Internet gestellt (tunnel.js)
   Die Handys müssen deshalb nicht im selben WLAN sein. Die Adresse ist bei jedem
   Start neu und gilt, solange dieses Programm läuft.
   ========================================================================= */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), {exec} = require('child_process');
const accept = require('./websocket'), {tunnel, openTunnel} = require('./tunnel');

const PORT = +process.env.PORT || 8080;          // Port des Spiels; ist er belegt, wird der nächste freie genommen
const MAX_PHONES = 60;      // so viele Handys dürfen gleichzeitig verbunden sein
const APP = 'der-rote-faden';
const OPEN = !process.argv.includes('--no-open');

/* ===== Vermittlung zwischen Spiel und Handys ============================== */
let host = null, state = null;
const phones = new Set();
const counts = () => [0, 1, 2, 3].map(t => new Set([...phones].filter(p => p.team === t).map(p => p.id)).size);
const toPhones = () => { const o = {state, phones: counts()}; for (const p of phones) p.c.send(o); };
const toHost = o => { if (host) host.send(o); };
let lastCounts = '';
function countsChanged() {
  const j = JSON.stringify(counts());
  if (j === lastCounts) return;
  lastCounts = j;
  toHost({phones: counts()});
  toPhones();
}
const teamOf = t => Number.isInteger(t) && t >= 0 && t < 4 ? t : null;

const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css'};
const page = (res, file) => fs.readFile(path.join(__dirname, '..', file), (err, buf) => {
  if (err) { res.writeHead(500, {'Content-Type': 'text/plain; charset=utf-8'}); res.end(file + ' fehlt.'); return; }
  res.writeHead(200, {'Content-Type': TYPES[path.extname(file)] + '; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex'});
  res.end(buf);
});
const none = res => { res.writeHead(404, {'Content-Type': 'text/plain; charset=utf-8'}); res.end('Nicht gefunden.'); };
const urlOf = req => req.url.split('?')[0];

/* Spiel: nur für den Browser auf diesem PC */
const ownHost = h => /^(localhost|127\.0\.0\.1):\d+$/.test(h || '');
const game = http.createServer((req, res) => {
  const u = urlOf(req);
  if (!ownHost(req.headers.host) || req.method !== 'GET') return none(res);
  if (u === '/' || u === '/index.html') return page(res, 'index.html');
  if (/^\/((einstellungen|fragen)\.js|spiel\/[a-z]+\.(js|css))$/.test(u)) return page(res, u.slice(1));
  if (u === '/ping') { res.writeHead(200, {'Content-Type': 'application/json'}); res.end(JSON.stringify({app: APP, phonePort: pub.address() && pub.address().port})); return; }
  none(res);
});
game.on('upgrade', (req, socket, head) => {
  const o = req.headers.origin || '';
  if (urlOf(req) !== '/ws' || !ownHost(req.headers.host) || o !== 'http://' + req.headers.host) return socket.destroy();
  const c = accept(req, socket, head, 65535, m => {
    if (host === c && m.state && typeof m.state === 'object') { state = m.state; toPhones(); }
  }, () => { if (host === c) { host = null; state = null; toPhones(); } });
  if (!c) return;
  if (host) host.send({bye: 1});   // das zuletzt benutzte Spielfenster steuert die Handys
  host = c;
  c.send({info: tunnel});
  c.send({phones: counts()});
});

/* Handys: über den Tunnel aus dem Internet erreichbar */
const pub = http.createServer((req, res) => {
  if (req.method === 'GET' && urlOf(req) === '/') return page(res, 'handy/handy.html');
  none(res);
});
pub.on('upgrade', (req, socket, head) => {
  if (urlOf(req) !== '/ws' || phones.size >= MAX_PHONES) return socket.destroy();
  const p = {id: crypto.randomUUID(), team: null, last: 0, c: null};
  p.c = accept(req, socket, head, 1024, m => {
    if (m.hello && typeof m.hello === 'object') { p.id = String(m.hello.id || p.id).slice(0, 40); p.team = teamOf(m.hello.team); countsChanged(); }
    if ('team' in m) { p.team = teamOf(m.team); countsChanged(); }
    if (m.buzz && p.team != null && Date.now() - p.last > 80) { p.last = Date.now(); toHost({buzz: {team: p.team}}); }
  }, () => { phones.delete(p); countsChanged(); });
  if (!p.c) return;
  phones.add(p);
  p.c.send({state, phones: counts()});
});
setInterval(() => {
  const now = Date.now();
  for (const c of [host, ...[...phones].map(p => p.c)]) if (c) { if (now - c.seen > 15000) c.kill(); else c.send({ping: 1}); }
}, 4000);

/* ===== Start ============================================================== */
const openBrowser = port => { if (OPEN) exec(`start "" "http://127.0.0.1:${port}"`); };
let port = PORT;
game.on('error', async e => {
  if (e.code !== 'EADDRINUSE') throw e;
  const other = await fetch(`http://127.0.0.1:${port}/ping`, {signal: AbortSignal.timeout(1500)}).then(r => r.json()).catch(() => null);
  if (other && other.app === APP) { console.log('Das Spiel läuft schon in einem anderen Fenster.'); openBrowser(port); setTimeout(() => process.exit(), 1000); return; }
  if (++port > PORT + 20) throw e;
  game.listen(port, '127.0.0.1');
});
game.on('listening', () => {
  console.log(`\nDer rote Faden läuft. Dieses Fenster offen lassen, solange gespielt wird.\n\n  Spiel:   http://127.0.0.1:${port}`);
  openBrowser(port);
  pub.listen(0, '127.0.0.1', () => openTunnel(pub.address().port, () => toHost({info: tunnel})));
});
game.listen(port, '127.0.0.1');
