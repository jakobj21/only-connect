/* Töne */
let ac = null;
addEventListener('pointerdown', () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } });
addEventListener('keydown', () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } }, true);
function tone(f, t0, dur, type) {
  const o = ac.createOscillator(), gn = ac.createGain(), t = ac.currentTime + t0;
  o.type = type || 'triangle'; o.frequency.value = f;
  gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(0.25, t + 0.02); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(gn); gn.connect(ac.destination); o.start(t); o.stop(t + dur + 0.05);
}
function sfx(k, ti) {
  if (!C.sound || !ac || S.view === 'display') return;
  try {
    if (ac.state === 'suspended') ac.resume();
    if (k === 'buzz') tone(BUZZ_HZ[ti] || 440, 0, 0.3, 'square');
    else if (k === 'ok') { tone(660, 0, 0.15); tone(990, 0.12, 0.25); }
    else if (k === 'no') tone(150, 0, 0.35, 'sawtooth');
    else if (k === 'time') { tone(880, 0, 0.18); tone(880, 0.25, 0.18); tone(660, 0.5, 0.45); }
  } catch (e) {}
}
