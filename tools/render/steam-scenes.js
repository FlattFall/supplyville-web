// Scene dei diorami (gira dentro la pagina del gioco): vedi diorama.js
(() => {
  requestDraw = () => {}; drawWorkerIcons = () => {}; clampCamera = () => {};
  for (const e of document.body.children) if (e.tagName !== 'CANVAS' && e.tagName !== 'SCRIPT') e.style.display = 'none';
  let CARS = [];
  trainDrawList = () => CARS;
  const S0 = { rnd: (x, y, k = 0) => { const s = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); } };
  const FACE = { S: 0, W: 1, N: 2, E: 3 };
  // ---------- mappa piccola
  function start(N, elev) {
    newGame(5, 128); unlockAll(); game.started = true; menuOpen = false; game.money = 1e12; game.speed = 0;
    clearVehicles(); CARS = []; resetBridges(); game.trains = [{ id: 0, depot: -1, stops: [], wagons: [] }]; game.buildings = new Map(); game.tool = 'hand'; game.hover = null; game.selected = null;
    game.map = Array.from({ length: N }, () => Array.from({ length: N }, () => ({ type: T.GRASS, elev, path: null, building: null, bridge: null, field: null, farm: null, main: false, rb: null })));
    game.size = N; game.entries = []; game.mainPath = null; game.pathKeys = new Set(); game.pipes = new Set(); game.metros = new Set(); game.maxElev = 7; game.interchanges = [];
    game.wear = null; game.traffic = null; game.junc = null; game.terrVer = (game.terrVer || 0) + 1; game.pathVer = (game.pathVer || 0) + 1; game.elecVer = (game.elecVer || 0) + 1;
    game.nextId = 1;
  }
  const M = (x, y) => game.map[y] && game.map[y][x];
  const D = {
    put(kind, x, y, face = 'S', o = {}) {
      game.rotation = FACE[face]; const b = newBuilding(kind, x, y); b.rot = FACE[face]; Object.assign(b, o);
      const d = dimsOf(b); for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) { const t = M(x + i, y + j); if (!t) { console.log('fuori', kind, x, y); return b; } if (t.building || t.path) console.log('occupato', kind, x + i, y + j); t.building = b; if (t.type === T.FOREST) t.type = T.GRASS; }
      game.buildings.set(b.id, b); if (isHome(b)) b.residents = 4; b.workers = 99; b.powered = 1; b.watered = 1; return b;
    },
    road(x0, y0, x1, y1, path = 'road', dir) { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) { const t = M(x, y); if (t.path) continue; t.type = t.type === T.WATER ? T.GRASS : t.type; setPath(x, y, path); if (dir != null) t.dir = dir; } },
    rect(x0, y0, x1, y1, f) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (M(x, y)) f(M(x, y), x, y); },
    water(x0, y0, x1, y1) { D.rect(x0, y0, x1, y1, t => { t.type = T.WATER; t.elev = 0; }); },
    trees(x0, y0, x1, y1, p = 1, k = 1) { D.rect(x0, y0, x1, y1, (t, x, y) => { if (!t.building && !t.path && !t.field && t.type === T.GRASS && S0.rnd(x, y, k) < p) t.type = T.FOREST; }); },
    field(farm, x0, y0, x1, y1) { D.rect(x0, y0, x1, y1, t => { if (!t.building && !t.path) { t.field = farm.id; t.field = true; t.farm = farm.id; t.type = T.GRASS; } }); },
    car(kind, tiles, at, extra) { const pts = kind === 'ship' ? shipPoints(tiles) : routePoints(tiles, false); const v = spawnVehicle(Object.assign({ kind, tiles, pts, speed: 1, arrive() {}, cancel() {} }, extra || {})); v.seg = Math.max(0, Math.min(pts.length - 2, Math.floor((pts.length - 1) * at))); v.s = 0; return v; },
    lane(x0, y0, x1, y1) { const o = []; const dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0); let x = x0, y = y0; for (;;) { o.push([x, y, 0]); if (x === x1 && y === y1) break; x += dx; y += dy; } return o; },
    // treno fermo: testa in (x, y) verso d (0 su, 1 +x, 2 +y, 3 -x)
    train(types, mx, my, d, h) { const V = [[0, -1], [1, 0], [0, 1], [-1, 0]][d]; types.forEach((t, k) => { const s = k * (CAR_LEN + CAR_GAP), rev = k > 0 && k === types.length - 1 && LOCOS[t] && LOCOS[t].pair; CARS.push({ kind: 'railcar', type: t, pts: true, rpos: { mx: mx - V[0] * s, my: my - V[1] * s, h, alongU: d % 2 === 1, layer: 0 }, rdir: rev ? (d + 2) & 3 : d, opt: { seed: 7 + k, shadowLen: 0.24, slope: 0, coal: t === 'hopper' } }); }); },
    peds(list) { for (const [x, y, d, look] of list) { const p = newPed([[x, y, M(Math.floor(x), Math.floor(y)).elev, 1, 0], [x + [0, 1, 0, -1][d] * 0.4, y + [-1, 0, 1, 0][d] * 0.4, M(Math.floor(x), Math.floor(y)).elev, 1, 0]]); p.seg = 0; p.s = 0; Object.assign(p, look || {}); peds.push(p); } },
  };
  window.D = D;
  const SCENES = {};
  // ---------- la città delle copertine: centro in fondo, porto a destra, fattoria a sinistra, case davanti, treno sul bordo
  SCENES.town = () => {
    const N = 16, E = 2; start(N, E);
    D.water(12, 0, 15, 5); D.rect(11, 0, 11, 2, t => { t.type = T.SAND; t.elev = 1; });
    D.road(0, 9, 15, 9); D.road(6, 0, 6, 13); D.road(11, 6, 11, 13); D.road(6, 13, 15, 13); D.road(6, 5, 11, 5); D.road(11, 5, 11, 6);
    D.road(0, 15, 15, 15, 'rail');
    // centro
    D.put('officeTower', 3, 6, 'S', { prod: 'telecom' });
    D.put('condoLux', 0, 6, 'S', { look: 0 });
    D.put('officeMid', 3, 3, 'E', { prod: 'finance' }); D.put('officeMid', 0, 3, 'S', {}); D.put('shopHouse', 5, 3, 'E', { look: 4 }); D.put('oilWell', 15, 6, 'S');
    D.put('townHall', 7, 7, 'S'); D.put('cinema', 9, 7, 'S');
    D.put('condoPop', 1, 0, 'S', { look: 1 });
    D.put('apWheel', 7, 3, 'S', { apRun: true }); D.put('apCarousel', 7, 1, 'S', { apRun: true }); D.put('apCandy', 9, 2, 'S');
    D.put('shopHouse', 5, 0, 'E', { look: 1 }); D.put('shopHouse', 5, 1, 'E', { look: 3 }); D.put('shopHouse', 5, 2, 'E', { look: 0 });
    // porto e industria a destra
    D.put('port', 10, 3, 'W'); D.put('factory', 12, 7, 'S'); D.put('textileMill', 14, 7, 'S');
    // case davanti
    const h = [2, 1, 3, 4, 1, 2, 3, 4]; let k = 0;
    for (const x of [7, 8, 9, 10]) { D.put('houseTown', x, 10, 'N', { look: h[k++ % 8] - 1 }); }
    D.put('houseTown', 7, 12, 'S', { look: 0 }); D.put('shopHouse', 8, 12, 'S', { look: 2 }); D.put('houseTown', 9, 12, 'S', { look: 2 }); D.put('shopHouse', 10, 12, 'S', { look: 0 });
    D.put('houseMid', 12, 11, 'S', { look: 1 }); D.put('houseMid', 14, 11, 'S', { look: 2 }); D.put('garden', 12, 10, 'N', { variant: 0 }); D.put('house', 13, 10, 'N'); D.put('garden', 14, 10, 'N', { variant: 3 }); D.put('house', 15, 10, 'N');
    // fattoria a sinistra
    const f = D.put('farm', 4, 10, 'N', { crop: 'wheat', growth: 1 }), f2 = D.put('livestock', 4, 12, 'E', { animal: 'cowFarm', level: 3 });
    D.field(f, 0, 10, 3, 12);
    const f3 = D.put('garden', 5, 14, 'S', { variant: 2 }); f3.kind; const g = { id: 999 };
    D.put('metroStation', 12, 14, 'N');   // l'ingresso della metro: sotto c'è la stazione tagliata (metroHall)
    D.trees(0, 14, 15, 14, 0.8); D.trees(7, 11, 10, 11, 0.7, 2); D.trees(0, 13, 3, 13, 0.6, 3); D.trees(0, 0, 0, 2, 1);  D.trees(12, 6, 15, 6, 0.8, 4); D.trees(7, 0, 10, 1, 0.75, 6);
    // veicoli
    D.car('van', D.lane(6, 13, 6, 0), 0.32, { stripe: '#3fa34d', farm: true, crop: 'wheat', cargo: { wheat: 40 } });
    D.car('van', D.lane(0, 9, 15, 9), 0.5, { stripe: '#e07b39', cargo: { bread: 10 } }); D.car('car', D.lane(15, 9, 0, 9), 0.2, { color: '#d94141', model: 1 }); D.car('bus', D.lane(15, 9, 0, 9), 0.62);
    D.car('car', D.lane(11, 6, 11, 13), 0.4, { color: '#f2c230', model: 0 }); D.car('car', D.lane(6, 13, 15, 13), 0.6, { color: '#3f8fd9', model: 2 }); D.car('van', D.lane(15, 13, 6, 13), 0.45, { stripe: '#3f6fd9', cargo: { flour: 1 } });
    D.train(['steam', 'hopper', 'boxcar', 'container', 'tank', 'logs', 'coachOld'], 11.1, 15.5, 1, E);
    const s = D.car('ship', D.lane(14, 0, 14, 5), 0.42, { shipType: 'cargo', cargo: { bread: 60 } }); s.hold = 5;
    return { N, E };
  };
  // ---------- campagna (isola a sinistra nella libreria)
  SCENES.farmland = () => {
    const N = 12, E = 2; start(N, E);
    D.road(5, 0, 5, 11); D.road(0, 6, 11, 6);
    const w = D.put('farm', 3, 4, 'S', { crop: 'corn', growth: 1 }), a = D.put('farm', 6, 7, 'N', { crop: 'cabbage', growth: 1 }), t = D.put('farm', 3, 7, 'N', { crop: 'tomato', growth: 1 }), v = D.put('farm', 6, 4, 'S', { crop: 'wheat', growth: 1 });
    D.field(w, 0, 3, 2, 5); D.field(a, 6, 9, 11, 10); D.field(a, 8, 7, 11, 8); D.field(t, 0, 7, 2, 10); D.field(t, 3, 9, 4, 10); D.field(v, 8, 2, 11, 5);
    D.put('windPlant', 0, 0, 'S'); D.put('windPlant', 3, 0, 'S'); D.put('livestock', 6, 1, 'W', { animal: 'cowFarm', level: 3 });
    D.trees(0, 0, 11, 2, 0.7, 2); D.trees(0, 11, 11, 11, 0.85, 3); D.trees(6, 3, 7, 3, 1); D.trees(9, 0, 11, 1, 1);
    D.car('van', D.lane(0, 6, 11, 6), 0.6, { stripe: '#3fa34d', farm: true, crop: 'corn', cargo: { corn: 40 } }); D.car('van', D.lane(5, 11, 5, 0), 0.25, { stripe: '#3fa34d', farm: true, crop: 'tomato', cargo: { tomato: 40 } }); D.car('van', D.lane(11, 6, 0, 6), 0.3, { stripe: '#e07b39', cargo: {} });
    return { N, E, under: (c, sides, H) => {} };
  };
  // ---------- costa con l'energia (isola a destra)
  SCENES.coast = () => {
    const N = 12, E = 2; start(N, E);
    D.water(0, 7, 11, 11); D.water(9, 0, 11, 6); D.rect(8, 0, 8, 6, t => { t.type = T.SAND; t.elev = 1; }); D.rect(0, 6, 8, 6, t => { t.type = T.SAND; t.elev = 1; });
    D.road(4, 0, 4, 4); D.road(0, 5, 7, 5); D.road(4, 4, 4, 5);
    D.put('nuclearPlant', 0, 1, 'S'); D.put('solarPlant', 5, 0, 'W'); D.put('solarPlant', 5, 2, 'W'); D.put('oilPlatform', 9, 8, 'S', { oil: 1 });
    D.trees(0, 0, 3, 0, 0.9); D.trees(7, 0, 7, 4, 0.8, 2); D.trees(5, 4, 7, 4, 0.7);
    const s = D.car('ship', D.lane(0, 9, 6, 9), 0.45, { shipType: 'tanker', cargo: { crude: 60 } }); s.hold = 5;
    D.car('car', D.lane(0, 5, 7, 5), 0.5, { color: '#f2c230', model: 1 });
    return { N, E, under: (c, sides, H) => {} };
  };
  // aereo in volo verso destra
  window.renderPlane = Z => {
    const cv = document.createElement('canvas'); cv.width = 130 * Z; cv.height = 90 * Z; const c = cv.getContext('2d'); DETAIL = true; FINE = true;
    c.scale(Z, Z); c.translate(65, 50); agSet(c, 0, 0, 0, 0); const a = iso(0, 0, 0, 0, 0); c.translate(-a[0], -a[1]);
    drawPlane(c, 'pax', { u: 0, v: 0, zt: 6 * 0, yaw: -0.98, pitch: 0.1, roll: -0.12 }, { gear: 0 });
    return cv.toDataURL('image/png');
  };
  // ---------- blocco di terra: facce davanti (lato y = N verso sinistra, lato x = N verso destra)
  function earth(c, N, opt = {}) {
    const depth = opt.depth || 92;   // px del mondo sotto quota 0
    const P = (x, y, z) => [(x - y) * TW / 2, (x + y) * TH / 2 - z];
    const poly = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
    const sides = [
      { f: (s, z) => P(s, N, z), tile: s => M(Math.min(N - 1, Math.floor(s)), N - 1), k: 1.0 },      // lato y = N (a sinistra, in luce)
      { f: (s, z) => P(N, s, z), tile: s => M(N - 1, Math.min(N - 1, Math.floor(s))), k: 0.74 },     // lato x = N (a destra, in ombra)
    ];
    const sh = (hex, k) => { const n = parseInt(hex.slice(1), 16); return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.min(255, Math.round(v * k))).join(',') + ')'; };
    const wave = (s, k, a) => a * (Math.sin(s * 1.3 + k) * 0.6 + Math.sin(s * 2.9 + k * 2.1) * 0.4);
    // strati: [quota alta, colore]
    const L = [[0, '#8a5a34'], [-20, '#74482a'], [-44, '#5d3a26'], [-68, '#4b3126']];
    sides.forEach((sd, si) => {
      const K = sd.k, q = 0.125;
      // fondo: strati ondulati
      L.forEach(([z, col], i) => {
        const up = [], dn = [];
        for (let s = 0; s <= N + 1e-6; s += q) { up.push(sd.f(s, i ? z + wave(s, i * 3 + si, 3.2) : 40)); }
        dn.push(sd.f(N, -depth), sd.f(0, -depth));
        if (i === 0) { const top = []; for (let s = 0; s < N; s++) { const t = sd.tile(s + 0.5), e = t.type === T.WATER ? -14 : t.elev * STEP; top.push(sd.f(s, e), sd.f(s + 1, e)); } poly([...top, ...dn], sh(col, K)); }
        else poly([...up, ...dn], sh(col, K));
        if (i) { c.strokeStyle = sh(col, K * 0.8); c.lineWidth = 0.9; c.beginPath(); up.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
      });
      // sassi
      for (let i = 0; i < N * 7; i++) {
        const s = 0.25 + S0.rnd(i, si, 11) * (N - 0.5), z = 6 - S0.rnd(i, si, 12) * (depth - 4), w = 0.05 + S0.rnd(i, si, 13) * 0.13, hh = 1.4 + S0.rnd(i, si, 14) * 2.6, lt = S0.rnd(i, si, 15) > 0.5;
        const t = sd.tile(s); if (t.type === T.WATER && z > -18) continue;
        const base = z > -20 ? '#a87545' : z > -44 ? '#8f6040' : z > -68 ? '#7d5a48' : '#6c5148';
        poly([sd.f(s - w, z), sd.f(s - w * 0.6, z + hh * 0.7), sd.f(s + w * 0.5, z + hh), sd.f(s + w, z + hh * 0.3), sd.f(s + w * 0.5, z - hh * 0.4), sd.f(s - w * 0.7, z - hh * 0.3)], sh(base, K * (lt ? 1.12 : 0.8)));
      }
      // acqua tagliata: fondale di sabbia e acqua trasparente a strisce
      for (let s = 0; s < N; s++) {
        const t = sd.tile(s + 0.5); if (t.type !== T.WATER) continue;
        poly([sd.f(s, 0.4), sd.f(s + 1.01, 0.4), sd.f(s + 1.01, -14), sd.f(s, -14)], sh('#3f8fd6', K * 1.12));
        poly([sd.f(s, -5), sd.f(s + 1.01, -5), sd.f(s + 1.01, -14), sd.f(s, -14)], sh('#2f76bd', K * 1.12));
        poly([sd.f(s, -11), sd.f(s + 1.01, -11), sd.f(s + 1.01, -17), sd.f(s, -17)], sh('#dcb878', K));
        poly([sd.f(s, 0.4), sd.f(s + 1.01, 0.4), sd.f(s + 1.01, -1.2), sd.f(s, -1.2)], sh('#a9dcff', K * 1.1));
      }
      // erba: bordo verde con i denti
      for (let s = 0; s < N; s++) {
        const t = sd.tile(s + 0.5); if (t.type === T.WATER) continue; const e = t.elev * STEP, sand = t.type === T.SAND;
        const g1 = sand ? '#e3c98c' : '#4ea23f', g2 = sand ? '#cfae6c' : '#3a8433';
        const pts = [sd.f(s, e + 0.3), sd.f(s + 1.01, e + 0.3)]; for (let i = 8; i >= 0; i--) pts.push(sd.f(s + i / 8 * 1.01, e - 3.6 - (S0.rnd(s * 8 + i, si, 21) * 2.6)));
        poly(pts, sh(g2, K)); poly([sd.f(s, e + 0.3), sd.f(s + 1.01, e + 0.3), sd.f(s + 1.01, e - 2.2), sd.f(s, e - 2.2)], sh(g1, K));
      }
    });
    if (opt.extra) opt.extra(c, sides, { poly, sh, P, depth });
    // spigolo davanti chiaro
    c.strokeStyle = 'rgba(255,220,170,.28)'; c.lineWidth = 1; c.beginPath(); const a = P(N, N, M(N - 1, N - 1).elev * STEP), b = P(N, N, -depth); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  }
  // Stazione della metro tagliata (rifatta il 27/12: la galleria scura con tre vagoni bianchi "non si capiva"): una sala chiara
  // in vera profondità: davanti la banchina con la gente, dietro il treno rosso e bianco con il muso, in fondo il muro coi
  // manifesti, appeso il cartello M METRO; a destra la scala mobile che sale all'ingresso con la M (metroStation in superficie, scena town: x 12-13, y 14).
  // Coordinate: u = px lungo il bordo (16 per casella), v = px sotto quota 0, d = caselle verso l'interno.
  function metroHall(c, N) {
    const hw = TW / 2, hh = TH / 2, q = (u, v, d = 0) => [u - (N - d) * hw, u * hh / hw + (N - d) * hh + v];
    const pg = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => { const a = q(...p); i ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1]); }); c.closePath(); c.fill(); };
    const on = (d, f) => { c.save(); const o = q(0, 0, d); c.transform(1, hh / hw, 0, 1, o[0], o[1]); f(); c.restore(); };   // disegna in piano su una parete parallela al taglio
    const R = (x, y, w, h, col, r = 0) => { c.fillStyle = col; c.beginPath(); r ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fill(); };
    const RED = '#dc3b34', RED2 = '#b32a26', U0 = 12, U1 = 246, V0 = 15, V1 = 77, PF = 68;   // sala; PF = piano della banchina
    const sc = { u0: 172, v0: PF, u1: 233, v1: -7 }, stp = v => sc.u0 + (sc.v0 - v) / (sc.v0 - sc.v1) * (sc.u1 - sc.u0);   // scala mobile
    const hole = () => { c.beginPath(); c.roundRect(U0, V0, U1 - U0, V1 - V0, 4); c.moveTo(stp(V0 + 25), V0 + 2); c.lineTo(stp(-7 + 25), -7); c.lineTo(sc.u1 + 2, -7); c.lineTo(stp(V0) + 2, V0 + 2); c.closePath(); };
    // bordo di cemento attorno al buco
    on(0, () => { hole(); c.lineJoin = 'round'; c.strokeStyle = '#8f887b'; c.lineWidth = 6.4; c.stroke(); c.strokeStyle = '#d9d3c7'; c.lineWidth = 4.6; c.stroke(); });
    c.save(); on(0, hole); { const o = q(0, 0, 0); c.save(); c.transform(1, hh / hw, 0, 1, o[0], o[1]); hole(); c.restore(); } c.clip('nonzero');
    // ---- muro in fondo: piastrelle chiare, fascia rossa con METRO, manifesti
    const DB = 1.95;
    on(DB, () => {
      R(-60, 10, 340, 80, '#f3ecdc'); c.strokeStyle = 'rgba(150,130,100,.22)'; c.lineWidth = 0.35; c.beginPath(); for (let x = -40; x < 260; x += 5) { c.moveTo(x, 10); c.lineTo(x, 76); } for (let y = 31; y < 76; y += 4) { c.moveTo(-60, y); c.lineTo(270, y); } c.stroke();
      R(-60, 32.5, 340, 10.6, RED); R(-60, 31.6, 340, 0.9, '#fff'); R(-60, 43.1, 340, 0.9, '#fff');
      for (const [x, a, b] of [[166, '#2f78d8', '#ffd23f'], [188, '#2fa84f', '#fff'], [210, '#f2a81e', '#7a2a5a']]) { R(x - 0.8, 48.2, 15.6, 20.6, '#5b6472', 0.6); R(x, 49, 14, 19, a); c.fillStyle = b; c.beginPath(); c.arc(x + 7, 56, 3.4, 0, 7); c.fill(); R(x + 2.4, 62, 9.2, 1.4, b); R(x + 3.6, 64.6, 6.8, 1.2, b); }
    });
    on(0, () => { const g = c.createLinearGradient(0, -8, 0, V0 + 6); g.addColorStop(0, '#dff4ff'); g.addColorStop(1, '#f3ecdc'); c.fillStyle = g; c.beginPath(); c.moveTo(stp(V0 + 27), V0 + 2); c.lineTo(stp(-9 + 27), -9); c.lineTo(sc.u1 + 6, -9); c.lineTo(stp(V0) + 6, V0 + 2); c.closePath(); c.fill(); });
    // ---- parete di sinistra (guarda a destra) con la bocca della galleria da cui esce il treno
    pg([[U0, V0 - 4, 0], [U0, V0 - 4, DB], [U0, V1, DB], [U0, V1, 0]], '#dccfb4');
    pg([[U0, 34, 0], [U0, 34, DB], [U0, 42, DB], [U0, 42, 0]], RED2);
    { const pt = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI; pt.push([U0, 47 - Math.sin(t) * 9, 1.43 - Math.cos(t) * 0.56]); } pg([[U0, V1, 0.87], ...pt, [U0, V1, 1.99]], '#8d8678'); const p2 = pt.map(([a, v, d]) => [a, v + 1.4, 1.43 + (d - 1.43) * 0.87]); pg([[U0, V1, 0.94], ...p2, [U0, V1, 1.92]], '#1d1e2a'); }
    // ---- binari
    pg([[U0, 75, 0.9], [U1 + 40, 75, 0.9], [U1 + 40, 75, DB], [U0, 75, DB]], '#5a5663');
    for (let u = U0 + 2; u < U1 + 30; u += 5) pg([[u, 75, 0.98], [u + 2, 75, 0.98], [u + 2, 75, 1.86], [u, 75, 1.86]], '#46414e');
    for (const d of [1.12, 1.68]) { pg([[U0, 74.4, d], [U1 + 40, 74.4, d], [U1 + 40, 74.4, d + 0.07], [U0, 74.4, d + 0.07]], '#d7dbe2'); }
    // ---- treno: 3 vagoni, fianco (d = D0), tetto e muso
    const D0 = 0.98, D1 = 1.84, T0 = 45, T1 = 69, L = 45, X0 = U0 + 2, XE = X0 + 3 * (L + 1.6) - 1.6;
    { const g0 = q(XE + 2, 62, 1.4), g = c.createLinearGradient(g0[0], g0[1], g0[0] + 62, g0[1] + 31); g.addColorStop(0, 'rgba(255,240,170,.75)'); g.addColorStop(1, 'rgba(255,240,170,0)'); pg([[XE, 63, 1.05], [XE + 64, 75, 0.85], [XE + 64, 75, DB], [XE, 60, 1.8]], g); }   // luce dei fari
    for (let k = 0; k < 3; k++) {
      const x = X0 + k * (L + 1.6), last = k === 2, x1 = x + L;
      if (!last) pg([[x1 - 1, T0 + 2, D0 + 0.1], [x1 + 3, T0 + 2, D0 + 0.1], [x1 + 3, T1 - 1, D0 + 0.1], [x1 - 1, T1 - 1, D0 + 0.1]], '#2a2c38');   // soffietto
      pg([[x, T0, D0], [x1, T0, D0], [x1, T0, D1], [x, T0, D1]], '#c4cad5'); pg([[x, T0, D0], [x1, T0, D0], [x1, T0, D0 + 0.13], [x, T0, D0 + 0.13]], '#e6e9ef');   // tetto
      for (const a of [9, 27]) { pg([[x + a, T0 - 1.6, D0 + 0.28], [x + a + 10, T0 - 1.6, D0 + 0.28], [x + a + 10, T0 - 1.6, D0 + 0.66], [x + a, T0 - 1.6, D0 + 0.66]], '#aab2c0'); pg([[x + a, T0 - 1.6, D0 + 0.28], [x + a + 10, T0 - 1.6, D0 + 0.28], [x + a + 10, T0, D0 + 0.28], [x + a, T0, D0 + 0.28]], '#8d95a5'); }
      on(D0, () => {
        R(x + 1.5, T1 - 1.5, L - 3, 5, '#2a2c38'); for (const a of [7, 13, L - 14, L - 8]) { c.fillStyle = '#4b4f60'; c.beginPath(); c.arc(x + a, 73, 2.1, 0, 7); c.fill(); }
        c.fillStyle = '#f7f8fb'; c.beginPath(); c.roundRect(x, T0, L, T1 - T0, [1.6, last ? 0 : 1.6, 1, 1]); c.fill();
        R(x, T1 - 7.4, L, 4.6, RED); R(x, T1 - 2.4, L, 2.4, '#c9ced8'); R(x, T0 + 1.2, L, 1.5, RED);
        // finestrini illuminati con i passeggeri
        for (const [a, w] of [[2.4, 7.4], [18.6, 7.8], [34.8, last ? 5.4 : 7.8]]) { R(x + a, T0 + 4.6, w, 9, '#2c3a50', 1.2); R(x + a + 0.6, T0 + 5.2, w - 1.2, 7.8, '#ffe9a8', 0.8); c.fillStyle = '#6b4a3a'; for (let i = 0; i < 2; i++) { const px = x + a + w * (0.32 + i * 0.38), hc = ['#7a4b32', '#2e2a34', '#c98a3a', '#5a3524'][(k * 3 + i + (a | 0)) % 4], bc = ['#3f78d0', '#3a9a58', '#a84fb0', '#e07b39'][(k + i * 2 + (a | 0)) % 4]; c.fillStyle = bc; c.beginPath(); c.roundRect(px - 1.7, T0 + 10, 3.4, 3, 1); c.fill(); c.fillStyle = '#f0c29b'; c.beginPath(); c.arc(px, T0 + 8.6, 1.35, 0, 7); c.fill(); c.fillStyle = hc; c.beginPath(); c.arc(px, T0 + 8.2, 1.4, Math.PI, 0); c.fill(); } }
        // porte doppie: quelle del vagone in mezzo sono aperte
        for (const a of [10.8, 27.4]) { const open = k === 1; R(x + a, T0 + 3.6, 7, T1 - T0 - 4.6, '#2c3a50', 0.8);
          if (open) { R(x + a + 1.1, T0 + 4.4, 4.8, T1 - T0 - 5.4, '#ffe08a'); R(x + a + 0.3, T0 + 4.4, 1.2, T1 - T0 - 5.4, RED2); R(x + a + 5.5, T0 + 4.4, 1.2, T1 - T0 - 5.4, RED2); }
          else for (const o of [0.4, 3.65]) { R(x + a + o, T0 + 4.2, 2.95, T1 - T0 - 5.4, RED); R(x + a + o + 0.6, T0 + 5.4, 1.75, 7, '#bfe3f5'); } }
      });
    }
    // muso (guarda a destra): rosso con il parabrezza scuro, i fari e il numero della linea
    const F = (d0, d1, v0, v1, col, u = XE) => pg([[u, v0, D0 + (D1 - D0) * d0], [u, v0, D0 + (D1 - D0) * d1], [u, v1, D0 + (D1 - D0) * d1], [u, v1, D0 + (D1 - D0) * d0]], col);
    F(0.03, 0.97, T1 - 1, T1 + 4, '#23252f'); F(0, 1, T0, T1, RED2); F(0, 1, T0 + 14, T1 - 6, RED); F(0.07, 0.93, T0 + 4.2, T0 + 13.4, '#1c2636'); F(0.12, 0.5, T0 + 5, T0 + 9, '#6fb7dc'); F(0.28, 0.72, T0 + 0.8, T0 + 3.6, '#ffd23f'); F(0, 1, T1 - 5, T1 - 3.4, '#fff');
    for (const a of [0.08, 0.7]) { F(a, a + 0.22, T0 + 15.4, T0 + 18.4, '#fff8d8'); const p = q(XE, T0 + 17, D0 + (D1 - D0) * (a + 0.11)), g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], 7); g.addColorStop(0, 'rgba(255,248,200,.95)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.fillRect(p[0] - 7, p[1] - 7, 14, 14); }
    // ---- banchina: piano chiaro, riga gialla, fronte tagliato
    pg([[U0 - 2, PF, 0], [U1 + 14, PF, 0], [U1 + 14, PF, 0.93], [U0 - 2, PF, 0.93]], '#c6cbd4');
    for (let u = U0; u < U1; u += 8) pg([[u, PF, 0], [u + 0.5, PF, 0], [u + 0.5, PF, 0.93], [u, PF, 0.93]], 'rgba(90,100,120,.28)'); pg([[U0, PF, 0.45], [U1 + 10, PF, 0.45], [U1 + 10, PF, 0.48], [U0, PF, 0.48]], 'rgba(90,100,120,.28)');
    pg([[U0 - 2, PF, 0.74], [U1 + 14, PF, 0.74], [U1 + 14, PF, 0.86], [U0 - 2, PF, 0.86]], '#ffd23f');
    on(0, () => { R(U0 - 2, PF, U1 - U0 + 4, 12, '#9aa1ae'); R(U0 - 2, PF, U1 - U0 + 4, 1.4, '#e8ebf0'); R(U0 - 2, PF + 3.4, U1 - U0 + 4, 2.4, RED); });
    // ---- gente
    const SK = ['#f3c6a0', '#d99a6c', '#8a5a3c', '#f0b990'];
    const man = (u, d, sh, pa, ha, o = {}) => { const [x, y0] = q(u, o.v == null ? PF : o.v, d), y = y0, k = o.k || 1; c.save(); c.translate(x, y); c.scale(k, k);
      if (o.v == null) { c.fillStyle = 'rgba(30,35,50,.28)'; c.beginPath(); c.ellipse(0.6, 0, 3.2, 1.3, 0, 0, 7); c.fill(); }
      R(-1.7, -4.6, 1.5, 4.6, pa, 0.4); R(0.2, -4.6, 1.5, 4.6, pa, 0.4); R(-2.3, -9.8, 4.6, 5.8, sh, 1.3); R(-3, -9.3, 1.2, 4.2, sh, 0.6); R(1.8, -9.3, 1.2, 4.2, sh, 0.6);
      c.fillStyle = SK[(u | 0) % 4]; c.beginPath(); c.arc(0, -11.9, 2.1, 0, 7); c.fill(); c.fillStyle = ha; c.beginPath(); c.arc(0, -12.4, 2.2, Math.PI * 0.95, Math.PI * 2.05); c.fill();
      if (o.bag) R(2.4, -5.8, 2.6, 2.8, o.bag, 0.5); if (o.case) { R(3, -4.4, 3, 4.2, o.case, 0.5); R(4.2, -7, 0.6, 2.8, '#555'); } c.restore(); };
    man(28, 0.42, '#3f78d0', '#2b3040', '#5a3524'); man(37, 0.6, '#e6a23a', '#3b4a6b', '#2e2a34', { bag: '#b0413a' }); man(58, 0.3, '#3a9a58', '#4a3b33', '#c98a3a');
    man(76, 0.62, '#a84fb0', '#2b3040', '#2e2a34', { bag: '#3d7f8c' }); man(92, 0.62, '#f2f2f2', '#33507a', '#7a4b32'); man(104, 0.28, '#dd5a4a', '#2b3040', '#e0c060', { case: '#2f78d8' });
    man(126, 0.5, '#2f9aa0', '#5b4632', '#2e2a34'); man(143, 0.34, '#4a5fd0', '#2b3040', '#8a5230', { bag: '#d8b13a' });
    // distributore dei biglietti
    pg([[206, PF - 16, 0.35], [215, PF - 16, 0.35], [215, PF - 16, 0.65], [206, PF - 16, 0.65]], '#e8564e'); pg([[215, PF - 16, 0.35], [215, PF - 16, 0.65], [215, PF, 0.65], [215, PF, 0.35]], '#8e1f1c');
    on(0.35, () => { R(206, PF - 16, 9, 16, RED); R(207.2, PF - 14.4, 6.6, 5.4, '#bfe9ff', 0.5); R(207.2, PF - 7.4, 3, 1.4, '#ffd23f'); R(211, PF - 7.4, 2.8, 3.4, '#5b1714'); });
    man(222, 0.4, '#5fa8e0', '#4a3b33', '#2e2a34');
    // ---- scala mobile: dalla banchina all'uscita, con la gente che sale
    const E0 = 0.1, E1 = 0.42;
    { const p = q(sc.u1 - 6, -4, 0.2), g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], 34); g.addColorStop(0, 'rgba(190,232,255,.95)'); g.addColorStop(1, 'rgba(190,232,255,0)'); c.fillStyle = g; c.fillRect(p[0] - 36, p[1] - 36, 72, 72); }   // luce del giorno
    pg([[sc.u0 - 1, PF, E1], [sc.u1, sc.v1, E1], [sc.u1, sc.v1 - 7, E1], [sc.u0 - 3, PF - 7, E1]], 'rgba(160,215,240,.55)');   // vetro dietro
    pg([[sc.u0 + 2, PF, E0], [sc.u1 + 6, sc.v1, E0], [sc.u1 + 6, sc.v1 + 7, E0], [sc.u0 + 10, PF, E0]], '#5c6475');   // trave sotto
    const ST = 15; for (let i = 0; i < ST; i++) { const a = i / ST, b = (i + 1) / ST, ua = sc.u0 + (sc.u1 - sc.u0) * a, ub = sc.u0 + (sc.u1 - sc.u0) * b, va = PF + (sc.v1 - PF) * b; pg([[ua, va, E0], [ub + 1, va, E0], [ub + 1, va, E1], [ua, va, E1]], '#dfe3ea'); pg([[ua, va, E0], [ub + 1, va, E0], [ub + 1, va + 6, E0], [ua, va + 6, E0]], '#79829a'); pg([[ua, va, E0], [ub + 1, va, E0], [ub + 1, va + 0.7, E0], [ua, va + 0.7, E0]], '#ffd23f'); }
    const up = (t, ...a) => man(sc.u0 + (sc.u1 - sc.u0) * t, 0.26, a[0], a[1], a[2], { v: PF + (sc.v1 - PF) * t - 1.5, k: 0.95, bag: a[3] });
    up(0.62, '#3f78d0', '#2b3040', '#c98a3a', '#b0413a'); up(0.28, '#d86a9a', '#4a3b33', '#5a3524');
    pg([[sc.u0 - 1, PF, E0], [sc.u1, sc.v1, E0], [sc.u1, sc.v1 - 6.4, E0], [sc.u0 - 3, PF - 6.4, E0]], 'rgba(190,232,250,.34)'); { c.strokeStyle = '#23252f'; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); const a = q(sc.u0 - 3, PF - 6.4, E0), b = q(sc.u1 + 1, sc.v1 - 6.4, E0); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    // ---- soffitto: ombra leggera e lampade
    on(0, () => { const g = c.createLinearGradient(0, V0, 0, V0 + 9); g.addColorStop(0, 'rgba(60,40,30,.42)'); g.addColorStop(1, 'rgba(60,40,30,0)'); R(U0, V0, stp(V0 + 25) - U0, 9, g); for (const u of [18, 54, 128, 164]) { R(u, V0 + 0.4, 15, 1.8, '#fffbe6', 0.9); const h = c.createLinearGradient(0, V0 + 2, 0, V0 + 15); h.addColorStop(0, 'rgba(255,248,210,.22)'); h.addColorStop(1, 'rgba(255,248,210,0)'); c.fillStyle = h; c.beginPath(); c.moveTo(u, V0 + 2); c.lineTo(u + 15, V0 + 2); c.lineTo(u + 20, V0 + 15); c.lineTo(u - 5, V0 + 15); c.closePath(); c.fill(); } });
    // ---- cartello appeso: M METRO
    on(0.3, () => { const x = 72, y = V0 + 5.4, w = 50, h = 11.6; for (const a of [8, w - 9]) R(x + a, V0 - 6, 1.1, 14, '#5b6472');
      R(x - 0.9, y - 0.9, w + 1.8, h + 1.8, '#7c1d1a', 2.4); R(x, y, w, h, RED, 1.8); R(x + 1.6, y + 1.5, 8.6, 8.6, '#fff', 1.5); c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = RED; c.font = '900 8px Arial, sans-serif'; c.fillText('M', x + 5.9, y + 6.2); c.fillStyle = '#fff'; c.font = '900 9.6px Arial, sans-serif'; c.fillText('METRO', x + 30, y + 6.3, 37); });
    c.restore();
  }
  // sottosuolo del gioco: tubi dell'acqua, cavo, galleria della metro col treno
  function under(c, sides, H) {
    const { poly, sh } = H;
    const [A, B] = sides, N = game.size;
    const pipe = (sd, pts, w, col) => { for (const [k, ww] of [[0.55, w + 1.6], [1, w], [1.35, w * 0.3]]) { c.strokeStyle = sh(col, sd.k * k); c.lineWidth = ww; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); pts.forEach((p, i) => { const q = sd.f(p[0], p[1] + (k > 1 ? w * 0.22 : 0)); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.stroke(); } };
    // tubi dell'acqua: dietro la stazione della metro
    pipe(A, [[0, -1], [N, -1]], 3.4, '#4aa8e8');
    metroHall(c, N);
    // tubi dell'acqua e cavi
    pipe(B, [[N, -1], [12.4, -1], [12.4, -24], [8.6, -24], [8.6, -9], [7.2, -9]], 3.4, '#4aa8e8');
    // pepite di minerale e una sacca di petrolio (lato destro)
    const blob = (sd, s, z, rs, rz, col) => { const p = []; for (let i = 0; i < 26; i++) { const t = i / 26 * Math.PI * 2, r = 1 + 0.12 * Math.sin(t * 3 + s) + 0.07 * Math.sin(t * 5); p.push(sd.f(s + Math.cos(t) * rs * r, z + Math.sin(t) * rz * r)); } poly(p, col); };
    blob(B, 7.6, -62, 2.6, 13, sh('#2a2030', 0.9)); blob(B, 7.6, -63, 2.3, 11, '#17131f'); blob(B, 6.9, -56, 0.8, 2.2, 'rgba(150,130,190,.45)'); pipe(B, [[6.5, 12], [6.5, -56]], 1.8, '#a9b3c2');
    for (let i = 0; i < 9; i++) { const s = 1.2 + S0.rnd(i, 3, 31) * 3.6, z = -40 - S0.rnd(i, 3, 32) * 36; blob(B, s, z, 0.24, 2.7, sh('#e8a13a', 0.95)); blob(B, s - 0.05, z + 0.8, 0.12, 1.2, '#ffd98a'); }
  }
  window.renderDiorama = (name, Z) => {
    if (name === 'plane') return renderPlane(Z);
    if (!SCENES[name]) return null;
    const info = SCENES[name](), N = info.N, depth = info.depth || 92;
    recount(); game.junc = null; for (const f of [buildElecNets]) { try { f(); } catch (e) {} }
    try { game.junc = junctionData(); } catch (e) { console.log('junc', e.message); }
    ZOOMS[2] = Z; cam.zi = 2;
    const up = 200, W = Math.ceil((N * TW + 40) * Z), H = Math.ceil((N * TH + up + depth + 20) * Z);
    const cv = ctx.canvas; cv.width = W; cv.height = H; view.w = W; view.h = H; cam.x = Math.round(W / 2); cam.y = Math.round(up * Z);
    let first = true; const fr = ctx.fillRect.bind(ctx);
    ctx.fillRect = (x, y, w, h) => { if (first) { first = false; ctx.clearRect(0, 0, W, H); return; } fr(x, y, w, h); };
    try { drawFrame(); } finally { delete ctx.fillRect; }
    ctx.setTransform(Z, 0, 0, Z, cam.x, cam.y); earth(ctx, N, { depth, extra: info.under || under }); ctx.setTransform(1, 0, 0, 1, 0, 0);
    // taglio
    const d = ctx.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(cv, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
    window.__dio = { w: o.width, h: o.height, ox: cam.x - x0, oy: cam.y - y0, z: Z };
    return o.toDataURL('image/png');
  };
})();
