// Sezione "Medios de transporte" (prueba, 14/12): scena del gioco con strada, binari, tram, spiaggia e mare
// + i veicoli disegnati a parte con le funzioni del gioco (drawVehicle0, drawTrainLine, drawShip, drawPlane),
// così nel sito si muovono sopra la scena. Uscita: img/v3/tr-scene.jpg, img/v3/tr-*.png, prueba/transport.json
// Uso: NODE_PATH=/opt/npm-tools/node_modules node tools/render/transport.js
const { openGame } = require('./harness');
const fs = require('fs');
const ROOT = __dirname + '/../../';
(async () => {
  const W = 1600, H = 900;
  const { b, p } = await openGame(W, H);
  await p.evaluate(() => {
    const C = SC.C;
    FREEZE(3.3); SC.reset(T.GRASS, 2, 0);
    window.TR_ROWS = { road: C - 4, rail: C - 2, tram: C - 1, sea: C + 4 };
    for (let y = 0; y < game.size; y++) for (let x = 0; x < game.size; x++) {
      const t = game.map[y][x];
      if (y >= C + 2) { t.type = T.WATER; t.elev = 0; }
      else if (y === C + 1) { t.type = T.SAND; t.elev = 1; }
      else if (y <= C - 6 && rnd(x, y, 3) < 0.5) t.type = T.FOREST;
      else if (y === C - 3 && rnd(x, y, 4) < 0.3) t.type = T.FOREST;
    }
    for (let x = C - 50; x <= C + 50; x++) { useTool('road', x, TR_ROWS.road); useTool('rail', x, TR_ROWS.rail); useTool('tram', x, TR_ROWS.tram); }
    // case una accanto all'altra lungo la strada, e più indietro un'altra fila
    for (let x = C - 50; x <= C + 50; x++) {
      const t = game.map[C - 5][x]; if (t.type === T.FOREST) t.type = T.GRASS;
      const r = rnd(x, 5, 9); SC.home(r < 0.45 ? 'houseTown' : r < 0.8 ? 'house' : 'shopHouse', x, C - 5, Math.floor(rnd(x, 6, 9) * 4));
    }
    for (let x = C - 50; x <= C + 50; x += 1) { const t = game.map[C - 7][x]; if (t.type === T.FOREST) t.type = T.GRASS; useTool('road', x, C - 7); }
    for (let x = C - 50; x <= C + 50; x++) { const t = game.map[C - 8][x]; if (t.type === T.FOREST) t.type = T.GRASS; SC.home(rnd(x, 7, 9) < 0.5 ? 'houseTown' : 'house', x, C - 8, Math.floor(rnd(x, 8, 9) * 4)); }
    for (let x = C - 50; x <= C + 50; x++) { const t = game.map[C - 6][x]; if (t.type !== T.FOREST && !t.building) SC.place('garden', x, C - 6, false); }
    clearVehicles && clearVehicles(); SC.finish();
    for (const id of ['topbar', 'toolbar']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
    window.__noIcons = true;
  });
  await p.evaluate(() => { animT = 3.3; SC.look(SC.C, SC.C - 1.5, 0, 5); drawFrame(); });
  await p.waitForTimeout(200);
  await p.screenshot({ path: '/tmp/tr-scene.png' });
  // posizioni sullo schermo delle corsie e veicoli disegnati a parte (stesso zoom, x2 per la nitidezza)
  const out = await p.evaluate(() => {
    const z = zoomLevel(), C = SC.C, R = TR_ROWS, K = 2;
    const scr = (x, y, h) => { const w = iso(0, 0, x, y, h); return [cam.x + w[0] * z, cam.y + w[1] * z]; };
    const lane = (y, h) => { const a = scr(C - 30, y, h), b2 = scr(C + 30, y, h); return { a, d: [(b2[0] - a[0]) / 60, (b2[1] - a[1]) / 60] }; };
    const sprite = (draw) => {
      const cv = document.createElement('canvas'); cv.width = 900; cv.height = 700; const g = cv.getContext('2d');
      const s = z * K, ox = 450, oy = 400; g.setTransform(s, 0, 0, s, ox, oy); draw(g);
      const d = g.getImageData(0, 0, cv.width, cv.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const c2 = document.createElement('canvas'); c2.width = x1 - x0 + 3; c2.height = y1 - y0 + 3; c2.getContext('2d').drawImage(cv, -x0 + 1, -y0 + 1);
      return { url: c2.toDataURL('image/png'), w: c2.width / K, h: c2.height / K, ax: (ox - x0 + 1) / K, ay: (oy - y0 + 1) / K };   // ancora = punto (0,0) a terra
    };
    const road = (kind, d, extra) => sprite(g => { const F = DIRS[d]; drawVehicle0(g, Object.assign({ kind, pos: { mx: 0, my: 0, h: 0 }, pts: [[0, 0], [F.dx, F.dy]], seg: 0 }, extra || {})); });
    const S = {
      car1: road('car', 1, { color: '#d94141', model: 0 }), car2: road('car', 3, { color: '#3f6fd9', model: 1 }), car3: road('car', 1, { color: '#f2f2f2', model: 2 }),
      car4: road('car', 3, { color: '#e8c23a', model: 0 }), bus: road('bus', 1), van: road('van', 3, { stripe: '#e07b39' }),
      farm: road('van', 1, { farm: true, good: 'wheat', load: 10 }),
      train: sprite(g => drawTrainLine(g, 0, 0, 0, 3, ['highspeed', 'coachHs', 'coachHs', 'coachHs', 'highspeed'])),
      freight: sprite(g => drawTrainLine(g, 0, 0, 0, 1, ['diesel', 'container', 'tank', 'boxcar', 'hopper'])),
      tram: sprite(g => drawTrainLine(g, 0, 0, 0, 1, ['tram'])),
      ship: sprite(g => drawShip(g, { kind: 'ship', shipType: 'cargo', pos: { mx: 0, my: 0, h: 0 }, pts: [[0, 0], [-1, 0]], seg: 0, id: 1 })),
      tanker: sprite(g => drawShip(g, { kind: 'ship', shipType: 'tanker', pos: { mx: 0, my: 0, h: 0 }, pts: [[0, 0], [1, 0]], seg: 0, id: 2 })),
      plane: sprite(g => { agSet(g, 0, 0, 0, 0); drawPlane(g, 'pax', { u: 0, v: 0, zt: 0, yaw: Math.PI, pitch: 0, roll: 0 }, { lights: true, seed: 1 }); }),
      plane2: sprite(g => { agSet(g, 0, 0, 0, 0); drawPlane(g, 'cargo', { u: 0, v: 0, zt: 0, yaw: Math.PI / 2, pitch: 0, roll: 0 }, { lights: true, seed: 2 }); }),
    };
    return { z, W: innerWidth, H: innerHeight, lanes: { road: lane(R.road, 2), rail: lane(R.rail, 2), tram: lane(R.tram, 2), sea: lane(R.sea, 0), sky: lane(C - 2, 2) }, S };
  });
  await b.close();
  fs.mkdirSync(ROOT + 'img/v3', { recursive: true });
  const meta = { W: out.W, H: out.H, lanes: out.lanes, sprites: {} };
  for (const [k, s] of Object.entries(out.S)) {
    fs.writeFileSync(ROOT + 'img/v3/tr-' + k + '.png', Buffer.from(s.url.split(',')[1], 'base64'));
    meta.sprites[k] = { w: +s.w.toFixed(1), h: +s.h.toFixed(1), ax: +s.ax.toFixed(1), ay: +s.ay.toFixed(1) };
  }
  fs.writeFileSync(ROOT + 'prueba/transport.json', JSON.stringify(meta));
  console.log('ok', Object.keys(meta.sprites).join(','));
})();
