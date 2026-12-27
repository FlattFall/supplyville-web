// Prodotti in grande per la sezione Productos (27/12/2026): le icone delle merci del gioco sono disegnate a vettori
// (drawGoodIcon, 24x24), qui si disegnano a 40 volte la grandezza → /tmp/goods/<merce>.png, poi goods_post.py ci mette
// contorno, luci e volume. Uso: NODE_PATH=/opt/npm-tools/node_modules node tools/render/goods.js && python3 tools/render/goods_post.py
const { openGame } = require('./harness'); const fs = require('fs');
fs.mkdirSync('/tmp/goods', { recursive: true });
(async () => {
  const { b, p } = await openGame(600, 400, 1);
  const r = await p.evaluate(() => { const o = {};
    // queste a 24 pixel vanno bene ma in grande non si capivano: ridisegnate per il sito, stessi colori del gioco
    const NEW = (c, g) => {
      const ell = (x, y, rx, ry, col, r) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, r || 0, 0, Math.PI * 2); c.fill(); }, circle = (x, y, r, col) => ell(x, y, r, r, col);
      const shape = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.fill(); }, rect = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
      const line = (pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.stroke(); };
      const arc = (x, y, r, a, b, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };
      switch (g) {
        case 'wheat': for (const [x, t, k] of [[6.5, -0.28, 0.82], [17.5, 0.28, 0.82], [12, 0, 1]]) { c.save(); c.translate(x, 22); c.rotate(t); c.scale(k, k);
            rect(-0.7, -13, 1.4, 13, '#b98a2e'); for (const y of [-9, -12.4, -15.8]) { ell(-2.1, y, 1.7, 2.7, '#e6bd4b', -0.5); ell(2.1, y, 1.7, 2.7, '#e6bd4b', 0.5); } ell(0, -19, 1.7, 2.8, '#e6bd4b'); c.restore(); } return true;
        case 'ham': line([[15, 9], [20, 4.2]], '#f4ecda', 2.6); circle(19.6, 2.9, 1.7, '#f4ecda'); circle(21.6, 4.8, 1.7, '#f4ecda');
          ell(10.5, 13, 8.6, 6.8, '#b04a35', -0.62); ell(9, 14.4, 6.2, 5.2, '#fbe6d6', -0.62); ell(9, 14.4, 5, 4, '#ee8b93', -0.62); circle(8.2, 15, 1.3, '#fbe6d6'); return true;
        case 'shoes': c.fillStyle = '#8a5230'; c.beginPath(); c.moveTo(3, 6.5); c.quadraticCurveTo(6, 8.6, 9.6, 6); c.quadraticCurveTo(12, 12, 17.5, 12.8); c.quadraticCurveTo(22, 13.6, 22, 18); c.lineTo(3, 18); c.closePath(); c.fill();
          c.fillStyle = '#6b3d22'; c.beginPath(); c.moveTo(3, 11); c.lineTo(7, 11.5); c.lineTo(8, 18); c.lineTo(3, 18); c.closePath(); c.fill();
          rect(2.6, 17.4, 19.8, 3, '#f4ecda'); for (const [x, y] of [[10, 9.4], [11.6, 11.2], [13.8, 12.6]]) line([[x - 1.1, y + 1.5], [x + 1.1, y - 0.3]], '#ffffff', 1); return true;
        case 'cabbage': for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + 0.3; circle(12 + Math.cos(a) * 5.4, 13 + Math.sin(a) * 5, 4.4, i % 2 ? '#5fae3e' : '#6fbf4a'); }
          circle(12, 13, 6.6, '#a5e07f'); shape([[11.2, 19], [12.8, 19], [12.4, 7.4], [11.6, 7.4]], '#e6f8d6'); for (const [x, y, u, v] of [[12, 15.5, 8, 12], [12, 15.5, 16, 12], [12, 12, 9.2, 9], [12, 12, 14.8, 9]]) line([[x, y], [u, v]], '#e6f8d6', 0.8); return true;
        case 'wool': for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; circle(12 + Math.cos(a) * 6.2, 13 + Math.sin(a) * 5, 3.7, '#f4f0e4'); } ell(12, 13, 7, 6, '#f4f0e4');
          for (const [x, y] of [[8, 11], [13, 9.6], [16.6, 13], [11.6, 14.6], [7.4, 15.6], [15.4, 17]]) arc(x, y, 1.7, 0.4, 4.6, '#c3baa4', 0.9); return true;
        case 'butter': ell(12, 17.6, 11, 4, '#cfdbe8'); ell(12, 16.9, 9.6, 3, '#eef3f8'); shape([[4, 9.5], [14.5, 6], [20.5, 9], [10, 12.8]], '#fff3b8'); shape([[4, 9.5], [10, 12.8], [10, 18], [4, 14.6]], '#ffdf6b'); shape([[10, 12.8], [20.5, 9], [20.5, 14.2], [10, 18]], '#f2c84a'); return true;
        case 'fabric': for (const [y, a, d] of [[18.4, '#7fb2e5', '#5b8fc6'], [12.4, '#f0a8b8', '#d07e92'], [6.4, '#f1e9d6', '#cfc3a6']]) { rect(3.4, y - 2.8, 15.6, 5.6, a); ell(3.6, y, 1.5, 2.8, a); ell(19, y, 2, 2.8, d); ell(19, y, 0.8, 1.2, '#8a5a32'); rect(6, y - 2.8, 1.1, 5.6, d); } return true;
        case 'chairs': rect(5.5, 1.5, 2, 20, '#7a5030'); rect(14.5, 1.5, 2, 12, '#7a5030'); rect(7.5, 2.4, 7, 2.4, '#b07a48'); rect(7.5, 6.4, 7, 2.4, '#b07a48'); rect(15, 14, 1.8, 6.4, '#5a3a22'); shape([[5, 11.6], [16.5, 11.6], [20, 15], [8.5, 15]], '#d9a566'); rect(8.5, 15, 11.5, 1.7, '#8a5a32'); rect(8.5, 16.7, 2, 6, '#7a5030'); rect(18, 16.7, 2, 6, '#7a5030'); return true;
      } return false; }; for (const g of Object.keys(GOODS)) { const cv = document.createElement('canvas'); cv.width = cv.height = 28 * 40; const c = cv.getContext('2d'); c.setTransform(40, 0, 0, 40, 80, 80); if (!NEW(c, g)) drawGoodIcon(c, g); o[g] = cv.toDataURL('image/png'); } return o; });
  for (const [g, u] of Object.entries(r)) fs.writeFileSync('/tmp/goods/' + g + '.png', Buffer.from(u.split(',')[1], 'base64'));
  console.log('merci', Object.keys(r).length); await b.close();
})();
