// Scene del catalogo (vedi catalog3.js). C = centro della mappa; ogni scena restituisce SC.shot(cx, cy, alzata, zoom).
const S = {};
const DIM = require('./catalog3-dims.json');   // larghezza, profondità e altezza di ogni edificio (scritte da catalog3-data.js)
const zoomOf = big => big <= 1 ? 11 : big <= 2 ? 8 : big <= 3 ? 6.6 : big <= 4 ? 5.6 : big <= 6 ? 4.4 : 3.1;
// isoletta standard: edificio (w x h), prato intorno, strada davanti con un'auto, alberi ai lati (mai davanti né dietro al tetto)
const std = (k, o = {}) => {
  const [w, h, ht] = DIM[k], big = Math.max(w, h), z = o.z || zoomOf(big), back = o.coast ? 2 : big <= 1 ? 0 : 1;
  const road = o.road === undefined ? 'road' : o.road;
  return `
  const w = ${w}, h = ${h};
  ${o.coast ? `DEEP = true; SC.sea(C - 1, C - 2, C + w, C - 1); SC.isl(C - 1, C, C + w, C + h);` : `SC.isl(C - 1, C - ${back}, C + w, C + h);`}
  ${road ? `SC.road('${road}', C - 1, C + h, C + w, C + h);` : ''}
  ${o.pre || ''}
  const bd = SC.put('${k}', C, C, ${JSON.stringify(o.rots || null)}, ${o.need !== false && !!road});
  if (bd) { delete bd.build; bd.workers = 99; ${o.set || ''} }
  ${o.trees === false ? '' : `SC.trees([[C + w, C - ${back === 1 ? 1 : 0}], [C - 1, C + ${Math.max(0, h - 1)}]${big > 1 && !o.coast ? ', [C - 1, C - 1]' : ''}${big > 2 && !o.coast ? ', [C + w, C + 1]' : ''}${big > 3 && !o.coast ? ', [C + 2, C - 1], [C + w - 2, C - 1]' : ''}]);`}
  ${o.post || ''}
  ${road === 'road' && o.car !== false ? `const L = []; for (let x = C - 1; x <= C + w; x++) L.push([x, C + h, 0]); SC.vehicle('${o.veh || 'car'}', L, ${o.at || 0.35}, ${o.vx || `{ color: '${o.col || '#d94141'}', model: ${o.model || 0} }`});` : ''}
  SC.finish(); ${o.after || ''}
  return SC.shot(C + w / 2, C + h / 2 + 0.3, ${ht} * 0.45, ${z}${o.hook ? ', ' + o.hook : ''});`;
};
const COAST = ['port', 'waterPlant', 'sewage', 'fishery', 'ferryTerminal', 'hydroPlant'];
const COL = ['#d94141', '#3f6fd9', '#e8c23a', '#f2f2f2', '#3fa34d', '#8a4fd1'];
let n = 0;
for (const k in DIM) { if (k === 'apartments' || k === 'oilPlatform' || (/^ap[A-Z]/.test(k))) continue; n++; S[k] = std(k, { coast: COAST.includes(k), col: COL[n % 6], model: n % 3 }); }
Object.assign(S, {
  officeTower: std('officeTower', { z: 5.2, col: '#f2f2f2' }), telecomTower: std('telecomTower', { z: 5.6 }), hotel: std('hotel', { z: 7 }), radioMast: std('radioMast', { z: 9 }),
  police: std('police', { veh: 'police', vx: `{ color: '#f4f4f4' }` }), policeSmall: std('policeSmall', { veh: 'police', vx: `{ color: '#f4f4f4' }` }), fireStation: std('fireStation', { veh: 'fire' }), fireSmall: std('fireSmall', { veh: 'fire' }),
  hospital: std('hospital', { veh: 'ambulance' }), clinic: std('clinic', { veh: 'ambulance' }), taxiDepot: std('taxiDepot', { veh: 'taxi' }), busStop: std('busStop', { veh: 'bus', at: 0.4 }), busDepot: std('busDepot', { veh: 'bus' }),
  landfill: std('landfill', { veh: 'garbage', set: 'bd.fill = 0.5;' }), incinerator: std('incinerator', { veh: 'garbage' }), recycling: std('recycling', { veh: 'garbage' }),
  forestry: std('forestry', { post: `SC.trees([[C, C - 1], [C + 1, C - 1], [C + w, C + 1]]);` }),
  tramStop: std('tramStop', { road: 'tram', car: false, hook: `c => drawTrainLine(c, C + 0.2, C + 1.5, 2, 1, ['tram'], {})` }),
  trainStation: std('trainStation', { road: 'rail', car: false, need: true, hook: `c => drawTrainLine(c, C + 2.2, C + 2.5, 2, 1, ['diesel', 'coach', 'coach'], {})` }),
  oilPlatform: `SC.sea(C - 1, C - 1, C + 2, C + 2); const bd = SC.put('oilPlatform', C, C, [0], false); if (bd) delete bd.build; SC.finish(); return SC.shot(C + 1, C + 1, 24, 8);`,
});
for (const a of ['cowFarm', 'chickenFarm', 'pigFarm', 'sheepFarm']) S['an_' + a] = std('livestock', { set: `bd.animal = '${a}'; bd.level = 3;`, col: '#f2f2f2' });
S.livestock = S.an_cowFarm;
// colture: un blocco di campo pieno (la fattoria sta fuori dall'isoletta, non si vede)
for (const c of ['wheat', 'carrot', 'potato', 'corn', 'tomato', 'cabbage', 'cotton', 'grapes']) S['cr_' + c] = `
  for (let y = C - 7; y <= C - 2; y++) for (let x = C - 7; x <= C + 3; x++) { game.map[y][x].type = T.GRASS; game.map[y][x].elev = 2; }
  SC.isl(C - 1, C - 1, C + 1, C + 1); const f = SC.put('farm', C - 3, C - 4, [0], false); enterFieldMode(f);
  for (let y = C - 1; y <= C + 1; y++) for (let x = C - 1; x <= C + 1; x++) useTool('field', x, y); exitFieldMode(); f.crop = '${c}'; f.growth = 0.95; SC.finish(); f.growth = ${c === 'potato' ? 0.6 : 0.95};
  for (let x = C - 7; x <= C + 3; x++) for (let y = C - 3; y <= C - 2; y++) if (!game.map[y][x].building) game.map[y][x].elev = 0;
  return SC.shot(C + 0.5, C + 0.5, 6, 9.5);`;
