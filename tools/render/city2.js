// Città FITTA (sito 1.1, richiesta dell'utente del 13/12: "casas juntas, tiendas, todo más lleno")
// Gioco vero, ultima versione. BUILD_DENSE(opts): opts.cut = true taglia il terreno dietro (x+y piccoli) con l'acqua,
// così con MATTE resta trasparente e sopra si vede il cielo del sito.
module.exports = `
window.BUILD_DENSE = function (opts) {
  opts = opts || {};
  const C = SC.C, R = opts.tall ? 56 : 30;
  SC.reset(T.GRASS, 2, 0);
  const coast = (x, y) => (x - C) + (y - C) - (opts.tall ? 86 : 18) + Math.round(2 * Math.sin((x - y) * 0.25));
  const back = (x, y) => (C - x) + (C - y);
  for (let y = 0; y < game.size; y++) for (let x = 0; x < game.size; x++) {
    const t = game.map[y][x], c = coast(x, y);
    if (opts.cut && back(x, y) > opts.cut) { t.type = T.WATER; t.elev = 0; continue; }
    if (c > 1) { t.type = T.WATER; t.elev = 0; }
    else if (c > -1) { t.type = T.SAND; t.elev = 1; }
    else if (rnd(x, y, 9) < (opts.cut && back(x, y) > opts.cut - 5 ? 0.9 : 0.55)) t.type = T.FOREST;   // bordo dietro: fila di alberi contro il cielo
  }
  const ok = (x, y) => coast(x, y) < -2 && Math.abs(x - C) <= R && Math.abs(y - C) <= R && back(x, y) <= (opts.cut ? opts.cut - 4 : 30) && (!opts.tall || -back(x, y) <= 96);
  const isRoad = (x, y) => ok(x, y) && (((x - C) % 6 + 6) % 6 === 0 || ((y - C) % 6 + 6) % 6 === 0);
  for (let y = C - R; y <= C + R; y++) for (let x = C - R; x <= C + R; x++) if (isRoad(x, y)) { const t = game.map[y][x]; t.type = T.GRASS; t.elev = 2; useTool('road', x, y); }
  const blocks = [];
  window.CIVIC = ['townHall', 'police', 'fireStation', 'hospital', 'school', 'supermarket', 'pitch', 'clinic', 'highSchool', 'bigPark', 'university', 'fireSmall', 'clothingStore', 'parkingTower', 'policeSmall', 'cemetery', 'furnitureStore', 'bakery', 'condoLux', 'gasStation', 'recycling', 'park', 'condoPop'];
  window.CIVIC_I = 0;
  const R6 = Math.floor(R / 6) * 6; for (let by = C - R6; by < C + R; by += 6) for (let bx = C - R6; bx < C + R; bx += 6) {
    const x0 = bx + 1, y0 = by + 1;
    if (!ok(x0, y0) || !ok(x0 + 4, y0 + 4)) continue;
    blocks.push([x0, y0]);
  }
  const clear = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const t = game.map[y][x]; if (t.type === T.FOREST) t.type = T.GRASS; } };
  const free = (x, y) => !game.map[y][x].building;
  // case una accanto all'altra su tutto il bordo dell'isolato, dentro altre case o un condominio
  const HOMES = [['houseTown', 4], ['house', 5], ['houseTown', 4], ['shopHouse', 5]];
  const fillEdge = (x0, y0, mix) => { let i = 0; for (let y = y0; y < y0 + 5; y++) for (let x = x0; x < x0 + 5; x++) {
      const edge = x === x0 || y === y0 || x === x0 + 4 || y === y0 + 4; if (!edge || !free(x, y)) continue;
      const k = mix[Math.floor(rnd(x, y, 21) * mix.length)];
      SC.home(k[0], x, y, Math.floor(rnd(x, y, 22) * k[1])); i++; } };
  const fillIn = (x0, y0, mix) => { for (let y = y0 + 1; y < y0 + 4; y++) for (let x = x0 + 1; x < x0 + 4; x++) if (free(x, y)) {
      const k = mix[Math.floor(rnd(x, y, 23) * mix.length)]; const b = SC.place(k[0], x, y, false); if (b) b.residents = 6; } };
  for (const [x0, y0] of blocks) {
    const s = (x0 + 2 - C) - (y0 + 2 - C), d = (x0 + 2 - C) + (y0 + 2 - C), h = rnd(x0, y0, 7);
    clear(x0, y0, 5, 5);
    if (opts.tall) {
      // 14/12 (richiesta dell'utente): tutti gli edifici dei servizi sparsi in città, le fattorie SOLO ai lati (campagna), mai tra le case
      if (Math.abs(s) >= 22) {
        if (h < 0.6) { const f = SC.place('farm', x0 + 1, y0 + 1, false); if (f) { enterFieldMode(f); for (let y = y0; y < y0 + 5; y++) for (let x = x0; x < x0 + 5; x++) if (free(x, y)) useTool('field', x, y); exitFieldMode(); f.crop = ['wheat', 'corn', 'cabbage', 'tomato', 'cotton'][Math.floor(rnd(x0, y0, 41) * 5)]; f.growth = 0.92; } }
        else if (h < 0.8) SC.place('livestock', x0 + 1, y0 + 1, false);
        else { SC.place('windPlant', x0, y0, false); SC.place('windPlant', x0 + 3, y0 + 3, false); }
        continue;
      }
      const bi = blocks.indexOf(blocks.find(b => b[0] === x0 && b[1] === y0));
      if ((((Math.round((x0 - C) / 6) + Math.round((y0 - C) / 6)) % 2) + 2) % 2 === 0) {
        const kind = CIVIC[CIVIC_I++ % CIVIC.length];
        if (!SC.place(kind, x0 + 1, y0 + 1, false)) SC.place(kind, x0, y0, false);
        // intorno all'edificio pubblico: giardini e alberi (non case), così si vede bene
        for (let y = y0; y < y0 + 5; y++) for (let x = x0; x < x0 + 5; x++) if (free(x, y)) { if (rnd(x, y, 51) < 0.55) SC.place('garden', x, y, false); else { const t = game.map[y][x]; t.type = T.FOREST; } }
        continue;
      }
      fillEdge(x0, y0, HOMES); fillIn(x0, y0, [['houseTown'], ['house'], ['houseTown']]); continue;
    }
    if (s < -20) {                  // campagna a sinistra: fattorie e campi
      const f = SC.place('farm', x0 + 1, y0 + 1, false); if (f) { enterFieldMode(f);
        for (let y = y0; y < y0 + 5; y++) for (let x = x0; x < x0 + 5; x++) if (free(x, y)) useTool('field', x, y);
        exitFieldMode(); f.crop = ['wheat', 'corn', 'wheat', 'cabbage'][Math.floor(h * 4)]; f.growth = 0.92; }
    } else if (s < -12) {           // fattoria con animali, mulini a vento
      if (h < 0.5) { SC.place('livestock', x0 + 1, y0 + 1, false); SC.place('windPlant', x0 + 3, y0 + 3, false); }
      else { SC.place('windPlant', x0, y0, false); SC.place('windPlant', x0 + 3, y0, false); SC.place('solarPlant', x0, y0 + 3, false); SC.place('solarPlant', x0 + 3, y0 + 3, false); }
    } else if (s > 22) {           // industria a destra
      const ks = ['factory', 'textileMill', 'sawmill', 'warehouse', 'dairy', 'furnitureFactory', 'goodsWarehouse', 'refinery', 'clothingFactory'];
      SC.place(ks[Math.floor(h * ks.length)], x0, y0 + 3) || 0; SC.place(ks[Math.floor(rnd(x0, y0, 8) * ks.length)], x0 + 3, y0) || 0;
      SC.place(ks[Math.floor(rnd(x0, y0, 11) * ks.length)], x0 + 3, y0 + 3) || 0; SC.place(ks[Math.floor(rnd(x0, y0, 12) * ks.length)], x0, y0) || 0;
    } else if (Math.abs(s) <= 6 && d < 8 && h < 0.45) {   // centro: palazzi con negozi e condomini
      SC.place(h < 0.2 ? 'condoLux' : 'condoPop', x0 + 1, y0 + 1, false);
      fillEdge(x0, y0, [['shopHouse', 5], ['shopHouse', 5], ['houseTown', 4]]);
    } else if (h < 0.22) {          // negozi: supermercato, abbigliamento, mobili, panificio
      SC.place(['supermarket', 'clothingStore', 'furnitureStore'][Math.floor(rnd(x0, y0, 13) * 3)], x0 + 1, y0 + 3) || 0;
      SC.place(['clothingStore', 'supermarket', 'furnitureStore'][Math.floor(rnd(x0, y0, 14) * 3)], x0 + 3, y0) || 0;
      if (free(x0, y0)) SC.place('bakery', x0, y0) || 0;
      fillEdge(x0, y0, [['shopHouse', 5], ['houseTown', 4]]); fillIn(x0, y0, [['houseTown']]);
    } else if (h < 0.3) {           // scuola o caserma o municipio, con case intorno
      SC.place(d < 6 ? 'townHall' : h < 0.26 ? 'school' : 'police', x0 + 1, y0 + 1) || SC.place('park', x0 + 1, y0 + 1, false);
      fillEdge(x0, y0, HOMES);
    } else if (h < 0.36) {          // un po' di verde: parco con case intorno
      SC.place('park', x0 + 1, y0 + 1, false); fillEdge(x0, y0, HOMES);
    } else {                        // quartiere: tutte case attaccate
      fillEdge(x0, y0, HOMES); fillIn(x0, y0, [['houseTown'], ['house'], ['houseTown']]);
    }
  }
  // porto sulla costa
  window.CITY_PORT = null;
  // porto: si prepara a mano una banchina 2x2 di sabbia in riva con il mare dietro
  for (const [ax, ay] of opts.cut ? [] : [[C + 16, C - 1], [C + 12, C + 3], [C + 20, C - 5]]) {
    for (let y = ay - 1; y <= ay + 3; y++) for (let x = ax - 1; x <= ax + 3; x++) { const t = game.map[y][x]; if (t.building || t.path) continue;
      const sea = x >= ax + 2 || y >= ay + 2; t.type = sea ? T.WATER : T.SAND; t.elev = sea ? 0 : 1; }
    const p = SC.place('port', ax, ay, false); if (p) { CITY_PORT = p; break; }
  }
  console.log('port', CITY_PORT && CITY_PORT.ax, CITY_PORT && CITY_PORT.ay);
  // sabbia rimasta isolata in mare dopo la banchina: torna acqua
  for (let k = 0; k < 3; k++) for (let y = 1; y < game.size - 1; y++) for (let x = 1; x < game.size - 1; x++) { const t = game.map[y][x];
    if (t.type === T.SAND && !t.building && game.map[y][x - 1].type === T.WATER && game.map[y - 1][x].type === T.WATER) { t.type = T.WATER; t.elev = 0; } }
  SC.place('oilPlatform', C + 22, C + 10, false);
  for (const b of game.buildings.values()) { b.workers = jobsOf ? jobsOf(b) : 0; if (isHome(b)) b.residents = 6; if (b.kind === 'farm') b.growth = 0.92; if (b.kind === 'livestock') { b.animal = b.animal || 'cowFarm'; b.level = 3; } }
  return blocks.length;
};
window.DENSE_TRAFFIC = function (n) {
  const C = SC.C, roads = []; for (let y = C - 56; y <= C + 56; y++) for (let x = C - 56; x <= C + 56; x++) if (game.map[y][x].path === 'road') roads.push([x, y]);
  let k = 0;
  for (let i = 0; i < 900 && k < n; i++) {
    const [x, y] = roads[Math.floor(rnd(i, 3, 17) * roads.length)];
    const dir = rnd(i, 5, 2) < 0.5 ? [1, 0] : [0, 1], L = [];
    for (let j = -2; j <= 2; j++) { const xx = x + dir[0] * j, yy = y + dir[1] * j; if (!game.map[yy] || game.map[yy][xx].path !== 'road') { L.length = 0; break; } L.push([xx, yy, 0]); }
    if (L.length < 5) continue;
    if (rnd(i, 7, 1) < 0.5) L.reverse();
    const r = rnd(i, 9, 4);
    SC.vehicle(r < 0.68 ? 'car' : r < 0.9 ? 'van' : 'bus', L, 0.4, { color: ['#d94141', '#3f6fd9', '#e8c23a', '#f2f2f2', '#3fa34d', '#8a4fd1'][i % 6], stripe: '#e07b39', cargo: { bread: 5 } });
    k++;
  }
  const sea = []; for (let j = -14; j <= 20; j++) sea.push([C + 16 + j, C + 16 - j]);
  SC.vehicle('ship', sea, 0.4, { shipType: 'cargo' });
  const sea2 = []; for (let j = -10; j <= 10; j++) sea2.push([C + 14 + j, C + 7 - j]);
  SC.vehicle('ship', sea2, 0.55, { shipType: 'tanker' });
};
`;
