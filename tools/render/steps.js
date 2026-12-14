// Scene dei 4 passi di "¿Qué es Supplyville?" (14/12: le 4 schede non facevano niente; ora ogni passo mostra una scena
// vera del gioco con le etichette sugli edifici e le merci che viaggiano tra loro). Gioco all'ultima versione.
// Uscita: img/v4/step-<chiave>.jpg (1100x700 a 1,6x) + prueba/steps.json (etichette in % dell'immagine, frecce, merci)
// Uso: NODE_PATH=/opt/npm-tools/node_modules node tools/render/steps.js
const { openGame } = require('./harness');
const DENSE = require('./city2');
const fs = require('fs');
const ROOT = __dirname + '/../../', OUT = ROOT + 'img/v4/';
fs.mkdirSync(OUT, { recursive: true });
const W = 1100, H = 700, DPR = 1.6;
(async () => {
  const { b, p } = await openGame(W, H, DPR);
  await p.evaluate(DENSE);
  await p.evaluate(() => {
    window.__noIcons = true; FREEZE(3.3);
    for (const id of ['topbar', 'toolbar']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
    window.TCACHE_OFF = true;
    // punto esatto sopra un edificio: si ridisegna senza l'edificio e si guarda quali pixel cambiano (in cima, al centro)
    window.PINX = bd => {
      const cv = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0], g = cv.getContext('2d');
      animT = 3.3; drawFrame(); const A = g.getImageData(0, 0, cv.width, cv.height).data;
      const tiles = []; for (const row of game.map) for (const t of row) if (t.building === bd) { tiles.push(t); t.building = null; }
      animT = 3.3; drawFrame(); const B = g.getImageData(0, 0, cv.width, cv.height).data;
      for (const t of tiles) t.building = bd; animT = 3.3; drawFrame();
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = 0; y < cv.height; y += 2) for (let x = 0; x < cv.width; x += 2) { const i = (y * cv.width + x) * 4;
        if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
      if (x1 < 0) return null;
      // colonna centrale: il primo pixel cambiato dall'alto vicino al centro (il tetto, non un camino di lato)
      const cx = (x0 + x1) / 2; let top = y0;
      for (let y = y0; y <= y1; y += 2) { let hit = false; for (let x = cx - (x1 - x0) * 0.15; x <= cx + (x1 - x0) * 0.15; x += 2) { const i = (y * cv.width + Math.round(x)) * 4; if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 40) { hit = true; break; } } if (hit) { top = y; break; } }
      return [cx / cv.width * 100, (top + (y1 - top) * 0.12) / cv.height * 100];
    };
    // stesso trucco per un veicolo: si toglie dalla lista dei veicoli
    window.VPINX = v => {
      const cv = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0], g = cv.getContext('2d');
      animT = 3.3; drawFrame(); const A = g.getImageData(0, 0, cv.width, cv.height).data;
      const i0 = vehicles.indexOf(v); vehicles.splice(i0, 1); animT = 3.3; drawFrame(); const B = g.getImageData(0, 0, cv.width, cv.height).data;
      vehicles.splice(i0, 0, v); animT = 3.3; drawFrame();
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = 0; y < cv.height; y += 2) for (let x = 0; x < cv.width; x += 2) { const i = (y * cv.width + x) * 4;
        if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
      return x1 < 0 ? null : [(x0 + x1) / 2 / cv.width * 100, (y0 + (y1 - y0) * 0.15) / cv.height * 100];
    };
    // punto sullo schermo sopra un edificio (centro, in cima) - stima, se PINX non trova niente
    window.PIN = bd => { const z = zoomLevel(), w = bd.w || BUILDINGS[bd.kind].w, h = bd.h || BUILDINGS[bd.kind].h;
      const el = game.map[bd.ay][bd.ax].elev, q = iso(0, 0, bd.ax + w / 2, bd.ay + h / 2, el), ht = (BUILDINGS[bd.kind].height || 30);
      return [(cam.x + q[0] * z) / innerWidth * 100, (cam.y + (q[1] - ht) * z) / innerHeight * 100]; };
    window.TILEPIN = (x, y, up = 6) => { const z = zoomLevel(), q = iso(0, 0, x + 0.5, y + 0.5, game.map[y][x].elev); return [(cam.x + q[0] * z) / innerWidth * 100, (cam.y + (q[1] - up) * z) / innerHeight * 100]; };
    window.ROADV = (kind, y, x0, x1, t, extra, rev) => { const L = []; for (let x = x0; x <= x1; x++) L.push([x, y, 0]); if (rev) L.reverse(); SC.vehicle(kind, L, t, extra || {}); };
    window.ROADVY = (kind, x, y0, y1, t, extra, rev) => { const L = []; for (let y = y0; y <= y1; y++) L.push([x, y, 0]); if (rev) L.reverse(); SC.vehicle(kind, L, t, extra || {}); };
    window.FIELDS = (f, x0, y0, x1, y1, crop) => { enterFieldMode(f); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const t = game.map[y][x]; if (!t.building && !t.path) { if (t.type === T.FOREST) t.type = T.GRASS; useTool('field', x, y); } } exitFieldMode(); f.crop = crop; f.growth = 0.95; };
    window.ROWH = (y, x0, x1) => { for (let x = x0; x <= x1; x++) { const t = game.map[y][x]; if (t.type === T.FOREST) t.type = T.GRASS; if (!t.building) SC.home(['houseTown', 'house', 'shopHouse', 'houseTown'][x & 3], x, y, x % 4); } };
  });
  const scenes = {
    // 1. Produce: la fattoria coltiva il grano, la fabbrica fa la farina, il panificio il pane
    produce: () => {
      const C = SC.C; SC.reset(T.GRASS, 2, 0); SC.forest(C - 16, C - 12, C + 16, C - 6, 0.6); SC.forest(C - 16, C + 4, C + 16, C + 10, 0.35);
      SC.road('road', C - 16, C + 2, C + 16, C + 2);
      const farm = SC.place('farm', C - 8, C); FIELDS(farm, C - 13, C - 4, C - 5, C + 1, 'wheat');
      const fac = SC.place('factory', C - 1, C); const bak = SC.place('bakery', C + 4, C + 1);
      ROWH(C + 1, C + 6, C + 13); ROWH(C - 3, C + 2, C + 13);
      ROADV('van', C + 2, C - 9, C - 1, 0.55, { farm: true, good: 'wheat', load: 10 }); ROADV('van', C + 2, C, C + 5, 0.45, { stripe: '#e07b39' });
      SC.finish(); SC.look(C - 1.5, C + 0.5, 12, 3);
      return { pins: [{ ...pinOf(farm), b: 'farm', g: 'wheat' }, { ...pinOf(fac), b: 'factory', g: 'flour' }, { ...pinOf(bak), b: 'bakery', g: 'bread' }], flow: [[0, 1, 'wheat'], [1, 2, 'flour']] };
    },
    // 2. Conecta: autostrada, strade, porto con la nave
    connect: () => {
      const C = SC.C; SC.reset(T.GRASS, 2, 0);
      for (let y = 0; y < game.size; y++) for (let x = 0; x < game.size; x++) { const t = game.map[y][x]; if (y >= C + 3) { t.type = T.WATER; t.elev = 0; } else if (y === C + 2) { t.type = T.SAND; t.elev = 1; } }
      SC.forest(C - 18, C - 16, C + 18, C - 9, 0.55);
      SC.road('highway', C - 20, C - 6, C + 20, C - 6); SC.road('road', C - 20, C + 1, C + 20, C + 1); SC.road('road', C - 3, C - 5, C - 3, C);
      let port = null;
      for (const [ax, ay] of [[C + 3, C + 2], [C + 4, C + 2], [C + 2, C + 2]]) {
        for (let y = ay; y <= ay + 3; y++) for (let x = ax - 1; x <= ax + 3; x++) { const t = game.map[y][x]; const sea = x >= ax + 2 || y >= ay + 2; t.type = sea ? T.WATER : T.SAND; t.elev = sea ? 0 : 1; }
        port = SC.place('port', ax, ay, false); if (port) break;
      }
      ROWH(C - 7, C - 18, C + 18); ROWH(C, C - 14, C - 4); ROWH(C, C - 2, C + 12); ROWH(C - 2, C + 2, C + 12);
      SC.forest(C - 18, C - 4, C + 18, C - 1, 0.35);
      ROADV('car', C - 6, C - 20, C + 20, 0.42, { color: '#d94141' }); ROADV('car', C - 6, C - 20, C + 20, 0.57, { color: '#3f6fd9' }, true); ROADV('bus', C - 6, C - 20, C + 20, 0.31, {}, true);
      ROADV('van', C + 1, C - 20, C + 20, 0.47, { stripe: '#e07b39' }); ROADVY('van', C - 3, C - 5, C, 0.55, { farm: true, good: 'corn', load: 10 });
      const sea = []; for (let j = -14; j <= 14; j++) sea.push([C + 8 + j, C + 4, 0]); const ship = SC.vehicle('ship', sea, 0.47, { shipType: 'cargo' });
      SC.finish(); SC.look(C + 1, C, 10, 3);
      drawFrame(); const hw = TILEPIN(C - 1, C - 6, 4), rd = TILEPIN(C - 3, C - 3, 4); const sh = VPINX(ship) || [50, 85];
      return { pins: [{ x: hw[0], y: hw[1], t: 'highway' }, { x: rd[0], y: rd[1], t: 'road' }, { ...pinOf(port), b: 'port' }, { x: sh[0], y: sh[1], t: 'ship' }], flow: [[1, 2, 'corn'], [2, 3, 'corn']] };
    },
    // 3. Distribuye: dal magazzino ai negozi, dai negozi alle case
    distribute: () => {
      const C = SC.C; SC.reset(T.GRASS, 2, 0); SC.forest(C - 16, C - 14, C + 16, C - 9, 0.5);
      SC.road('road', C - 16, C + 2, C + 16, C + 2); SC.road('road', C - 16, C - 3, C + 16, C - 3);
      const wh = SC.place('warehouse', C - 9, C); const sm = SC.place('supermarket', C - 3, C); const cs = SC.place('clothingStore', C + 2, C);
      ROWH(C + 1, C - 6, C - 4); ROWH(C - 4, C - 14, C + 14); ROWH(C - 2, C + 5, C + 13); ROWH(C + 1, C + 5, C + 13); ROWH(C - 2, C - 12, C + 1);
      ROADV('van', C + 2, C - 9, C - 1, 0.55, { stripe: '#3fa34d' }); ROADV('van', C + 2, C - 4, C + 3, 0.6, { stripe: '#e07b39' }, true); ROADV('car', C + 2, C - 2, C + 12, 0.5, { color: '#8a4fd1' });
      SC.finish(); SC.look(C - 1.5, C, 10, 3);
      const homes = TILEPIN(C + 9, C + 1, 34);
      return { pins: [{ ...pinOf(wh), b: 'warehouse', g: 'bread' }, { ...pinOf(sm), b: 'supermarket', g: 'cheese' }, { ...pinOf(cs), b: 'clothingStore', g: 'shirts' }, { x: homes[0], y: homes[1], t: 'homes' }], flow: [[0, 1, 'bread'], [1, 3, 'cheese'], [2, 3, 'shirts']] };
    },
    // 4. Haz crecer: il centro con municipio, condomini, scuola, parco, bus
    grow: () => {
      const C = SC.C; SC.reset(T.GRASS, 2, 0);
      for (const y of [C - 6, C, C + 6]) SC.road('road', C - 18, y, C + 18, y);
      for (const x of [C - 12, C - 6, C, C + 6, C + 12]) SC.road('road', x, C - 12, x, C + 10);
      const th = SC.place('townHall', C + 1, C - 2) || SC.place('townHall', C + 2, C - 2) || SC.place('townHall', C + 1, C - 3); const cl = SC.place('condoLux', C - 5, C - 5, false); const cp = SC.place('condoPop', C + 7, C + 1, false);
      const sc = SC.place('school', C - 5, C + 2) || SC.place('school', C - 4, C + 2); SC.place('park', C + 1, C + 2, false); SC.place('hospital', C - 11, C - 5, false);
      for (let y = C - 12; y <= C + 10; y++) for (let x = C - 18; x <= C + 18; x++) { const t = game.map[y][x]; if (!t.building && !t.path) { const ok = [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([dx, dy]) => game.map[y + dy][x + dx].path); if (ok) SC.home(['houseTown', 'shopHouse', 'houseTown', 'house'][(x * 7 + y * 3) & 3], x, y, (x + y) & 3); else SC.place('garden', x, y, false); } }
      ROADV('bus', C, C - 18, C + 18, 0.5); ROADV('car', C + 6, C - 18, C + 18, 0.4, { color: '#d94141' }, true); ROADVY('car', C, C - 12, C + 10, 0.55, { color: '#e8c23a' });
      SC.finish(); SC.look(C, C - 0.5, 34, 3);
      return { pins: [{ ...pinOf(th), b: 'townHall' }, { ...pinOf(cl), b: 'condoLux' }, sc ? { ...pinOf(sc), b: 'school' } : null, cp ? { ...pinOf(cp), b: 'condoPop' } : null].filter(Boolean), flow: [], counter: true };
    },
  };
  const meta = {};
  for (const [k, fn] of Object.entries(scenes)) {
    const r = await p.evaluate(`(() => { const pinOf = bd => { if (!bd) return { x: 50, y: 50, miss: 1 }; const q = PINX(bd) || PIN(bd); return { x: q[0], y: q[1] }; }; const scenes = { ${k}: ${fn.toString()} }; const r = scenes.${k}(); drawFrame(); return r; })()`);
    await p.waitForTimeout(250);
    await p.evaluate(() => { animT = 3.3; drawFrame(); });
    await p.screenshot({ path: OUT + 'step-' + k + '.jpg', type: 'jpeg', quality: 82 });
    for (const pin of r.pins) { pin.x = +pin.x.toFixed(2); pin.y = +pin.y.toFixed(2); }
    meta[k] = { img: 'img/v4/step-' + k + '.jpg', ...r };
    console.log('ok', k, r.pins.map(p => (p.b || p.t) + (p.miss ? '!MANCA' : '')).join(' '));
  }
  await b.close();
  fs.writeFileSync(ROOT + 'prueba/steps.json', JSON.stringify(meta));
})();