// parco divertimenti: la giostra con il vialetto davanti (l'ingresso sta fuori dall'isoletta)
for (const k in DIM) if (/^ap[A-Z]/.test(k)) { const [w, h, ht] = DIM[k], big = Math.max(w, h), back = big <= 1 ? 0 : 1; S[k] = `
  const w = ${w}, h = ${h}; for (let y = C - 6; y <= C - 3; y++) for (let x = C - 2; x <= C + 6; x++) { game.map[y][x].type = T.GRASS; game.map[y][x].elev = 2; }
  SC.isl(C - 1, C - ${back}, C + w, C + h); const e = SC.put('amusePark', C, C - 5, [0], false); game.parkEdit = e.id;
  for (let x = C - 1; x <= C + w; x++) useTool('apPath', x, C + h);
  game.rotation = 0; const r = useTool('${k}', C, C); if (!r.ok) console.log('noplace', '${k}', r.msg); const bd = game.map[C][C].building; if (bd) delete bd.build; e.open = true;
  SC.trees([[C + w, C - ${back}]${big > 1 ? ', [C - 1, C - 1], [C - 1, C + h - 1]' : ''}]); SC.finish(); game.parkEdit = null;
  return SC.shot(C + w / 2, C + h / 2 + 0.3, ${ht} * 0.45, ${big <= 1 ? 11 : big <= 2 ? 8 : big <= 3 ? 6.6 : 5});`; }
// fattoria con i campi di grano intorno
S.farm = `SC.isl(C - 1, C - 2, C + 4, C + 2); SC.road('road', C - 1, C + 2, C + 4, C + 2); const f = SC.put('farm', C, C); enterFieldMode(f); for (let y = C - 2; y <= C + 1; y++) for (let x = C - 1; x <= C + 4; x++) if (y < C || x > C + 1) useTool('field', x, y); exitFieldMode();
  f.crop = 'wheat'; const L = []; for (let x = C - 1; x <= C + 4; x++) L.push([x, C + 2, 0]); SC.vehicle('van', L, 0.35, { farm: true, good: 'wheat', load: 10 }); SC.finish(); f.growth = 0.95; return SC.shot(C + 2, C + 0.5, 14, 5.2);`;
