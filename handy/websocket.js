/* ===== WebSocket (nur was hier gebraucht wird: Textnachrichten) ========== */
'use strict';
const crypto = require('crypto');

function accept(req, socket, head, maxLen, onMsg, onClose) {
  const key = req.headers['sec-websocket-key'];
  if (!key || String(req.headers.upgrade).toLowerCase() !== 'websocket') { socket.destroy(); return null; }
  const sig = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${sig}\r\n\r\n`);
  socket.setTimeout(0);
  socket.setNoDelay(true);
  const frame = (op, data) => {
    if (socket.destroyed) return;
    const n = data.length, h = n < 126 ? Buffer.from([0x80 | op, n]) : n < 65536 ? Buffer.from([0x80 | op, 126, n >> 8, n & 255]) : null;
    if (h) socket.write(Buffer.concat([h, data]));
  };
  const c = {
    seen: Date.now(),
    send(o) { frame(1, Buffer.from(JSON.stringify(o))); },
    close() { frame(8, Buffer.alloc(0)); socket.end(); setTimeout(() => socket.destroy(), 1000).unref(); },
    kill() { socket.destroy(); },
  };
  let buf = Buffer.alloc(0), parts = [], size = 0;
  const data = d => {
    buf = Buffer.concat([buf, d]);
    while (buf.length >= 2) {
      const fin = buf[0] & 0x80, op = buf[0] & 15;
      let n = buf[1] & 127, at = 2;
      if (!(buf[1] & 0x80) || n === 127) return socket.destroy();
      if (n === 126) { if (buf.length < 4) return; n = buf.readUInt16BE(2); at = 4; }
      if (size + n > maxLen) return socket.destroy();
      if (buf.length < at + 4 + n) return;
      const mask = buf.subarray(at, at + 4), body = Buffer.from(buf.subarray(at + 4, at + 4 + n));
      for (let i = 0; i < n; i++) body[i] ^= mask[i & 3];
      buf = buf.subarray(at + 4 + n);
      c.seen = Date.now();
      if (op === 8) { frame(8, Buffer.alloc(0)); return socket.end(); }
      if (op === 9) { frame(10, body); continue; }
      if (op === 10) continue;
      parts.push(body); size += n;
      if (!fin) continue;
      const txt = Buffer.concat(parts).toString();
      parts = []; size = 0;
      let m = null;
      try { m = JSON.parse(txt); } catch (e) {}
      if (m && typeof m === 'object') onMsg(m);
    }
  };
  socket.on('data', data);
  socket.on('error', () => {});
  socket.on('close', onClose);
  if (head && head.length) data(head);
  return c;
}

module.exports = accept;
