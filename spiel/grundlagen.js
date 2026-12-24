/* Hilfsfunktionen, Farben, Rundenregeln, Teams und Spielstand. Wird als Erstes geladen. */
const C = CONFIG, Q = QUESTIONS;
const app = document.getElementById('app');
const toastEl = document.getElementById('toast');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const str = x => typeof x === 'string' ? x : (x == null ? '' : String(x));
const clone = o => JSON.parse(JSON.stringify(o));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const col = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#888888';
const fit = x => str(x).length > 28 ? 'xl' : str(x).length > 14 ? 'l' : '';

const TC = ['#f6b93b', '#5fcde4', '#f585b0', '#b9a3ff'];
const GC = ['#5fcde4', '#f6b93b', '#f585b0', '#b9a3ff'];
const BUZZ_HZ = [392, 523, 659, 784];
const ORDER = ['conn', 'seq', 'wall', 'vow'];
const R = {
  conn: {title: 'Verbindungen', pts: [5, 3, 2, 1], max: 4},
  seq: {title: 'Fortsetzungen', pts: [5, 3, 2], max: 3},
  wall: {title: 'Die Wand'},
  vow: {title: 'Ohne Vokale'},
};
const MARK = '<svg class="mk" viewBox="0 0 40 20" aria-hidden="true"><path d="M2 14c6-11 10-11 14 0s9 11 14 0 6-9 8-7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
const ART = `<svg class="art" viewBox="0 0 540 400" role="img" aria-label="Vier angepinnte Karten, verbunden durch einen roten Faden">${
  [['Kiwi', 20, 30, -6], ['Emu', 300, 10, 5], ['Strauß', 40, 230, 4], ['Pinguin', 310, 250, -4]].map(([w, x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a} 95 60)"><rect class="sh" x="6" y="10" width="190" height="120" rx="8"/><rect class="cd" width="190" height="120" rx="8"/><text x="95" y="76">${w}</text></g>`).join('')
}<path class="th" d="M110 44 Q255 -30 399 24 Q560 150 402 264 Q270 170 138 244 Q20 260 10 380"/>${
  [[110, 44], [399, 24], [138, 244], [402, 264]].map(([x, y]) => `<circle class="pn" cx="${x}" cy="${y}" r="10"/><circle class="pl" cx="${x - 3}" cy="${y - 3}" r="3.5"/>`).join('')
}</svg>`;

/* Ohne Vokale: Vokale weg, Leerzeichen neu verteilt (für denselben Begriff immer gleich) */
const hash = s => { let h = 2166136261; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = seed => { let h = seed || 1; return () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; }; };
function vowelless(s) {
  const L = str(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[AEIOU]/g, '').replace(/[^A-Z0-9]/g, '');
  const r = rng(hash(str(s))), out = [], LEN = [1, 2, 2, 3, 3, 3, 4, 4, 5];
  let i = 0;
  while (i < L.length) { const n = LEN[Math.floor(r() * LEN.length)]; out.push(L.slice(i, i + n)); i += n; }
  return out.join(' ');
}

/* Fragen prüfen: unvollständige werden übersprungen (Hinweis in der Konsole) */
const full = a => Array.isArray(a) && a.length >= 4 && a.slice(0, 4).every(x => str(x).trim());
const OK = {
  conn: q => !!q && full(q.c) && !!str(q.a).trim(),
  seq: q => !!q && full(q.c),
  wall: w => !!w && Array.isArray(w.g) && w.g.length === 4 && w.g.every(g => g && full(g.c)),
  vow: v => !!v && !!str(v.cat).trim() && Array.isArray(v.items) && v.items.some(x => str(x).trim()),
};
const ready = k => (Array.isArray(Q[k]) ? Q[k] : []).filter(OK[k]);
for (const k of ORDER) { const n = Array.isArray(Q[k]) ? Q[k].length : 0, ok = ready(k).length; if (ok < n) console.warn(`QUESTIONS.${k}: ${n - ok} unvollständige Einträge werden übersprungen.`); }
const KEYS = (Array.isArray(C.buzzerKeys) ? C.buzzerKeys : ['1', '2', '3', '4']).map(str);

const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};
/* Teams von der Startseite; wird CONFIG.teams im Code geändert, gilt wieder die Vorgabe von dort */
const std = i => 'Team ' + (i + 1);
const SETUP = (() => {
  const t = (Array.isArray(C.teams) ? C.teams : []).slice(0, 4).map(str), base = JSON.stringify(t), v = LS.get('rf.teams', null);
  if (v && v.base === base && v.n >= 1 && v.n <= 4 && Array.isArray(v.names)) return v;
  return {base, n: t.length || 1, names: [0, 1, 2, 3].map(i => str(t[i]).trim() === std(i) ? '' : str(t[i]))};
})();
const teamName = i => str(SETUP.names[i]).trim() || std(i);
const setupTeams = () => Array.from({length: SETUP.n}, (_, i) => ({n: teamName(i), c: TC[i]}));
const PHASES = ['intro', 'q', 'qnext', 'wallnext', 'wall', 'vow', 'end'];
const isTv = () => location.hash === '#tv';
const S = {view: isTv() ? 'display' : 'home', game: null, disp: null, dispAt: 0, dispJ: ''};
{
  const g = LS.get('rf.game2', null);
  if (g && g.ver === 3 && Array.isArray(g.teams) && g.pool && Array.isArray(g.rounds) && PHASES.includes(g.phase)) S.game = g;
}
