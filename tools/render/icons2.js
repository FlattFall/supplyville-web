// Icone del catalogo (strumenti ICONS e merci GOOD_ICONS) prese dal gioco all'ultima versione, 14/12.
// Stessi nomi di img/icons/ (merci con g_ davanti), in img/v3/icons/ a 3 volte la grandezza (nitide).
const { openGame } = require('./harness');
const fs = require('fs');
const OUT = __dirname + '/../../img/v3/icons/';
fs.mkdirSync(OUT, { recursive: true });
const want = fs.readdirSync(__dirname + '/../../img/icons/').map(f => f.replace('.png', ''));
(async () => {
  const { b, p } = await openGame(800, 600);
  const res = await p.evaluate(async want => {
    const out = {}, miss = [];
    for (const n of want) {
      const g = n.startsWith('g_') ? n.slice(2) : null, src = g ? GOOD_ICONS[g] : ICONS[n];
      if (!src) { miss.push(n); continue; }
      const im = new Image(); im.src = src; await im.decode().catch(() => {});
      const w = (g ? 24 : im.naturalWidth || 64) * 3, h = (g ? 24 : im.naturalHeight || 48) * 3;
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
      c.imageSmoothingEnabled = !!g; c.drawImage(im, 0, 0, w, h);
      out[n] = cv.toDataURL('image/png');
    }
    return { out, miss };
  }, want);
  for (const [n, u] of Object.entries(res.out)) fs.writeFileSync(OUT + n + '.png', Buffer.from(u.split(',')[1], 'base64'));
  console.log('fatte', Object.keys(res.out).length, 'mancano', res.miss.join(','));
  await b.close();
})();
