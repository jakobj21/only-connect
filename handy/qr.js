/* ===== QR-Code (Byte-Modus, Fehlerkorrektur L, Version 3–5, Maske 0) ====== */
'use strict';
function qr(text) {
  const src = Buffer.from(text), V = [[3, 55, 15], [4, 80, 20], [5, 108, 26]].find(v => src.length <= v[1] - 2);
  if (!V) return null;
  const [ver, nd, ne] = V, N = 17 + 4 * ver, b8 = x => x.toString(2).padStart(8, '0');
  const bits = '0100' + b8(src.length) + [...src].map(b8).join('') + '0000', cw = [];
  for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8), 2));
  for (let p = 0; cw.length < nd; p ^= 1) cw.push(p ? 0x11 : 0xec);

  const E = [], L = [];
  for (let i = 0, x = 1; i < 255; i++) { E[i] = x; L[x] = i; x <<= 1; if (x & 256) x ^= 285; }
  const mul = (a, b) => a && b ? E[(L[a] + L[b]) % 255] : 0;
  let gen = [1];
  for (let i = 0; i < ne; i++) { const g = [...gen, 0]; gen.forEach((c, j) => { g[j + 1] ^= mul(c, E[i]); }); gen = g; }
  const rem = [...cw, ...Array(ne).fill(0)];
  for (let i = 0; i < nd; i++) { const f = rem[i]; gen.forEach((c, j) => { rem[i + j] ^= mul(c, f); }); }
  const all = [...cw, ...rem.slice(nd)].map(b8).join('');

  const m = Array.from({length: N}, () => Array(N).fill(null));
  const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < N && y < N) m[y][x] = v ? 1 : 0; };
  for (let i = 8; i < N - 8; i++) { set(i, 6, i % 2 === 0); set(6, i, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [N - 4, 3], [3, N - 4]])
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const r = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, r !== 2 && r !== 4); }
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(N - 7 + dx, N - 7 + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  const F = i => 0x77c4 >> i & 1;
  for (let i = 0; i < 6; i++) set(8, i, F(i));
  set(8, 7, F(6)); set(8, 8, F(7)); set(7, 8, F(8));
  for (let i = 9; i < 15; i++) set(14 - i, 8, F(i));
  for (let i = 0; i < 8; i++) set(N - 1 - i, 8, F(i));
  for (let i = 8; i < 15; i++) set(8, N - 15 + i, F(i));
  set(8, N - 8, 1);
  let k = 0;
  for (let right = N - 1; right > 0; right -= 2) {
    if (right === 6) right = 5;
    for (let v = 0; v < N; v++) for (const x of [right, right - 1]) {
      const y = (right + 1) & 2 ? v : N - 1 - v;
      if (m[y][x] === null) m[y][x] = (all[k++] === '1' ? 1 : 0) ^ ((x + y) % 2 === 0 ? 1 : 0);
    }
  }
  let d = '';
  m.forEach((row, y) => { for (let x = 0; x < N; x++) if (row[x]) { const x0 = x; while (row[x + 1]) x++; d += `M${x0} ${y}h${x - x0 + 1}v1H${x0}z`; } });
  return {n: N, d};
}

module.exports = qr;
