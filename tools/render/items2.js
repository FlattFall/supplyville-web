// Immagini dei singoli elementi del catalogo (finestra che si apre premendo un elemento), rifatte il 14/12 con il gioco
// all'ultima versione (richiesta dell'utente: "aggiornare le immagini con quelle nuove degli elementi, industrie, case").
// Stesse scene di tools/items.js ma con il harness comune (tools/render/harness.js), a 1,5x di risoluzione, e le case
// nuove (casa, casa di città, casa con negozio). Escono in img/v3/items/ (il sito 1.0 resta con img/items/).
// Uso: NODE_PATH=/opt/npm-tools/node_modules node tools/render/items2.js [chiavi,separate,da,virgola]
const { openGame } = require('./harness');
const fs = require('fs');
const OUT = __dirname + '/../../img/v3/items/';
fs.mkdirSync(OUT, { recursive: true });
const W = 600, H = 400, DPR = 1.5;
const ONLY = process.argv[2] ? process.argv[2].split(',') : null;
(async () => {
  const { b, p } = await openGame(W, H, DPR);
  await p.evaluate(() => {
    const C = SC.C, r0 = SC.reset.bind(SC);
    window.__houseN = 0;
    // come in tools/items.js: alberi intorno (non al centro) e case di tutti i tipi nuovi
    SC.reset = (trees = true) => { r0(T.GRASS, 2, 0); if (trees) for (let y = 0; y < game.size; y++) for (let x = 0; x < game.size; x++) {
      const d = Math.max(Math.abs(x - C), Math.abs(y - C)); if (d >= 5 && rnd(x, y, 1) < 0.4) game.map[y][x].type = T.FOREST; } __houseN = 0; };
    SC.grass = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const t = game.map[y][x]; t.type = T.GRASS; t.elev = 2; } };
    const HK = ['house', 'houseTown', 'shopHouse', 'houseTown', 'house'];
    SC.house = (x, y) => { const k = HK[__houseN++ % HK.length]; const t = game.map[y][x]; if (t.type === T.FOREST) t.type = T.GRASS; return !!SC.home(k, x, y, Math.floor(rnd(x, y, 9) * 4)); };
  });
  const scenes = {};
  const C = 64;
  // strade
  for (const k of ['road', 'oneway', 'highway', 'dirt']) scenes[k] = `SC.reset(); game.rotation = 0; SC.road('${k}', C - 7, C, C + 7, C); SC.road('${k === 'oneway' ? 'road' : k}', C, C - 6, C, C - 1); SC.road('${k === 'oneway' ? 'road' : k}', C, C + 1, C, C + 6);
    for (const [x, y] of [[C - 2, C - 1], [C - 3, C - 1], [C + 2, C + 1], [C + 3, C + 1], [C - 2, C + 1], [C + 2, C - 1]]) SC.house(x, y);
    SC.finish(); SC.look(C + 0.5, C + 0.5, 0, 3);`;
  for (const [k, path] of [['bridge', 'road'], ['hwBridge', 'highway']]) scenes[k] = `SC.reset(); SC.water(C - 8, C - 1, C + 8, C + 1); for (let x = C - 8; x <= C + 8; x++) { game.map[C - 2][x].type = T.SAND; game.map[C + 2][x].type = T.SAND; }
    SC.road('${path}', C, C - 7, C, C - 2); SC.road('${path}', C, C + 2, C, C + 7);
    const pl = planBridge({ x: C, y: C - 2 }, { x: C, y: C + 2 }, '${path}'); const r = buildBridge(pl, { free: true }); if (!r.ok) console.log('bridge', JSON.stringify(r));
    SC.finish(); SC.look(C + 0.5, C + 0.5, 16, 3);`;
  scenes.tunnel = `SC.reset(); for (let y = C - 4; y <= C + 4; y++) for (let x = C - 4; x <= C + 4; x++) { const t = game.map[y][x]; t.elev = 2 + Math.min(4, 1 + Math.min(x - (C - 4), C + 4 - x, y - (C - 4), C + 4 - y) * 2); t.type = t.elev >= 6 ? T.ROCK : T.FOREST; }
    SC.road('road', C, C + 5, C, C + 9); const pl = planTunnel({ x: C, y: C + 5 }, 0); const r = buildBridge(pl, { free: true }); if (!r.ok) console.log('tunnel', JSON.stringify(pl.msg)); SC.road('road', C, C - 9, C, C - 5);
    SC.vehicle('car', [[C, C + 9, 0], [C, C + 8, 0], [C, C + 7, 0], [C, C + 6, 0], [C, C + 5, 0]], 0.5, { color: '#d94141' });
    SC.finish(); SC.look(C + 0.5, C + 4.5, 14, 4);`;
  // edifici: strada davanti (y = C+2), edificio dietro, qualche casa ai lati
  // edificio al centro dell'immagine con la strada davanti (y = C + 2), più vicino di prima: 1x1 a zoom 6, 2x2 a 4, più grandi a 3.
  // Due case ai lati (non più quella tagliata in basso). Prova più posti e rotazioni finché l'entrata tocca la strada.
  const SIZE = await p.evaluate(() => { const o = {}; for (const k in BUILDINGS) o[k] = [BUILDINGS[k].w, BUILDINGS[k].h, BUILDINGS[k].height || 30]; return o; });
  const std = (k, two, extra = '', lift0, zi0) => {
    const [w, h, ht] = SIZE[k] || [2, 2, 30], m = Math.max(w, h), zi = zi0 || (m <= 1 ? 5 : m <= 2 ? 4 : 3);
    const lift = lift0 != null ? lift0 : Math.min(46, ht / 2 + 4);
    return `SC.reset(); SC.road('road', C - 9, C + 2, C + 9, C + 2);
    let bd = null; for (const [dx, dy] of [[0, 0], [0, -1], [-1, 0], [-1, -1], [1, 0], [0, -2], [-1, -2]]) { const x = C - ${Math.floor((m - 1) / 2)} + dx, y = C + 2 - ${m} + dy; for (let yy = y - 1; yy <= y + ${m}; yy++) for (let xx = x - 1; xx <= x + ${m}; xx++) if (game.map[yy][xx].type === T.FOREST) game.map[yy][xx].type = T.GRASS; bd = SC.place('${k}', x, y); if (bd) break; }
    if (!bd) console.log('noplace ${k}');
    const bx = bd ? bd.ax : C, by = bd ? bd.ay : C, bw = bd ? (bd.w || ${w}) : ${w}, bh = bd ? (bd.h || ${h}) : ${h};
    ${extra}
    SC.home('house', bx - 2, C + 1, 1); SC.home('house', bx + bw + 1, C + 1, 2);
    SC.finish(); SC.look(bx + bw / 2, by + bh / 2 + 0.4, ${lift}, ${zi});`;
  };
  const BIG = [];
  const two = k => true;
  const BUILDINGS_W = {};
  for (const k of ['factory', 'bakery', 'dairy', 'slaughterhouse', 'sawmill', 'furnitureFactory', 'textileMill', 'clothingFactory', 'charcoalKiln', 'refinery', 'supermarket', 'furnitureStore', 'clothingStore', 'gasStation', 'warehouse', 'goodsWarehouse', 'busDepot', 'waterWell', 'solarPlant', 'coalPlant', 'oilWell'])
    scenes[k] = std(k, true);
  scenes.windPlant = std('windPlant', true, `SC.place('windPlant', bx - 4, by - 2, false); SC.place('windPlant', bx + 4, by - 2, false);`, 60, 3);
  scenes.forestry = std('forestry', true, `for (let y = C - 6; y <= C - 1; y++) for (let x = C - 6; x <= C + 5; x++) if (!game.map[y][x].building) game.map[y][x].type = T.FOREST;`, 14);
  scenes.house = `SC.reset(); SC.road('road', C - 7, C + 1, C + 7, C + 1); for (const x of [C - 3, C - 2, C - 1, C, C + 1, C + 2, C + 3]) { SC.house(x, C); } for (const x of [C - 3, C - 1, C + 1, C + 3]) SC.home('house', x, C + 2, x & 3);
    SC.vehicle('car', [[C - 7, C + 1, 0], [C - 6, C + 1, 0], [C - 5, C + 1, 0], [C - 4, C + 1, 0], [C - 3, C + 1, 0], [C - 2, C + 1, 0], [C - 1, C + 1, 0], [C, C + 1, 0], [C + 1, C + 1, 0]], 0.7, { color: '#d94141' });
    SC.finish(); SC.look(C + 0.5, C + 1.5, 10, 3);`;
  scenes.busStop = `SC.reset(); SC.road('road', C - 7, C + 1, C + 7, C + 1); SC.place('busStop', C, C, false); for (const x of [C - 3, C - 2, C + 2, C + 3]) { SC.house(x, C); SC.house(x, C + 2); }
    const T1 = []; for (let x = C + 7; x >= C - 7; x--) T1.push([x, C + 1, 0]); SC.vehicle('bus', T1, 0.42);
    SC.finish(); SC.look(C + 0.5, C + 1.5, 10, 3);`;
  // fattoria con i campi
  const farm = (crop, look) => `SC.reset(); SC.road('road', C - 7, C + 2, C + 7, C + 2); const f = SC.place('farm', C - 1, C);
    for (let y = C - 4; y <= C + 1; y++) for (let x = C - 7; x <= C - 2; x++) useTool('field', x, y); for (let y = C - 4; y <= C - 1; y++) for (let x = C - 1; x <= C + 2; x++) useTool('field', x, y);
    exitFieldMode(); f.crop = '${crop}'; f.growth = 0.95; SC.finish(); f.growth = 0.95; SC.look(${look}, 3);`;
  scenes.farm = farm('wheat', 'C - 1.5, C - 0.5, 14');
  for (const c of ['wheat', 'carrot', 'potato', 'corn', 'tomato', 'cabbage', 'cotton']) scenes['crop_' + c] = farm(c, 'C - 4, C - 1.5, 4');
  // allevamento
  for (const a of ['cowFarm', 'chickenFarm', 'pigFarm', 'sheepFarm']) scenes['animal_' + a] = std('livestock', true, `bd.animal = '${a}'; bd.level = 2;`, 12);
  scenes.livestock = scenes.animal_cowFarm;
  // costa
  for (const k of ['port', 'waterPlant', 'sewage']) scenes[k] = `SC.reset(false); SC.water(C - 9, C - 9, C + 9, C - 1); SC.road('road', C - 7, C + 2, C + 7, C + 2);
    const bd = SC.place('${k}', C - 1, C, ${k !== 'sewage'}); if (!bd) console.log('noplace ${k}'); SC.house(C - 3, C + 1); SC.house(C + 2, C + 1);
    for (let y = C + 3; y <= C + 9; y++) for (let x = C - 9; x <= C + 9; x++) if (!game.map[y][x].building && !game.map[y][x].path && Math.random() < 0.3) game.map[y][x].type = T.FOREST;
    SC.finish(); SC.look(C, C + 0.6, 16, 4);`;
  scenes.oilPlatform = `SC.reset(false); SC.water(0, 0, 127, 127); const bd = SC.place('oilPlatform', C - 1, C, false); if (!bd) console.log('noplace platform'); SC.finish(); SC.look(C, C + 1, 30, 3);`;
  // energia
  scenes.pylon = `SC.reset(); for (const x of [C - 9, C - 4, C + 1, C + 6, C + 11]) useTool('pylon', x, C); SC.road('road', C - 7, C + 3, C + 7, C + 3);
    SC.place('substation', C, C + 2); SC.finish(); SC.look(C + 0.5, C + 1, 26, 3);`;
  scenes.pole = `SC.reset(); SC.road('road', C - 7, C + 2, C + 7, C + 2); for (const x of [C - 4, C, C + 4]) useTool('pole', x, C + 1); for (const x of [C - 2, C + 2]) SC.house(x, C + 1); for (const x of [C - 3, C - 1, C + 1, C + 3]) SC.house(x, C + 3);
    SC.finish(); SC.look(C + 0.5, C + 2, 12, 3);`;
  scenes.substation = `SC.reset(); for (const x of [C - 9, C - 4, C + 1, C + 6]) useTool('pylon', x, C - 1); SC.road('road', C - 7, C + 2, C + 7, C + 2); SC.place('substation', C, C + 1);
    SC.house(C - 2, C + 1); SC.house(C + 2, C + 1); SC.finish(); SC.look(C + 0.5, C + 1, 18, 3);`;
  // acqua
  scenes.pipe = `SC.reset(); SC.road('road', C - 7, C + 2, C + 7, C + 2); for (const x of [C - 3, C - 2, C - 1, C + 1, C + 2, C + 3]) { SC.house(x, C + 1); SC.house(x, C + 3); }
    for (let y = C - 3; y <= C + 1; y++) useTool('pipe', C, y); SC.place('waterWell', C - 1, C - 3); game.underground = true; SC.finish(); setTool('pipe'); game.hover = null; SC.look(C + 0.5, C + 1, 6, 3);`;
  scenes.underground = `SC.reset(); SC.road('road', C - 7, C + 2, C + 7, C + 2); SC.road('road', C, C - 6, C, C + 1); for (const x of [C - 3, C - 2, C - 1, C + 1, C + 2, C + 3]) { SC.house(x, C + 1); SC.house(x, C + 3); SC.house(x, C - 1); }
    for (let x = C - 3; x <= C - 1; x++) useTool('pipe', x, C - 2); game.underground = true; SC.finish(); SC.look(C + 0.5, C + 1, 6, 3);`;
  // veicoli
  const line = (y, x0, x1) => { const t = []; for (let x = x0; x <= x1; x++) t.push(`[${x}, ${y}, 0]`); return '[' + t.join(',') + ']'; };
  // auto (rifatta il 14/12: le case alte nuove coprivano la strada): case solo dietro la strada, davanti giardini; auto da vicino
  scenes.car = `SC.reset(); SC.road('road', C - 9, C, C + 9, C); for (let x = C - 6; x <= C + 6; x++) SC.house(x, C - 1);
    SC.vehicle('car', ${line(C, C - 9, C + 9)}, 0.44, { color: '#d94141', model: 0 }); SC.vehicle('car', ${line(C, C - 9, C + 9)}.reverse(), 0.47, { color: '#3f6fd9', model: 1 }); SC.vehicle('car', ${line(C, C - 9, C + 9)}, 0.6, { color: '#e8c23a', model: 2 });
    SC.finish(); SC.look(C + 0.6, C + 0.3, 10, 5);`;
  scenes.van = `SC.reset(); SC.road('road', C - 8, C, C + 8, C); for (let x = C - 6; x <= C + 6; x++) SC.house(x, C - 1); SC.vehicle('van', ${line(C, C - 8, C + 8)}, 0.47, { stripe: '#3fa34d', cargo: { wheat: 10 } }); SC.vehicle('van', ${line(C, C - 8, C + 8)}.reverse(), 0.43, { stripe: '#e07b39', cargo: { flour: 10 } });
    SC.finish(); SC.look(C + 0.5, C + 0.3, 10, 5);`;
  scenes.bus = `SC.reset(); SC.road('road', C - 8, C, C + 8, C); SC.place('busStop', C - 1, C - 1, false); SC.vehicle('bus', ${line(C, C - 8, C + 8)}, 0.5); SC.house(C + 2, C - 1); SC.house(C - 3, C - 1);
    SC.finish(); SC.look(C + 0.5, C + 0.2, 10, 5);`;
  for (const [k, type] of [['tanker', 'tanker'], ['cargo', 'cargo']]) scenes[k] = `SC.reset(false); SC.water(0, 0, 127, 127); const tl = []; for (let x = C - 10; x <= C + 10; x++) tl.push([x, C]);
    SC.vehicle('ship', tl, 0.5, { shipType: '${type}' }); SC.finish(); for (let i = 0; i < 4; i++) { animT += 0.1; } SC.look(C + 0.5, C + 0.5, 8, 4);`;

  const keys = ONLY || Object.keys(scenes);
  for (const k of keys) {
    const code = scenes[k];
    if (!code) { console.log('no scene', k); continue; }
    await p.evaluate(src => { const C = SC.C; eval(src); }, code).catch(e => console.log('FAIL', k, e.message.split('\n')[0]));
    await p.evaluate(() => { for (const el of document.body.querySelectorAll('body > *')) if (el.tagName !== 'CANVAS' && !el.querySelector('canvas') && el.tagName !== 'SCRIPT') el.style.display = 'none'; });
    await p.waitForTimeout(60);
    await p.screenshot({ path: OUT + k + '.jpg', type: 'jpeg', quality: 84 });
  }
  console.log('done', keys.length);
  await b.close();
})();