// tubi sotto terra: la vista del sottosuolo del gioco (tasto U)
S.pipe = `SC.isl(C - 2, C - 2, C + 2, C + 2); SC.road('road', C - 2, C, C + 2, C); for (const [x, y] of [[C - 2, C - 1], [C, C - 1], [C + 1, C - 1], [C - 1, C + 1], [C + 1, C + 1]]) SC.home('house', x, y, x & 3); SC.place('waterWell', C + 2, C - 1, false);
  for (let y = C - 2; y <= C - 1; y++) useTool('pipe', C - 1, y); for (let y = C + 1; y <= C + 2; y++) useTool('pipe', C, y); SC.finish(); const A = SC.shot(C + 0.5, C + 0.5, 8, 6.4); const m = document.createElement('canvas'); m.width = ctx.canvas.width; m.height = ctx.canvas.height; const g = m.getContext('2d'); g.drawImage(ctx.canvas, 0, 0);
  game.underground = true; SC.shot(C + 0.5, C + 0.5, 8, 6.4); g.globalCompositeOperation = 'source-atop'; g.drawImage(ctx.canvas, 0, 0); game.underground = false; return m.toDataURL('image/png');`;
S.amusePark = std('amusePark', { z: 5.6 });
// strade
const line = (y, a, b2) => `(() => { const L = []; for (let x = ${a}; x <= ${b2}; x++) L.push([x, ${y}, 0]); return L; })()`;
S.road = `EXT = new Set([0, 1, 2, 3]); SC.isl(C - 2, C - 2, C + 2, C + 2); SC.road('road', C - 2, C, C + 2, C); SC.road('road', C, C - 2, C, C - 1); SC.road('road', C, C + 1, C, C + 2); SC.trees([[C - 2, C - 2], [C - 1, C - 2], [C + 2, C - 2], [C + 1, C - 1], [C - 2, C + 2], [C - 2, C + 1]]);
  SC.vehicle('car', ${line('C', 'C - 2', 'C + 2')}, 0.2, { color: '#3f6fd9', model: 1 }); SC.vehicle('car', ${line('C', 'C - 2', 'C + 2')}.reverse(), 0.2, { color: '#e8c23a', model: 0 }); SC.finish(); return SC.shot(C + 0.5, C + 0.5, 4, 6);`;
S.oneway = `SC.isl(C - 2, C - 1, C + 2, C + 1); for (let x = C - 2; x <= C + 2; x++) { useTool('oneway', x, C); game.map[C][x].dir = 1; } SC.trees([[C - 2, C - 1], [C, C - 1], [C + 2, C - 1], [C - 1, C + 1]]);
  SC.vehicle('car', ${line('C', 'C - 2', 'C + 2')}, 0.25, { color: '#d94141', model: 0 }); SC.vehicle('van', ${line('C', 'C - 2', 'C + 2')}, 0.7, { stripe: '#3fa34d' }); SC.finish(); return SC.shot(C + 0.5, C + 0.5, 4, 6.6);`;
for (const k of ['avenue', 'motorway']) S[k] = `SC.isl(C - 2, C - 1, C + 2, C + 2); SC.line('${k}', { x: C - 2, y: C + 1 }, { x: C + 2, y: C + 1 }); SC.trees([[C - 2, C - 1], [C - 1, C - 1], [C + 1, C - 1], [C + 2, C - 1], [C, C + 2]]);
  const D = game.map[C + 1][C].dir, L1 = ${line('C + 1', 'C - 2', 'C + 2')}; if (D === 3) L1.reverse(); const y2 = game.map[C][C].path ? C : C + 2, L2 = L1.map(p => [p[0], y2, 0]).reverse();
  for (const [L, at, c, m] of [[L1, 0.25, '#d94141', 0], [L1, 0.7, '#f2f2f2', 1], [L2, 0.2, '#3f6fd9', 2], [L2, 0.6, '#e8c23a', 0]]) SC.vehicle('car', L, at, { color: c, model: m }); SC.finish(); return SC.shot(C + 0.5, C + 1, 4, 6.4);`;
