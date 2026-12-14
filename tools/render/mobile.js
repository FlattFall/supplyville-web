// Immagini nitide per il telefono (14/12: l'utente le vedeva sgranate). Stessa città fitta del sito (city2.js),
// fatte apposta per uno schermo verticale e ad alta densità di pixel:
//  - img/v4/hero-mobile.jpg: copertina (540x1170 a 2,2x = 1188x2574)
//  - img/v4/city-mobile.webp: fondo della città alto, cielo trasparente in cima (480x2120 a 2,4x, tagliato a 1152x3979)
// Uso: NODE_PATH=/opt/npm-tools/node_modules node tools/render/mobile.js [hero|city]
const { openGame } = require('./harness');
const DENSE = require('./city2');
const { execFileSync } = require('child_process');
const fs = require('fs');
const ROOT = __dirname + '/../../', TMP = '/tmp/mob/';
fs.mkdirSync(TMP, { recursive: true }); fs.mkdirSync(ROOT + 'img/v4', { recursive: true });
const ONLY = process.argv[2];
const hide = () => { for (const id of ['topbar', 'toolbar']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } window.__noIcons = true;
  for (const el of document.querySelectorAll('body > *')) if (el.tagName !== 'CANVAS' && !el.querySelector('canvas') && el.tagName !== 'SCRIPT') el.style.display = 'none'; };
(async () => {
  if (!ONLY || ONLY === 'hero') {
    const { b, p } = await openGame(540, 1170, 2.2);
    await p.evaluate(DENSE); await p.evaluate(hide);
    await p.evaluate(() => { FREEZE(3.3); BUILD_DENSE(); DENSE_TRAFFIC(110); SC.finish(); animT = 3.3; SC.look(SC.C - 1, SC.C - 2, 0, 2); drawFrame(); });
    await p.waitForTimeout(300);
    await p.screenshot({ path: ROOT + 'img/v4/hero-mobile.jpg', type: 'jpeg', quality: 80 });
    await b.close(); console.log('ok hero');
  }
  if (!ONLY || ONLY === 'city') {
    const { b, p } = await openGame(480, 2120, 2.4);
    await p.evaluate(DENSE); await p.evaluate(hide);
    const f = [];
    for (const key of ['#ff00ff', '#00ff00']) {
      await p.evaluate(key => { MATTE(key); FREEZE(3.3); BUILD_DENSE({ cut: 16, tall: true }); DENSE_TRAFFIC(220); SC.finish(); animT = 3.3; SC.look(SC.C + 15, SC.C + 15, 0, 2); drawFrame(); }, key);
      await p.waitForTimeout(300);
      const fn = TMP + 'city' + f.length + '.png'; await p.screenshot({ path: fn }); f.push(fn);
    }
    execFileSync('python3', ['/home/claude/render/matte.py', f[0], f[1], TMP + 'city.png']);
    await b.close(); console.log('ok city');
  }
})();
