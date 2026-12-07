// Tutte le immagini per il sito dal gioco vero: sfondi, galleria, schermo del gioco
const { openGame } = require('./harness');
const CITY = require('./city');
const OUT = '/home/claude/render/out/site/';
require('fs').mkdirSync(OUT, { recursive: true });
const ONLY = process.argv[2] ? process.argv[2].split(',') : null;
(async () => {
  const { b, p } = await openGame(1920, 1000);
  const shot = async (name, w, h, cx, cy, zi, lift = 0, ui = false, q = 84) => {
    if (ONLY && !ONLY.includes(name)) return;
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250);
    await p.evaluate(([cx, cy, zi, lift, ui]) => {
      for (const id of ['topbar', 'toolbar']) { const e = document.getElementById(id); if (e) e.style.display = ui ? '' : 'none'; }
      window.__noIcons = !ui; SC.look(cx, cy, lift, zi); drawFrame(); }, [cx, cy, zi, lift, ui]);
    await p.waitForTimeout(150);
    await p.screenshot({ path: OUT + name + '.jpg', type: 'jpeg', quality: q });
    console.log('ok', name);
  };
  // ---- città ----
  await p.evaluate(CITY);
  await p.evaluate(() => { FREEZE(5); BUILD_CITY(); const C = SC.C;
    const sea = []; for (let k = -12; k <= 20; k++) sea.push([C + 12 + k, C + 12 - k]);
    SC.vehicle('ship', sea, 0.35, { shipType: 'cargo' });
    const sea2 = []; for (let k = 20; k >= -12; k--) sea2.push([C + 15 + k, C + 15 - k]);
    SC.vehicle('ship', sea2, 0.6, { shipType: 'tanker' });
    // auto e furgoni sulle strade
    const roads = []; for (let y = C - 24; y <= C + 24; y++) for (let x = C - 24; x <= C + 24; x++) if (game.map[y][x].path === 'road') roads.push([x, y]);
    let n = 0;
    for (let i = 0; i < 400 && n < 70; i++) {
      const [x, y] = roads[Math.floor(rnd(i, 3, 17) * roads.length)];
      const dir = rnd(i, 5, 2) < 0.5 ? [1, 0] : [0, 1], L = [];
      for (let k = -2; k <= 2; k++) { const xx = x + dir[0] * k, yy = y + dir[1] * k; if (!game.map[yy] || game.map[yy][xx].path !== 'road') { L.length = 0; break; } L.push([xx, yy, 0]); }
      if (L.length < 5) continue;
      if (rnd(i, 7, 1) < 0.5) L.reverse();
      const r = rnd(i, 9, 4);
      SC.vehicle(r < 0.65 ? 'car' : r < 0.9 ? 'van' : 'bus', L, 0.4, { color: ['#d94141', '#3f6fd9', '#e8c23a', '#f2f2f2', '#3fa34d', '#8a4fd1'][i % 6], stripe: '#e07b39', cargo: { bread: 5 } });
      n++;
    }
    SC.finish(); });
  const C = 64;
  await shot('hero', 2400, 1250, C + 3, C - 2, 3);
  await shot('hero-mobile', 900, 1400, C - 3, C - 4, 2);
  await shot('gal-city', 1200, 750, C - 4, C - 1, 3);
  await shot('gal-center', 1200, 750, C + 3, C - 5, 3, 30);
  await shot('gal-industry', 1200, 750, C + 14, C - 6, 3, 10);
  await shot('gal-sea', 1200, 750, C + 10, C + 8, 3, 10);
  await shot('play-screen', 1280, 800, C, C - 3, 3, 0, true);
  await shot('bg-town', 1920, 900, C - 10, C - 2, 2);
  // ---- campagna con le fattorie ----
  await p.evaluate(() => { const C = SC.C; SC.reset(T.GRASS, 2, 0.25);
    for (let y = 0; y < game.size; y++) for (let x = 0; x < game.size; x++) { const back = (C - x) + (C - y); const t = game.map[y][x]; if (back > 14) { t.elev = Math.min(7, 2 + Math.floor((back - 14) / 3)); t.type = t.elev >= 7 ? T.SNOW : t.elev >= 6 ? T.ROCK : T.FOREST; } }
    SC.road('dirt', C - 20, C + 3, C + 22, C + 3); SC.road('road', C + 4, C - 8, C + 4, C + 2); SC.road('road', C + 4, C + 4, C + 4, C + 16);
    const crops = ['wheat', 'corn', 'carrot', 'potato', 'tomato', 'cabbage'];
    let i = 0;
    for (const [fx, fy] of [[C - 14, C + 1], [C - 6, C + 1], [C + 8, C + 1], [C + 16, C + 1], [C - 10, C + 4], [C + 12, C + 4], [C - 2, C + 4]]) {
      const f = SC.place('farm', fx, fy, false); if (!f) continue;
      enterFieldMode(f); for (let y = fy - 4; y <= fy + 6; y++) for (let x = fx - 3; x <= fx + 4; x++) if (inMap(x, y) && !game.map[y][x].building && !game.map[y][x].path && game.map[y][x].elev === 2) { game.map[y][x].type = T.GRASS; useTool('field', x, y); }
      exitFieldMode(); f.crop = crops[i++ % crops.length]; f.growth = 0.9; }
    SC.place('livestock', C + 1, C + 1); 
    const L = []; for (let x = C - 20; x <= C + 22; x++) L.push([x, C + 3, 0]); SC.vehicle('van', L, 0.45, { stripe: '#3fa34d', cargo: { wheat: 10 } }); SC.vehicle('van', L.slice().reverse(), 0.3, { stripe: '#e07b39', cargo: { wheat: 10 } });
    SC.finish(); for (const b of game.buildings.values()) { if (b.kind === 'farm') b.growth = 0.9; b.workers = jobsOf(b); } });
  await shot('bg-country', 1920, 900, C + 1, C + 2, 2);
  await shot('gal-farm', 1200, 750, C - 4, C + 3, 3, 10);
  // ---- natura: montagne e boschi del generatore vero ----
  await p.evaluate(() => { newGame(31, 256); closeMenu(); game.started = true; clearVehicles(); });
  const spot = await p.evaluate(() => { let best = null, bv = -1; const N = game.size;
    for (let y = 30; y < N - 30; y += 4) for (let x = 30; x < N - 30; x += 4) { let v = 0, w = 0;
      for (let dy = -10; dy <= 10; dy += 2) for (let dx = -10; dx <= 10; dx += 2) { const t = game.map[y + dy][x + dx]; if (t.type === T.FOREST) v++; if (t.elev >= 5) v += 0.6; if (t.type === T.WATER) w++; }
      if (w > 6 && w < 40 && v > bv) { bv = v; best = [x, y]; } }
    return best; });
  console.log('spot', spot);
  await shot('bg-nature', 1920, 900, spot[0], spot[1], 2, 20);
  await b.close();
})();
