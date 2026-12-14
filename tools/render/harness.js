// Harness comune: apre il gioco vero (city-builder) e prepara gli aiuti SC per costruire scene
const { chromium } = require('playwright');
const GAME = 'file:///home/claude/city-builder/index.html';
async function openGame(W, H, dpr = 1) {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: dpr });
  p.on('pageerror', e => console.log('ERR', e.message));
  p.on('console', m => { if (m.type() === 'log') console.log('LOG', m.text()); });
  await p.addInitScript(() => { localStorage.setItem('citybuilder.lang', 'es'); localStorage.setItem('citybuilder.tutorial', 'off'); });
  await p.goto(GAME); await p.waitForTimeout(600);
  await p.evaluate(() => {
    ACCIDENT.maxChance = 0; WATER.required = false; CRIME.minPop = 1e9; FIRE.minPop = 1e9; HEALTH.minPop = 1e9; HEALTH.oldAge = 0;
    newGame(5, 128); game.started = true; closeMenu(); unlockAll(); game.money = 1e9;
    window.oilAt = () => 1; window.groundwaterAt = () => 1;
    const __pn = performance.now.bind(performance); window.FREEZE = t => { performance.now = t == null ? __pn : () => t * 1000; };
    window.__noIcons = true; drawWorkerIcons = () => {};
    for (const id of ['topbar', 'toolbar', 'help', 'toolname', 'toast', 'submenu', 'rotate-btn', 'look-btn', 'panel', 'menu', 'fieldbar', 'subpanel', 'roadask', 'tutorial', 'game-version', 'under-btn']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
    const N = game.size;
    const rnd = (x, y, k) => { const s = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
    window.rnd = rnd;
    window.SC = {
      C: 64,
      reset(type = T.GRASS, elev = 2, trees = 0) {
        clearVehicles();
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          const t = game.map[y][x];
          Object.assign(t, { type, elev, path: null, building: null, bridge: null, field: false, farm: null, main: false, rb: null, pipe: false, tree: false });
          delete t.dir;
          if (trees && type === T.GRASS && rnd(x, y, 1) < trees) t.type = T.FOREST;
        }
        game.pathKeys = new Set(); game.pipes = new Set(); resetBridges(); game.buildings = new Map(); game.fields = 0;
        game.underground = false; game.entries = []; game.fieldMode = null; game.rotation = 0; game.trains = []; 
        game.maxElev = 7; game.pathVer = (game.pathVer || 0) + 1;
      },
      island(x0, y0, x1, y1, elev = 2, type = T.GRASS) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const t = game.map[y][x]; t.type = type; t.elev = elev; } },
      water(x0, y0, x1, y1) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const t = game.map[y][x]; t.type = T.WATER; t.elev = 0; } },
      forest(x0, y0, x1, y1, p = 0.5) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const t = game.map[y][x]; if (!t.building && !t.path && !t.field && t.type === T.GRASS && rnd(x, y, 3) < p) t.type = T.FOREST; } },
      road(kind, x0, y0, x1, y1) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (game.map[y][x].type === T.FOREST) game.map[y][x].type = T.GRASS; useTool(kind, x, y); } },
      line(kind, a, b) { const plan = planRoadLine(kind, a, b); const r = buildRoadLine(plan); if (!r.ok) console.log('line', kind, JSON.stringify(a), r.msg); return r.ok; },
      place(kind, x, y, needRoad = true, rots = [0, 1, 2, 3]) {
        for (const r of rots) {
          game.rotation = r;
          const res = useTool(kind, x, y);
          if (!res || !res.ok) continue;
          const bd = game.map[y][x].building, e = entranceOf(bd);
          if (!needRoad || !e || (game.map[e.ry] && game.map[e.ry][e.rx].path)) return bd;
          useTool('demolish', x, y);
        }
        return null;
      },
      home(kind, x, y, look) {
        for (let d = 0; d < 4; d++) { const D = DIRS[d]; const t = game.map[y + D.dy] && game.map[y + D.dy][x + D.dx]; if (t && t.path) { game.rotation = (d + 2) % 4; break; } }
        if (look != null) { game.lookNext = game.lookNext || {}; game.lookNext[kind] = look; }
        const r = useTool(kind, x, y); if (!r.ok) return null;
        const b = game.map[y][x].building; b.residents = houseCap ? houseCap(b) : 6; return b;
      },
      vehicle(kind, tiles, at, extra) {
        const pts = kind === 'ship' ? shipPoints(tiles) : routePoints(tiles, false);
        const v = spawnVehicle(Object.assign({ kind, tiles, pts, speed: 1, arrive() {}, cancel() {} }, extra || {}));
        v.seg = Math.max(0, Math.min(pts.length - 2, Math.round(pts.length * at))); v.s = 0;
        return v;
      },
      finish() { recount(); game.elecVer = (game.elecVer || 0) + 1; for (let i = 0; i < 6; i++) { animT += 0.1; economyUpdate(0.1); } updateHappiness && updateHappiness(); },
      look(cx, cy, lift, zi) {
        cam.zi = zi; const z = zoomLevel();
        const wx = (cx - cy) * TW / 2, wy = (cx + cy) * TH / 2 - 2 * STEP - lift;
        cam.x = innerWidth / 2 - wx * z; cam.y = innerHeight / 2 - wy * z;
        game.hover = null; game.selected = null; setTool('hand'); requestDraw(); drawFrame();
      },
    };
    // acqua di un colore pieno (per scontornare le isolette): niente increspature né schiuma
    window.MATTE = col => {
      if (!window.__origWater) { window.__origWater = COLORS[T.WATER].slice(); window.__wd = waterDetail; window.__ds = drawStain; window.__al = aline; window.__poly = poly; window.__shadeC = shadeC; }
      if (!col) { if (window.__wt) { waterTone = __wt; shadeC = __sc2; } COLORS[T.WATER] = __origWater.slice(); tintCache.clear(); waterDetail = __wd; drawStain = __ds; aline = __al; poly = __poly; return; }
      COLORS[T.WATER] = [col, col, col]; tintCache.clear();
      // gioco 0.26: l'acqua cambia tono con la profondità e a onde: nella foto per lo scontorno resta del colore pieno
      if (!window.__wt) { window.__wt = waterTone; window.__sc2 = shadeC; }
      waterTone = (x, y, b) => b; shadeC = (h, k) => (h === col ? h : __sc2(h, k));
      let skip = false;
      waterDetail = () => {}; drawStain = () => { skip = true; };
      aline = function () { if (skip) return; return __al.apply(this, arguments); };
      poly = function () { skip = false; return __poly.apply(this, arguments); };
      window.TCACHE_OFF = true; window.BCACHE_OFF = true;
    };
  });
  return { b, p };
}
module.exports = { openGame };
