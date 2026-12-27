// Dal gioco: misure degli edifici (catalog3-dims.json, per le scene) e nomi/descrizioni nelle tre lingue di tutti gli
// strumenti, colture e allevamenti (/tmp/cat/names.json, poi catalog3_post.py scrive prueba/catalogo.json)
const { openGame } = require('./harness'); const fs = require('fs');
(async () => {
  const { b, p } = await openGame(600, 400, 1);
  const r = await p.evaluate(() => {
    const L = (l, s) => { const o = LANG; LANG = l; const v = s ? TR(s) : ''; LANG = o; return v; };
    const it = (x, k) => x['_it_' + k] || x[k]; const T3 = s => s ? { es: L('es', s), it: s, en: L('en', s) } : null;
    const dims = {}, tools = {}; const D3 = (k, t) => ({ it: it(t, 'desc') || '', es: ((TOOL_TEXT.es || {})[k] || {}).desc || '', en: ((TOOL_TEXT.en || {})[k] || {}).desc || '' }); const L3 = (k, t) => ({ it: it(t, 'label'), es: ((TOOL_TEXT.es || {})[k] || {}).label || L('es', it(t, 'label')), en: ((TOOL_TEXT.en || {})[k] || {}).label || L('en', it(t, 'label')) });
    for (const k in BUILDINGS) { const B = BUILDINGS[k]; dims[k] = [B.w, B.h, B.height || 30]; tools[k] = { n: T3(it(B, 'name')), w: B.w, h: B.h, cost: B.cost || 0, jobs: jobsOf({ kind: k }) || 0 }; }
    for (const k in PATHS) if (!BUILDINGS[k]) tools[k] = { n: T3(it(PATHS[k], 'name')), cost: PATHS[k].cost, tile: true };
    for (const k in TOOL_INFO) { const t = TOOL_INFO[k]; tools[k] = Object.assign(tools[k] || {}, { n: (tools[k] && tools[k].n) || L3(k, t), l: L3(k, t), d: D3(k, t) }); }
    const crops = {}, live = {}; for (const k in CROPS) crops[k] = T3(it(GOODS[k] || CROPS[k], 'name')); for (const k in LIVESTOCK) live[k] = [T3(it(LIVESTOCK[k], 'name')), T3(it(LIVESTOCK[k], 'label') || '')];
    return { dims, tools, crops, live, liveKeys: Object.keys(LIVESTOCK.cowFarm), v: GAME_VERSION };
  });
  fs.writeFileSync(__dirname + '/catalog3-dims.json', JSON.stringify(r.dims)); fs.mkdirSync('/tmp/cat', { recursive: true });
  fs.writeFileSync('/tmp/cat/names.json', JSON.stringify(r, null, 1)); console.log(Object.keys(r.tools).length, r.v, r.liveKeys.join());
  await b.close();
})();
