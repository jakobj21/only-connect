/* TV-Fenster: Bühne dorthin, Buzzer von dort zurück */
let bc = null, lastSent = '', TVW = null;
const seenBuzz = new Set();
function onMsg(m) {
  if (!m || typeof m !== 'object') return;
  if (m.stage) recv(m.stage);
  if (m.buzz && typeof m.buzz === 'object' && S.view !== 'display') {
    const id = str(m.buzz.id);
    if (!id || seenBuzz.has(id)) return;
    seenBuzz.add(id);
    buzz(+m.buzz.ti);
  }
}
// Erst aufrufen, wenn alle Dateien geladen sind (Ende von bedienung.js)
function tvOpen() {
  try { bc = new BroadcastChannel('der-rote-faden'); bc.onmessage = e => onMsg(e.data); } catch (e) {}
  addEventListener('storage', e => {
    if (!e.newValue) return;
    try { const v = JSON.parse(e.newValue); if (e.key === 'rf.stage') onMsg({stage: v.d}); else if (e.key === 'rf.buzz') onMsg({buzz: v}); } catch (x) {}
  });
  addEventListener('message', e => { const v = e.data; if (v && typeof v === 'object') { if (v.rf) onMsg({stage: v.rf}); if (v.rfbuzz) onMsg({buzz: v.rfbuzz}); } });
}
function relayBuzz(ti) {
  const b = {ti, id: uid()};
  try { if (bc) bc.postMessage({buzz: b}); } catch (e) {}
  try { if (window.opener && !window.opener.closed) window.opener.postMessage({rfbuzz: b}, '*'); } catch (e) {}
  LS.set('rf.buzz', b);
}
function send(force) {
  if (S.view === 'display') return;
  netPush();
  const d = S.view === 'game' && S.game ? ds(true) : {ph: 'logo', teams: setupTeams().map((t, i) => ({...t, p: NET.phones[i] || 0})), join: joinInfo()};
  const j = JSON.stringify(d);
  if (!force && j === lastSent) return;
  lastSent = j;
  try { if (bc) bc.postMessage({stage: d}); } catch (e) {}
  try { if (TVW && !TVW.closed) TVW.postMessage({rf: d}, '*'); } catch (e) {}
  LS.set('rf.stage', {d, at: Date.now()});
}
function recv(d) {
  if (S.view !== 'display' || !d || typeof d !== 'object' || typeof d.ph !== 'string') return;
  S.dispAt = Date.now();
  const j = JSON.stringify(d);
  if (j === S.dispJ) return;
  S.dispJ = j; S.disp = d;
  render();
}
