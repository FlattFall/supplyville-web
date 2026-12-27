// Filiere dei prodotti per l'esploratore del sito (sezione Productos, 14/12: l'utente non capiva come va la catena).
// Legge dal gioco vero: GOODS (prezzo e negozio), RECIPES (chi trasforma cosa), CROPS (fattoria), LIVESTOCK, FORESTRY, OIL,
// e i nomi di edifici e merci nelle tre lingue (applyLanguage del gioco). Salva anche le icone di tutte le merci.
// Uscita: prueba/chains.json + img/v3/icons/g_*.png (quelle che mancavano)
// Uso: NODE_PATH=/opt/npm-tools/node_modules node tools/render/chains.js
const { openGame } = require('./harness');
const fs = require('fs');
const ROOT = __dirname + '/../../';
(async () => {
  const { b, p } = await openGame(800, 600);
  const res = await p.evaluate(async () => {
    const names = { b: {}, g: {}, a: {} };
    for (const l of ['it', 'en', 'es']) {
      LANG = l; applyLanguage();
      for (const [k, o] of Object.entries(BUILDINGS)) (names.b[k] = names.b[k] || {})[l] = o.name;
      for (const [k, o] of Object.entries(GOODS)) (names.g[k] = names.g[k] || {})[l] = o.name;
      for (const [k, o] of Object.entries(CROPS)) (names.g[k] = names.g[k] || {})[l] = names.g[k] && names.g[k][l] || o.name;
      for (const [k, o] of Object.entries(LIVESTOCK)) (names.a[k] = names.a[k] || {})[l] = o.animal;
    }
    // chi produce ogni merce
    const prod = {};
    for (const [bk, list] of Object.entries(RECIPES)) for (const r of list) prod[r.out] = { b: bk, in: r.in };
    for (const k of Object.keys(CROPS)) if (!prod[k]) prod[k] = { b: 'farm', in: {} };
    for (const [ak, o] of Object.entries(LIVESTOCK)) for (const g of Object.keys(o.out)) if (!prod[g]) prod[g] = { b: 'livestock', animal: ak, in: {} };
    for (const [bk, o] of Object.entries(FORESTRY)) for (const g of Object.keys(o.out)) if (!prod[g]) prod[g] = { b: bk, in: {} };
    for (const [bk, o] of Object.entries(OIL)) for (const g of Object.keys(o.out)) if (!prod[g]) prod[g] = { b: bk, in: {} };
    if (!prod.fish) prod.fish = { b: 'fishery', in: {} };   // pesca e miniera non sono ricette (fishing.js, heavy.js)
    if (!prod.ironOre) prod.ironOre = { b: 'mine', in: {} };
    const goods = {};
    for (const k of Object.keys(names.g)) goods[k] = { name: names.g[k], price: GOODS[k] ? GOODS[k].price || null : null, shop: GOODS[k] ? shopOf(k) : null, cat: GOODS[k] ? GOODS[k].cat : 'crop' };
    // icone di tutte le merci, nitide
    const icons = {};
    for (const g of Object.keys(goods)) { const src = GOOD_ICONS[g]; if (!src) continue;
      const im = new Image(); im.src = src; await im.decode().catch(() => {});
      const cv = document.createElement('canvas'); cv.width = cv.height = 72; cv.getContext('2d').drawImage(im, 0, 0, 72, 72); icons[g] = cv.toDataURL('image/png'); }
    const bicons = {};
    for (const k of ['farm', 'livestock', 'forestry', 'oilWell', 'house']) if (ICONS[k]) { const im = new Image(); im.src = ICONS[k]; await im.decode().catch(() => {});
      const cv = document.createElement('canvas'); cv.width = (im.naturalWidth || 64) * 3; cv.height = (im.naturalHeight || 48) * 3; cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); bicons[k] = cv.toDataURL('image/png'); }
    LANG = 'es'; applyLanguage();
    return { names, prod, goods, icons, bicons };
  });
  await b.close();
  const IC = ROOT + 'img/v3/icons/';
  for (const [g, u] of Object.entries(res.icons)) { const f = IC + 'g_' + g + '.png'; if (!fs.existsSync(f)) fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); }
  for (const [k, u] of Object.entries(res.bicons)) { const f = IC + k + '.png'; if (!fs.existsSync(f)) fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); }
  const out = { buildings: res.names.b, animals: res.names.a, goods: res.goods, prod: res.prod };
  fs.writeFileSync(ROOT + 'prueba/chains.json', JSON.stringify(out));
  const finals = Object.keys(res.goods).filter(g => res.goods[g].price);
  console.log('merci', Object.keys(res.goods).length, 'vendute', finals.length, finals.join(','));
  console.log('senza produttore:', Object.keys(res.goods).filter(g => !res.prod[g]).join(','));
})();