S.dirt = `SC.isl(C - 2, C - 1, C + 2, C + 1); SC.road('dirt', C - 2, C, C + 2, C); SC.trees([[C - 2, C - 1], [C - 1, C - 1], [C + 1, C - 1], [C + 2, C - 1], [C - 2, C + 1]]); SC.vehicle('van', ${line('C', 'C - 2', 'C + 2')}, 0.5, { farm: true, good: 'wheat', load: 10 }); SC.finish(); return SC.shot(C + 0.5, C + 0.5, 4, 6.6);`;
S.footpath = `EXT = new Set([0, 1, 2, 3]); SC.isl(C - 1, C - 1, C + 1, C + 1); SC.road('footpath', C - 1, C, C + 1, C); SC.road('footpath', C, C - 1, C, C + 1); SC.trees([[C - 1, C - 1], [C + 1, C - 1], [C - 1, C + 1]]); useTool('garden', C + 1, C + 1); SC.finish(); return SC.shot(C + 0.5, C + 0.5, 4, 9.5);`;
S.culdesac = `SC.isl(C - 2, C - 1, C + 1, C + 1); SC.road('road', C - 2, C, C, C); const r = useTool('culdesac', C, C); if (!r.ok) console.log('cds', r.msg); SC.home('house', C - 1, C - 1, 1); SC.home('house', C - 2, C - 1, 2); SC.trees([[C + 1, C - 1], [C + 1, C + 1], [C - 2, C + 1]]); EXT = new Set([3]); SC.finish(); return SC.shot(C, C + 0.5, 8, 7.4);`;
S.bridge = `DEEP = true; EXT = new Set([0, 2]); SC.isl(C - 1, C - 2, C + 1, C - 2); SC.sea(C - 1, C - 1, C + 1, C + 1); SC.isl(C - 1, C + 2, C + 1, C + 2); SC.road('road', C, C - 2, C, C - 2); SC.road('road', C, C + 2, C, C + 2);
  const pl = planBridge({ x: C, y: C - 2 }, { x: C, y: C + 2 }, 'road'), r = buildBridge(pl, { free: true }); if (!r.ok) console.log('bridge', JSON.stringify(r)); SC.trees([[C + 1, C - 2], [C - 1, C - 2], [C - 1, C + 2]]); SC.finish(); return SC.shot(C + 0.5, C + 0.5, 8, 7);`;
S.tunnel = `EXT = new Set([0, 2]); SC.isl(C - 2, C - 1, C + 2, C + 3); for (let y = C - 6; y <= C + 1; y++) for (let x = C - 2; x <= C + 2; x++) { const t = game.map[y][x], e = Math.min(2, x - C + 2, C + 2 - x, C + 1 - y); t.elev = 3 + e * 1; t.type = t.elev >= 5 ? T.ROCK : T.FOREST; }
  SC.road('road', C, C + 2, C, C + 3); for (let y = C - 9; y <= C - 7; y++) { game.map[y][C].type = T.GRASS; game.map[y][C].elev = 2; } const pl = planTunnel({ x: C, y: C + 2 }, 0), r = buildBridge(pl, { free: true }); if (!r.ok) console.log('tunnel', JSON.stringify(pl.msg || r));
  SC.trees([[C - 2, C + 2], [C + 2, C + 2]]); SC.vehicle('car', [[C, C + 3, 0], [C, C + 2, 0]], 0.3, { color: '#d94141', model: 0 }); SC.finish(); return SC.shot(C + 0.5, C + 1, 14, 6.4);`;
