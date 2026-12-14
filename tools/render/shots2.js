// Sito 1.1: copertina e fondi con la città fitta (city2.js), gioco all'ultima versione
// Uso: NODE_PATH=/opt/npm-tools/node_modules node tools/render/shots2.js [nomi]
const { openGame } = require('./harness');
const DENSE = require('./city2');
const { execFileSync } = require('child_process');
const fs = require('fs');
const OUT = '/home/claude/render/out/site2/';
fs.mkdirSync(OUT, { recursive: true });
const ONLY = process.argv[2] ? process.argv[2].split(',') : null;
const want = n => !ONLY || ONLY.includes(n);
(async () => {
  const { b, p } = await openGame(1920, 1000);
  await p.evaluate(DENSE);
  const look = async (w, h, cx, cy, zi, lift) => {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(200);
    await p.evaluate(([cx, cy, zi, lift]) => { animT = 3.3; SC.look(cx, cy, lift, zi); drawFrame(); }, [cx, cy, zi, lift]);
    await p.waitForTimeout(120);
  };
  const shot = async (name, w, h, cx, cy, zi, lift = 0, ui = false) => {
    if (!want(name)) return;
    await p.evaluate(ui => { for (const id of ['topbar', 'toolbar']) { const e = document.getElementById(id); if (e) e.style.display = ui ? '' : 'none'; } window.__noIcons = !ui; if (ui) { game.money = 128450; const h = document.getElementById('happy-hud'); if (h) h.style.display = 'none'; } }, ui);
    await look(w, h, cx, cy, zi, lift);
    await p.screenshot({ path: OUT + name + '.png' }); console.log('ok', name);
  };
  // fondo con il cielo trasparente: due foto con l'acqua magenta e verde, poi scontorno
  const cutShot = async (name, w, h, cx, cy, zi, cut, tall = false) => {
    if (!want(name)) return;
    await p.evaluate(() => { for (const id of ['topbar', 'toolbar']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } window.__noIcons = true; });
    const f = [];
    for (const key of ['#ff00ff', '#00ff00']) {
      await p.evaluate(([key, cut, tall]) => { MATTE(key); FREEZE(3.3); BUILD_DENSE({ cut, tall }); DENSE_TRAFFIC(tall ? 260 : 60); SC.finish();
        for (const el of document.querySelectorAll('body > div, body > section, body > aside')) { if (el.id !== 'game' && !el.querySelector('canvas') && getComputedStyle(el).position !== 'static') el.style.display = 'none'; } }, [key, cut, tall]);
      await look(w, h, cx, cy, zi, 0);
      const fn = OUT + name + (f.length ? '_b' : '_a') + '.png'; await p.screenshot({ path: fn }); f.push(fn);
    }
    execFileSync('python3', ['/home/claude/render/matte.py', f[0], f[1], OUT + name + '.png']);
    f.forEach(x => fs.unlinkSync(x));
    await p.evaluate(() => MATTE(null));
    console.log('ok', name);
  };
  const C = 64;
  if (want('overview') || want('hero') || want('hero-mobile') || want('gal-dense') || want('play-screen') || (ONLY && ONLY.some(n => n.startsWith('gal-')))) {
    await p.evaluate(() => { FREEZE(3.3); BUILD_DENSE(); DENSE_TRAFFIC(110); SC.finish(); });
    await shot('overview', 1920, 1000, C, C, 1);
    await shot('hero', 3000, 1400, C + 3, C + 3, 3);
    await shot('hero-mobile', 900, 1400, C - 2, C - 3, 2);
    await shot('gal-dense', 1200, 750, C - 3, C + 1, 3);
    await shot('play-screen', 1280, 800, C - 1, C + 1, 3, 0, true);
    await shot('gal-farm', 1200, 750, C - 12, C + 9, 3, 10);
    await shot('gal-industry', 1200, 750, C + 13, C - 11, 3, 10);
    await shot('gal-sea', 1200, 750, C + 12, C + 5, 3, 10);
    await shot('gal-center', 1200, 750, C + 1, C - 3, 3, 30);
  }
  // fondi delle sezioni: città fitta con il bordo dietro tagliato (si vede il cielo del sito)
  await cutShot('bg-city', 2200, 900, C - 3, C - 3, 2, 18);
  await cutShot('bg-city-near', 2000, 800, C - 4, C - 4, 3, 16);
  await cutShot('bg-tall', 1920, 3600, C + 18, C + 18, 3, 16, true);
  await cutShot('bg-city-near2', 2000, 800, C - 1, C - 7, 3, 16);
  if (want('gal-nature')) {
    await p.evaluate(() => { for (const id of ['topbar', 'toolbar']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } window.__noIcons = true; newGame(31, 256); closeMenu(); game.started = true; clearVehicles(); });
    const spot = await p.evaluate(() => { let best = null, bv = -1; const N = game.size;
      for (let y = 30; y < N - 30; y += 4) for (let x = 30; x < N - 30; x += 4) { let v = 0, w = 0;
        for (let dy = -10; dy <= 10; dy += 2) for (let dx = -10; dx <= 10; dx += 2) { const t = game.map[y + dy][x + dx]; if (t.type === T.FOREST) v++; if (t.elev >= 5) v += 0.6; if (t.type === T.WATER) w++; }
        if (w > 6 && w < 40 && v > bv) { bv = v; best = [x, y]; } }
      return best; });
    await shot('gal-nature', 1200, 750, spot[0], spot[1], 3, 20);
  }
  await b.close();
})();
