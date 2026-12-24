/* ===== Cloudflare-Tunnel =================================================
   st: wait = Adresse kommt gleich, on = bereit, missing = cloudflared fehlt, fail = keine Verbindung */
'use strict';
const path = require('path'), dns = require('dns'), {spawn, spawnSync} = require('child_process'), qr = require('./qr');

const tunnel = {st: 'wait', url: null, qr: null};
let cf = null, tries = 0, port = 0, changed = () => {};
function setTunnel(st, url) {
  if (tunnel.st === st && tunnel.url === (url || null)) return;
  tunnel.st = st; tunnel.url = url || null; tunnel.qr = url ? qr(url) : null;
  changed();
  if (st === 'on') console.log('  Handys:  ' + url + '\n');
}
function findCloudflared() {
  const dirs = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles].filter(Boolean).map(d => path.join(d, 'cloudflared', 'cloudflared.exe'));
  return [process.env.CLOUDFLARED, path.join(__dirname, '..', 'cloudflared.exe'), 'cloudflared', ...dirs].filter(Boolean)
    .find(f => spawnSync(f, ['--version'], {windowsHide: true, timeout: 10000}).status === 0);
}
// Erst beim öffentlichen DNS nachsehen: fragt man den eigenen Router zu früh, merkt er sich „gibt es nicht“
async function dnsReady(name) {
  const r = new dns.promises.Resolver({timeout: 1500, tries: 1});
  r.setServers(['1.1.1.1', '8.8.8.8']);
  for (const end = Date.now() + 20000; Date.now() < end;) {
    try { if ((await r.resolve4(name)).length) return; } catch (e) {}
    await new Promise(f => setTimeout(f, 700));
  }
}
function startTunnel(bin) {
  let url = null, up = false, log = '';
  // ohne windowsHide, damit cloudflared zum selben Fenster gehört und mit ihm geschlossen wird
  const p = cf = spawn(bin, ['tunnel', '--no-autoupdate', '--url', 'http://127.0.0.1:' + port], {stdio: ['ignore', 'ignore', 'pipe']});
  p.stderr.on('data', async d => {
    if (up) return;
    log = (log + d).slice(-20000);
    const m = log.match(/https:\/\/[a-z0-9]+(?:-[a-z0-9]+)+\.trycloudflare\.com/);
    if (m) url = m[0];
    if (!url || !log.includes('Registered tunnel connection')) return;
    up = true;
    await dnsReady(new URL(url).hostname);
    if (cf === p) { tries = 0; setTunnel('on', url); }
  });
  let over = false;
  const end = () => {
    if (over) return;
    over = true; cf = null;
    console.log('  Kein Tunnel zu Cloudflare – neuer Versuch folgt. Hat der PC Internet?');
    setTunnel('fail');
    setTimeout(() => startTunnel(bin), Math.min(60000, 5000 * 2 ** tries++));
  };
  p.on('error', end);
  p.on('exit', end);
}
process.on('exit', () => { if (cf) cf.kill(); });
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK']) process.on(s, () => process.exit());

// p: Port, der ins Internet soll · onChange: wird bei jeder Änderung von tunnel aufgerufen
function openTunnel(p, onChange) {
  port = p; changed = onChange;
  const bin = findCloudflared();
  if (bin) startTunnel(bin);
  else { setTunnel('missing'); console.log('  Handys:  nicht möglich, cloudflared fehlt (start.bat neu öffnen und J drücken)\n'); }
}
module.exports = {tunnel, openTunnel};