// binari
S.rail = `SC.isl(C - 2, C - 1, C + 3, C + 1); SC.road('rail', C - 2, C, C + 3, C); SC.trees([[C - 2, C - 1], [C, C - 1], [C + 2, C - 1], [C + 3, C - 1]]); SC.finish(); return SC.shot(C + 1, C + 0.5, 6, 6, c => drawTrainLine(c, C + 2.6, C + 0.5, 2, 1, ['steam', 'hopper', 'boxcar', 'logs'], {}));`;
S.railEl = `SC.isl(C - 2, C - 1, C + 3, C + 1); SC.road('railEl', C - 2, C, C + 3, C); SC.trees([[C - 2, C - 1], [C, C - 1], [C + 2, C - 1], [C + 3, C - 1]]); SC.finish(); return SC.shot(C + 1, C + 0.5, 6, 6, c => drawTrainLine(c, C + 2.8, C + 0.5, 2, 1, ['highspeed', 'coachHs', 'coachHs', 'highspeed'], { 3: { rev: true } }));`;
// mezzi: da vicino, su un pezzetto di strada
const veh = (k, x, at = 0.5) => `SC.isl(C, C - 1, C + 1, C); SC.road('road', C, C, C + 1, C); SC.trees([[C + 1, C - 1]]); useTool('garden', C, C - 1); const L = ${line('C', 'C', 'C + 1')}; const v = SC.vehicle('${k}', L, ${at}, ${x}); SC.finish(); return SC.shot(C + 1, C + 0.2, 6, 17);`;
S.v_car = `SC.isl(C - 1, C - 1, C + 1, C); SC.road('road', C - 1, C, C + 1, C); SC.trees([[C - 1, C - 1], [C + 1, C - 1]]); useTool('garden', C, C - 1); SC.vehicle('car', ${line('C', 'C - 1', 'C + 1')}, 0.45, { color: '#d94141', model: 0 }); SC.vehicle('car', ${line('C', 'C - 1', 'C + 1')}.reverse(), 0.5, { color: '#3f6fd9', model: 1 }); SC.vehicle('car', ${line('C', 'C - 1', 'C + 1')}, 0.95, { color: '#e8c23a', model: 2 }); SC.finish(); return SC.shot(C + 0.5, C + 0.3, 6, 12);`;
S.v_van = veh('van', `{ stripe: '#e07b39', cargo: { flour: 10 } }`); S.v_bus = veh('bus', '{}'); S.v_taxi = veh('taxi', '{}'); S.v_police = veh('police', `{ color: '#f4f4f4' }`); S.v_fire = veh('fire', '{}'); S.v_ambulance = veh('ambulance', '{}'); S.v_garbage = veh('garbage', '{}');
S.v_tram = `SC.isl(C - 1, C - 1, C + 1, C); SC.road('tram', C - 1, C, C + 1, C); SC.trees([[C + 1, C - 1]]); useTool('garden', C - 1, C - 1); SC.finish(); return SC.shot(C + 0.5, C + 0.3, 6, 12, c => drawTrainLine(c, C + 0.5, C + 0.5, 2, 1, ['tram'], {}));`;
S.v_cargo = `SC.sea(C - 1, C - 1, C + 1, C + 1); SC.finish(); return SC.shot(C + 0.5, C + 0.5, 6, 9.5, c => drawShip(c, { kind: 'ship', shipType: 'cargo', hold: 1, pos: { mx: C + 0.5, my: C + 0.5, h: 0 }, pts: [[C + 1, C], [C, C]], seg: 0, id: 1 }));`;
S.v_tanker = `SC.sea(C - 1, C - 1, C + 1, C + 1); SC.finish(); return SC.shot(C + 0.5, C + 0.5, 6, 9.5, c => drawShip(c, { kind: 'ship', shipType: 'tanker', hold: 1, pos: { mx: C + 0.5, my: C + 0.5, h: 0 }, pts: [[C, C], [C + 1, C]], seg: 0, id: 2 }));`;
S.v_ferry = S.v_cargo.replace("'cargo'", "'ferry'");
S.v_plane = `SC.isl(C - 1, C - 1, C + 2, C + 2); SC.trees([[C - 1, C - 1], [C - 1, C], [C + 2, C - 1], [C - 1, C + 2], [C + 2, C], [C + 1, C + 2]]); SC.finish();
  return SC.shot(C + 1, C + 1, 20, 7.4, c => { const T0 = c.getTransform(); const P = { u: 0, v: 0, zt: 0.9, yaw: 0, pitch: 0, roll: 0, moving: true }; agSet(c, C + 1.3, C + 1.3, 2, 0); drawPlaneShadow(c, 'pax', P); agSet(c, C + 1.3, C + 1.3, 2, 0); drawPlane(c, 'pax', P, { lights: true, seed: 1 }); c.setTransform(T0); });`;
module.exports = S;
