// Galleria nitida (1.2, l'utente: "la foto sul telefono non è in alta qualità"): stesse scene di shots2.js ma a 2x
// → img/v4/gal-*.jpg 2400x1500 e miniature img/v4/th-*.jpg. Uso: NODE_PATH=/opt/npm-tools/node_modules node tools/render/gal2x.js
const { openGame } = require('./harness');
const DENSE = require('./city2');
const fs = require('fs');
const ROOT = __dirname + '/../../', TMP = '/tmp/gal2x/';
fs.mkdirSync(TMP, { recursive: true });
(async () => {
  const { b, p } = await openGame(1200, 750, 2);
  await p.evaluate(DENSE);
  await p.evaluate(() => { for (const id of ['topbar', 'toolbar']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } window.__noIcons = true;
    for (const el of document.querySelectorAll('body > *')) if (el.tagName !== 'CANVAS' && !el.querySelector('canvas') && el.tagName !== 'SCRIPT') el.style.display = 'none'; });
  await p.evaluate(() => { FREEZE(3.3); BUILD_DENSE(); DENSE_TRAFFIC(110); SC.finish(); });
  const C = 64;
  const SH = [['gal-dense', C - 3, C + 1, 0], ['gal-farm', C - 12, C + 9, 10], ['gal-industry', C + 13, C - 11, 10], ['gal-sea', C + 12, C + 5, 10], ['gal-center', C + 1, C - 3, 30]];
  for (const [n, cx, cy, lift] of SH) {
    await p.evaluate(([cx, cy, lift]) => { animT = 3.3; SC.look(cx, cy, lift, 3); drawFrame(); }, [cx, cy, lift]);
    await p.waitForTimeout(250);
    await p.screenshot({ path: TMP + n + '.png' }); console.log('ok', n);
  }
  await b.close();
})();
