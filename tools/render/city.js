// Città costruita a mano con il gioco vero: serve per lo sfondo della copertina, la galleria e lo schermo del gioco
// Viene salvata come funzione BUILD_CITY nella pagina.
module.exports = `
window.BUILD_CITY = function () {
  const C = SC.C, R = 26;
  SC.reset(T.GRASS, 2, 0);
  const coast = (x, y) => (x - C) + (y - C) - 14 + Math.round(2 * Math.sin((x - y) * 0.25));
  for (let y = 0; y < game.size; y++) for (let x = 0; x < game.size; x++) {
    const t = game.map[y][x], c = coast(x, y);
    if (c > 1) { t.type = T.WATER; t.elev = 0; }
    else if (c > -1) { t.type = T.SAND; t.elev = 1; }
    else if (rnd(x, y, 9) < 0.35) t.type = T.FOREST;
    // colline dietro
    const back = (C - x) + (C - y);
    if (back > 26 && c < 0) { t.elev = Math.min(6, 2 + Math.floor((back - 26) / 4 + rnd(x, y, 4) * 1.5)); t.type = t.elev >= 6 ? T.ROCK : rnd(x, y, 5) < 0.6 ? T.FOREST : T.GRASS; }
  }
  const ok = (x, y) => coast(x, y) < -2 && Math.abs(x - C) <= R && Math.abs(y - C) <= R && (C - x) + (C - y) <= 24;
  // reticolo di strade ogni 6 tile
  const isRoad = (x, y) => ok(x, y) && (((x - C) % 6 + 6) % 6 === 0 || ((y - C) % 6 + 6) % 6 === 0);
  for (let y = C - R; y <= C + R; y++) for (let x = C - R; x <= C + R; x++) if (isRoad(x, y)) { const t = game.map[y][x]; t.type = T.GRASS; t.elev = 2; useTool('road', x, y); }
  // zone: s = x - y (sinistra -> destra sullo schermo)
  const blocks = [];
  for (let by = C - 24; by < C + R; by += 6) for (let bx = C - 24; bx < C + R; bx += 6) {
    const x0 = bx + 1, y0 = by + 1;
    if (!ok(x0, y0) || !ok(x0 + 4, y0 + 4)) continue;
    blocks.push([x0, y0]);
  }
  const clear = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const t = game.map[y][x]; if (t.type === T.FOREST) t.type = T.GRASS; } };
  const ring = (x0, y0, kind, looks) => { clear(x0, y0, 5, 5); let i = 0; for (let y = y0; y < y0 + 5; y++) for (let x = x0; x < x0 + 5; x++) {
      const edge = x === x0 || y === y0 || x === x0 + 4 || y === y0 + 4; if (!edge) continue;
      SC.home(kind, x, y, looks[(i++ + x * 3 + y) % looks.length]); }
    game.map[y0 + 2][x0 + 2].type = T.FOREST; };
  for (const [x0, y0] of blocks) {
    const s = (x0 + 2 - C) - (y0 + 2 - C), d = (x0 + 2 - C) + (y0 + 2 - C), h = rnd(x0, y0, 7);
    if (s > 26) { clear(x0, y0, 5, 5); if (h < 0.5) { SC.place('windPlant', x0, y0, false); SC.place('solarPlant', x0 + 3, y0 + 3, false); } else { SC.place('solarPlant', x0, y0, false); SC.place('solarPlant', x0 + 3, y0, false); SC.place('windPlant', x0 + 2, y0 + 3, false); } }
    else if (s > 12) { clear(x0, y0, 5, 5); const ks = ['factory', 'textileMill', 'sawmill', 'warehouse', 'dairy', 'furnitureFactory', 'goodsWarehouse', 'refinery'];
      SC.place(ks[Math.floor(h * ks.length)], x0, y0 + 3) || 0; SC.place(ks[Math.floor(rnd(x0, y0, 8) * ks.length)], x0 + 3, y0) || 0; (h < 0.3 ? SC.place('coalPlant', x0 + 3, y0 + 3) : SC.place(ks[Math.floor(rnd(x0, y0, 11) * ks.length)], x0 + 3, y0 + 3)) || SC.place('warehouse', x0 + 3, y0 + 3); }
    else if (s > 0 && d < 4) { clear(x0, y0, 5, 5); if (h < 0.4) { SC.place('condoLux', x0 + 1, y0 + 1) || SC.place('condoPop', x0 + 1, y0 + 1); } else SC.place('condoPop', x0 + 1, y0 + 1);
      for (const [x, y] of [[x0, y0], [x0 + 4, y0], [x0, y0 + 4], [x0 + 4, y0 + 4], [x0 + 2, y0], [x0, y0 + 2]]) if (!game.map[y][x].building) SC.home('shopHouse', x, y, (x + y) % 5); }
    else if (Math.abs(s) <= 12 && d < 10 && h < 0.35) { clear(x0, y0, 5, 5); SC.place('supermarket', x0 + 1, y0 + 3) ; SC.place('park', x0 + 2, y0, false); SC.place('townHall', x0, y0) || 0; }
    else if (h < 0.15) { clear(x0, y0, 5, 5); SC.place('pitch', x0 + 1, y0 + 1, false); }
    else if (h < 0.25) { clear(x0, y0, 5, 5); SC.place('school', x0 + 1, y0 + 1); SC.place('fireSmall', x0 + 4, y0 + 4); }
    else if (h < 0.6) ring(x0, y0, 'house', [0, 1, 2, 3, 4]);
    else { clear(x0, y0, 5, 5); SC.place('houseMid', x0, y0) ; SC.place('houseMid', x0 + 3, y0); SC.place('houseMid', x0, y0 + 3); SC.place('houseMid', x0 + 3, y0 + 3); }
  }
  // porto sulla costa, navi e piattaforma
  window.CITY_PORT = null;
  for (let k = -6; k <= 14 && !CITY_PORT; k++) for (let x = C + k; x <= C + k; x++) for (let y = C - 6; y <= C + 30; y++) {
    if (coast(x, y) < -3 || coast(x, y) > 0) continue; const p = SC.place('port', x, y, false); if (p) { CITY_PORT = p; break; } }
  if (CITY_PORT) { const P = CITY_PORT; for (let x = P.ax - 6; x <= P.ax + 6; x++) for (let y = P.ay - 6; y <= P.ay + 6; y++) if (inMap(x, y) && !game.map[y][x].path && !game.map[y][x].building && isRoad(x, y) === false && coast(x, y) >= -3 && coast(x, y) <= 1) {} }
  SC.place('oilPlatform', C + 18, C + 8, false); SC.place('oilPlatform', C + 4, C + 24, false);
  for (const b of game.buildings.values()) { b.workers = jobsOf ? jobsOf(b) : 0; if (isHome(b)) b.residents = 6; }
  return blocks.length;
};
`;
