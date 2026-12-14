// Sezione "Medios de transporte" (prueba, 14/12): scena del gioco + i veicoli disegnati a parte con le funzioni del
// gioco (drawVehicle0, drawTrainLine, drawShip, drawPlane), che nel sito si muovono sopra la scena (prueba/anim.js).
// Rivista il 14/12 (l'utente: le auto andavano male sulla strada): le corsie sono al CENTRO del tile (y + 0.5), le auto
// a 0.18 a destra come nel gioco (routePoints); i fili e i pali di tram e ferrovia elettrificata sono due strati a parte
// (differenza tra la scena con e senza fili) da mettere SOPRA i veicoli che stanno dietro; niente alberi davanti alle corsie.
// Uscita: /tmp/tr/*.png (grezzi) + prueba/transport.json; poi tools/render/transport_post.py li schiarisce e li mette in img/v3/
// Uso: NODE_PATH=/opt/npm-tools/node_modules node tools/render/transport.js && python3 tools/render/transport_post.py
const { openGame } = require('./harness');
const fs = require('fs');
const ROOT = __dirname + '/../../', TMP = '/tmp/tr/';
fs.mkdirSync(TMP, { recursive: true });
(async () => {
  const W = 1400, H = 790;
  const { b, p } = await openGame(W, H);
  const info = await p.evaluate(() => {
    const C = SC.C, res = {};
    FREEZE(3.3); SC.reset(T.GRASS, 2, 0);
    // dal fondo verso lo schermo: case, strada, tram, ferrovia elettrificata, prato, binario normale, prato, spiaggia, mare
    window.ROW = { road: C - 4, tram: C - 3, railEl: C - 2, rail: C, sand: C + 2, sea: C + 3 };   // i due binari NON attaccati: vicini si collegano tra loro
    for (let y = 0; y < game.size; y++) for (let x = 0; x < game.size; x++) {
      const t = game.map[y][x];
      if (y >= ROW.sea) { t.type = T.WATER; t.elev = 0; }
      else if (y === ROW.sand) { t.type = T.SAND; t.elev = 1; }
      else if (y <= C - 9 && rnd(x, y, 3) < 0.55) t.type = T.FOREST;
    }
    for (let x = C - 50; x <= C + 50; x++) {
      for (const k of ['road', 'tram', 'railEl', 'rail']) { const r = useTool(k, x, ROW[k]); if (!r.ok) res[k] = r; }
      useTool('road', x, C - 7);
    }
    for (let x = C - 50; x <= C + 50; x++) {
      const r = rnd(x, 5, 9); SC.home(r < 0.45 ? 'houseTown' : r < 0.8 ? 'house' : 'shopHouse', x, C - 5, Math.floor(rnd(x, 6, 9) * 4));
      SC.home(rnd(x, 7, 9) < 0.5 ? 'houseTown' : 'house', x, C - 8, Math.floor(rnd(x, 8, 9) * 4));
      SC.place('garden', x, C - 6, false);
    }
    clearVehicles(); SC.finish();
    for (const id of ['topbar', 'toolbar']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
    window.__noIcons = true; window.TCACHE_OFF = true;   // tile disegnati dal vivo: i fili si accendono e si spengono
    // fili accesi o spenti per tipo di binario
    window.WIRE_ON = { tram: true, railEl: true };
    const dw = drawWires;
    drawWires = function (c, P, links, x, y, detail, noPole) { const t = game.map[y] && game.map[y][x]; if (t && t.path && WIRE_ON[t.path] === false) return; return dw(c, P, links, x, y, detail, noPole); };
    return res;
  });
  if (Object.keys(info).length) console.log('ATTENZIONE strumenti rifiutati', JSON.stringify(info));
  const shot = async (name, wires) => {
    await p.evaluate(w => { Object.assign(WIRE_ON, w); game.pathVer = (game.pathVer || 0) + 1; if (typeof tintCache !== 'undefined') tintCache.clear();
      for (const n of ['invalidateAll', 'clearCaches', 'farReset', 'chunksReset']) if (typeof window[n] === 'function') window[n]();
      animT = 3.3; SC.look(SC.C + 0.5, SC.C - 1, 0, 4); drawFrame(); drawFrame(); }, wires);
    await p.waitForTimeout(250);
    await p.screenshot({ path: TMP + name + '.png' });
  };
  await shot('scene', { tram: true, railEl: true });
  await shot('nowire', { tram: false, railEl: false });
  await shot('tramwire', { tram: true, railEl: false });
  await shot('railwire', { tram: false, railEl: true });
  const out = await p.evaluate(() => {
    const z = zoomLevel(), C = SC.C, K = 2;
    const scr = (x, y, h) => { const w = iso(0, 0, x, y, h); return [cam.x + w[0] * z, cam.y + w[1] * z]; };
    // corsia: punto a (parametro 0) e passo d per tile; `along` = 'x' (lungo la strada) o 'y' (di traverso, verso il mare)
    const lane = (x, y, h, along) => { const a = scr(x, y, h), q = along === 'y' ? scr(x, y + 1, h) : scr(x + 1, y, h); return { a, d: [q[0] - a[0], q[1] - a[1]] }; };
    const sprite = (draw) => {
      const cv = document.createElement('canvas'); cv.width = 3200; cv.height = 2200; const g = cv.getContext('2d');
      const s = z * K, ox = 1600, oy = 1300; g.setTransform(s, 0, 0, s, ox, oy); draw(g);
      const d = g.getImageData(0, 0, cv.width, cv.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 4) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const c2 = document.createElement('canvas'); c2.width = x1 - x0 + 3; c2.height = y1 - y0 + 3; c2.getContext('2d').drawImage(cv, -x0 + 1, -y0 + 1);
      return { url: c2.toDataURL('image/png'), w: c2.width / K, h: c2.height / K, ax: (ox - x0 + 1) / K, ay: (oy - y0 + 1) / K, clip: x0 <= 0 || y0 <= 0 || x1 >= cv.width - 1 || y1 >= cv.height - 1 };
    };
    const road = (kind, d, extra) => sprite(g => { const F = DIRS[d]; drawVehicle0(g, Object.assign({ kind, pos: { mx: 0, my: 0, h: 0 }, pts: [[0, 0], [F.dx, F.dy]], seg: 0 }, extra || {})); });
    const train = (d, cars) => sprite(g => drawTrainLine(g, 0, 0, 0, d, cars, LOCOS[cars[0]].pair ? { [cars.length - 1]: { rev: true } } : {}));
    const AIRZ = 2.6;   // quota di crociera del gioco (AIR.cruiseZ): carrello dentro
    const plane = (type, yaw) => sprite(g => { agSet(g, 0, 0, 0, 0); drawPlane(g, type, { u: 0, v: 0, zt: AIRZ, yaw, pitch: 0, roll: 0, moving: true }, { lights: true, seed: 1 }); });
    const shadow = (type, yaw) => sprite(g => { agSet(g, 0, 0, 0, 0); drawPlaneShadow(g, type, { u: 0, v: 0, zt: AIRZ, yaw }); });
    const S = {
      car1: road('car', 1, { color: '#d94141', model: 0 }), car3: road('car', 1, { color: '#f2f2f2', model: 2 }), car5: road('car', 1, { color: '#3fa34d', model: 1 }),
      bus: road('bus', 1), farm: road('van', 1, { farm: true, good: 'wheat', load: 10 }),
      car2: road('car', 3, { color: '#3f6fd9', model: 1 }), car4: road('car', 3, { color: '#e8c23a', model: 0 }), car6: road('car', 3, { color: '#8a4fd1', model: 2 }),
      van: road('van', 3, { stripe: '#e07b39' }), bus2: road('bus', 3),
      tram1: train(1, ['tram']), tram2: train(3, ['tram']),
      hs1: train(3, ['highspeed', 'coachHs', 'coachHs', 'coachHs', 'highspeed']), hs2: train(1, ['highspeed', 'coachHs', 'coachHs', 'coachHs', 'highspeed']),
      steam: train(1, ['steam', 'hopper', 'boxcar', 'tank', 'logs']), diesel: train(3, ['diesel', 'container', 'container', 'tank', 'boxcar', 'diesel']),
      ship: sprite(g => drawShip(g, { kind: 'ship', shipType: 'cargo', pos: { mx: 0, my: 0, h: 0 }, pts: [[0, 0], [-1, 0]], seg: 0, id: 1 })),
      tanker: sprite(g => drawShip(g, { kind: 'ship', shipType: 'tanker', pos: { mx: 0, my: 0, h: 0 }, pts: [[0, 0], [1, 0]], seg: 0, id: 2 })),
      plane: plane('pax', Math.PI), planeSh: shadow('pax', Math.PI), cargo: plane('cargo', Math.PI / 2), cargoSh: shadow('cargo', Math.PI / 2),
    };
    const R = ROW;
    return { W: innerWidth, H: innerHeight, S, lanes: {
      road: lane(C, R.road + 0.5, 2, 'x'), tram: lane(C, R.tram + 0.5, 2, 'x'), railEl: lane(C, R.railEl + 0.5, 2, 'x'), rail: lane(C, R.rail + 0.5, 2, 'x'),
      sea1: lane(C, R.sea + 2.2, 0, 'x'), sea2: lane(C, R.sea + 4.6, 0, 'x'),
      air1: lane(C, C - 6.5, 2, 'x'), air2: lane(C + 3, C, 2, 'y') },
      side: (() => { const a = scr(C, C, 2), q = scr(C, C + 1, 2); return [q[0] - a[0], q[1] - a[1]]; })() };   // un tile verso il mare
  });
  await b.close();
  const meta = { W: out.W, H: out.H, lanes: out.lanes, side: out.side, sprites: {} };
  for (const [k, s] of Object.entries(out.S)) {
    if (s.clip) console.log('ATTENZIONE tagliato', k);
    fs.writeFileSync(TMP + 'tr-' + k + '.png', Buffer.from(s.url.split(',')[1], 'base64'));
    meta.sprites[k] = { w: +s.w.toFixed(1), h: +s.h.toFixed(1), ax: +s.ax.toFixed(1), ay: +s.ay.toFixed(1) };
  }
  fs.writeFileSync(ROOT + 'prueba/transport.json', JSON.stringify(meta));
  console.log('ok', Object.keys(meta.sprites).join(','));
})();
