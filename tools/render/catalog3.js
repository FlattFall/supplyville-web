// Catalogo 1.2 (27/12, richiesta dell'utente: "non si vede bene, deve essere attrattivo"): ogni elemento del gioco è
// un'isoletta trasparente, l'edificio vero su un pezzo di terra con la strada davanti. Niente case o boschi intorno che
// coprono o confondono. Si disegna con il gioco all'ultima versione, solo i tile dell'isoletta, su una tela trasparente
// (quindi niente scontorno: si legge la tela con l'alpha). Escono PNG in OUT (poi catalog3_post.py → img/v5/*.webp).
// Uso: NODE_PATH=/opt/npm-tools/node_modules node tools/render/catalog3.js [chiavi,separate,da,virgola]
const { openGame } = require('./harness');
const fs = require('fs');
const OUT = process.env.OUT || '/tmp/cat/';
fs.mkdirSync(OUT, { recursive: true });
const ONLY = process.argv[2] ? process.argv[2].split(',') : null;
const S = require('./catalog3-scenes');
(async () => {
  const { b, p } = await openGame(1600, 1500, 1);
  await p.evaluate(() => {
    window.__noDayNight = true; window.__noWeather = true; if (typeof CONSTRUCT !== 'undefined') CONSTRUCT.on = false;
    window.TCACHE_OFF = true; window.BCACHE_OFF = true; window.__noDeep = true;
    for (const el of document.body.querySelectorAll('body > *')) if (el.tagName !== 'CANVAS' && !el.querySelector('canvas') && el.tagName !== 'SCRIPT') el.style.display = 'none';
    // sfondo trasparente, niente blocchi di terreno già pronti (dentro ci sarebbero i tile fuori dall'isoletta)
    const src = drawFrameInner.toString().replace("ctx.fillStyle = '#1a1c2c';", '').replace('ctx.fillRect(0, 0, view.w, view.h);', 'ctx.clearRect(0, 0, view.w, view.h);');
    const src2 = src.replace('  drawPowerLines(ctx);', '  if (window.__hook) __hook(ctx);\n  drawPowerLines(ctx);');
    if (src2 === src) console.log('ATTENZIONE: gancio non messo');
    // la strada continua oltre il bordo dell'isoletta (tagliata netta, senza il cordolo che la chiude)
    const rl = roadLinked; roadLinked = function (x, y, d) { if (rl(x, y, d)) return true; const nx = x + DIRS[d].dx, ny = y + DIRS[d].dy;
      return !!(window.EXT && EXT.has(d) && ISL.has(y * game.size + x) && !ISL.has(ny * game.size + nx)); };
    window.oreAt = () => 1; window.geoAt = () => 1; window.oilAt = () => 1;
    drawFrameInner = (0, eval)('(' + src2 + ')');
    groundBlit = () => { GRD.active = false; }; natBegin = () => { NAT.any = false; }; drawTileCached = () => false;
    clampCamera = () => {};
    window.ISL = new Set();
    const key = (x, y) => y * game.size + x, dt = drawTile;
    drawTile = function (c, x, y, detail, top) {
      if (c === ctx && !ISL.has(key(x, y))) return;
      dt(c, x, y, detail, top);
      const t = game.map[y][x];
      if (c === ctx && window.DEEP && t.type !== T.WATER) for (const [dx, dy, a, bb, col] of [[1, 0, [1, 0], [1, 1], '#6b4c2a'], [0, 1, [0, 1], [1, 1], '#7f5b34']]) {
        if (ISL.has(key(x + dx, y + dy))) continue;   // vicino al mare anche la terra scende fino al fondo dell'acqua
        poly(c, [iso(x, y, a[0], a[1], 0.02), iso(x, y, bb[0], bb[1], 0.02), iso(x, y, bb[0], bb[1], -1.1), iso(x, y, a[0], a[1], -1.1)], col);
      }
      if (c === ctx && t.type === T.WATER) {   // spessore dell'acqua sui bordi davanti: così il mare è un blocco e non un foglio
        for (const [dx, dy, a, bb, col] of [[1, 0, [1, 0], [1, 1], '#2459a8'], [0, 1, [0, 1], [1, 1], '#2d69bd']]) {
          if (ISL.has(key(x + dx, y + dy))) continue;
          const D = 1.1; poly(c, [iso(x, y, a[0], a[1], 0), iso(x, y, bb[0], bb[1], 0), iso(x, y, bb[0], bb[1], -D), iso(x, y, a[0], a[1], -D)], col);
          poly(c, [iso(x, y, a[0], a[1], 0), iso(x, y, bb[0], bb[1], 0), iso(x, y, bb[0], bb[1], -0.16), iso(x, y, a[0], a[1], -0.16)], '#7fb9ec');
        }
      }
    };
    const dbo = drawBuildingOn; drawBuildingOn = function (c, x, y, bd) { if (c === ctx && !ISL.has(key(x, y))) return; return dbo.apply(this, arguments); };
    SC.isl = (x0, y0, x1, y1, type = T.GRASS, elev = 2) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { ISL.add(key(x, y)); const t = game.map[y][x]; t.type = type; t.elev = elev; } };
    SC.sea = (x0, y0, x1, y1) => SC.isl(x0, y0, x1, y1, T.WATER, 0);
    // qualche albero sull'isoletta: solo dietro e ai lati, mai davanti all'edificio
    SC.trees = (list) => { for (const [x, y] of list) { const t = game.map[y][x]; if (!t.building && !t.path && t.type === T.GRASS) t.type = T.FOREST; } };
    SC.put = (k, x, y, rots, needRoad) => { const bd = SC.place(k, x, y, needRoad !== false, rots || [0, 1, 2, 3]); if (!bd) { game.rotation = (rots || [0])[0]; const r = useTool(k, x, y); console.log('noplace', k, r && r.msg); } return bd; };
    // riquadro di quello che si vede (alpha) e foto della tela
    SC.shot = (cx, cy, lift, z, hook) => {
      window.__hook = hook || null; ZOOMS[3] = z; cam.zi = 3; tintCache.clear && tintCache.clear();
      const wx = (cx - cy) * TW / 2, wy = (cx + cy) * TH / 2 - 2 * STEP - lift;
      cam.x = view.w / 2 - wx * z; cam.y = view.h / 2 - wy * z;
      game.hover = null; game.selected = null; setTool('hand'); drawFrame();
      return ctx.canvas.toDataURL('image/png');
    };
  });
  let n = 0; const fail = [];
  const keys = ONLY || Object.keys(S);
  for (const k of keys) {
    const s = S[k]; if (!s) { console.log('no scene', k); continue; }
    const t0 = Date.now();
    const url = await p.evaluate(([src, k]) => { const C = SC.C; FREEZE(3.3); ISL.clear(); for (const row of game.map) for (const t of row) { t.ap = 0; t.ramp = null; t.cds = false; t.air = null; } apChanged(); window.DEEP = false; window.EXT = new Set([1, 3]); game.parkEdit = null; window.__hook = null; SC.reset(T.WATER, 0); game.water && game.water.stain && (game.water.stain = null); return eval('(() => {' + src + '})()'); }, [s, k])
      .catch(e => { console.log('FAIL', k, e.message.split('\n').slice(0, 2).join(' ')); fail.push(k); return null; });
    if (!url) continue;
    fs.writeFileSync(OUT + k + '.png', Buffer.from(url.split(',')[1], 'base64')); n++;
    if (Date.now() - t0 > 4000) console.log('lento', k, Date.now() - t0);
  }
  console.log('fatte', n, 'fallite', fail.join());
  await b.close();
})();
