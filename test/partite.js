// ---------- Come giocano i beta tester (01/01/2027, richiesta dell'utente) ----------
// La pagina test/index.html aggiunge questo file al gioco SOLO per chi entra con una password personale e ha detto di sì (window.SV_BETA =
// { url, p }). Ogni 5 secondi guarda la partita (edifici nuovi e demoliti, soldi, abitanti, tutorial, sblocchi...), ne tiene un riassunto e un
// diario, e li manda alla tabella Google (tools/beta-tester.gs, azioni 'partita' e 'citta'). Non tocca il gioco: legge e basta, e ogni
// funzione avvolta chiama sempre quella vera. Se qui dentro qualcosa si rompe, il gioco va avanti lo stesso.
// La partita si riconosce da game.sv (id, secondi giocati, conti), che viaggia dentro il salvataggio (serializeGame / loadGame).
// Con window.SV_VEDI = { url, id, k } (pulsante "Apri la città" della pagina Come giocano) apre invece la città di un beta tester: lì non si
// manda e non si salva niente.
(function () {
  'use strict';
  if (typeof game !== 'object' || typeof serializeGame !== 'function') return;
  const prova = f => { try { return f(); } catch (e) { return undefined; } };
  const posta = (url, o, breve) => fetch(url, { method: 'POST', body: JSON.stringify(o), credentials: 'omit', keepalive: !!breve }).then(r => r.json());
  const zip = async t => { const b = new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); };
  const unzip = z => new Response(new Blob([Uint8Array.from(atob(z), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();

  // ---------- guardare la città di un beta tester ----------
  const V = window.SV_VEDI;
  if (V) {
    window.__noAutosave = true;
    const nota = t => { let e = document.getElementById('sv-vedi'); if (!e) { e = document.createElement('div'); e.id = 'sv-vedi'; e.style.cssText = 'position:fixed;left:50%;top:calc(var(--top-h,60px) + 8px);transform:translateX(-50%);z-index:99999;padding:7px 14px;border:2px solid #111;border-radius:8px;background:#ffd23f;color:#111;font:700 14px/1.3 system-ui,sans-serif;pointer-events:none;text-align:center;max-width:92vw'; document.body.appendChild(e); } e.textContent = t; };
    nota('Apro la città…');
    posta(V.url, { a: 'vedi', k: V.k, id: V.id }).then(async r => {
      if (!r.ok) return nota('Questa città non c\'è più.');
      const d = JSON.parse((await unzip(r.z)).replace(/[<>]/g, ''));   // nomi scritti da altri: mai codice nella pagina
      delete d.tut; delete d.sv;
      const e = { id: 'vedi', name: r.nome, data: d }, vera = readSaves;
      readSaves = () => [e]; let ok; try { ok = loadGame('vedi'); } finally { readSaves = vera; }
      if (!ok) return nota('Questa città non si apre (è di un\'altra versione).');
      game.saveId = null; game.autoId = null; game.started = true; game.speed = 0; enterGame(); if (typeof refreshSpeed === 'function') refreshSpeed();
      nota('Città di ' + r.chi + ' · in pausa, niente si salva da solo');
    }).catch(() => nota('Non riesco ad aprire la città: ricarica la pagina.'));
    return;
  }

  const B = window.SV_BETA; if (!B) return;
  const OGNI = 5, TAPPE = [10, 50, 100, 300, 800, 2000, 5000], MAX_DIARIO = 320;
  const it = (o, k, alt) => (o && (o['_it_' + k] || o[k])) || alt;
  const nomeStrum = k => it(typeof TOOL_INFO === 'object' && TOOL_INFO[k], 'label', null) || it(BUILDINGS[k], 'name', k), nomeEd = k => nomeStrum(k).replace(/\s*\(\d+\s*[x×]\s*\d+\)/, '');   // in italiano, come nella barra
  const piu = (o, k, n) => { o[k] = (o[k] || 0) + (n || 1); };
  let S = null, noti = null, prima = null, spento = false, ultimoTocco = Date.now(), tocco = false, t0 = performance.now(), daMandare = 20, inviando = false, vecchia = false, citta = null, cittaT = 0, cittaFatta = '', fuori = false;

  // ---------- la partita (dentro il salvataggio) e la sessione (da quando si è aperta) ----------
  const nuova = () => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), ini: new Date().toISOString(), t: 0, att: 0, n: 0, max: 0, pr: {} });
  const buona = v => v && typeof v === 'object' && typeof v.id === 'string' && v.pr && typeof v.t === 'number';
  { const f = newGame; newGame = function () { chiudi(); const r = f.apply(this, arguments); game.sv = null; vecchia = false; return r; }; }
  { const f = serializeGame; serializeGame = function () { const d = f.apply(this, arguments); prova(() => { if (game.sv) { d.sv = game.sv; citta = d; } }); return d; }; }
  { const f = loadGame; loadGame = function (id) { chiudi(); const v = prova(() => readSaves().find(s => s.id === id).data.sv), r = f.apply(this, arguments); if (r) { game.sv = buona(v) ? JSON.parse(JSON.stringify(v)) : null; vecchia = !game.sv; } return r; }; }

  function inizia() {   // partita nuova o caricata (vecchia = salvata senza game.sv: gli edifici che ci sono già non contano come costruiti adesso)
    const P = game.sv || (game.sv = nuova()); P.n++; if (vecchia) P.vec = 1;
    S = { id: P.id, k: Date.now().toString(36), d: [], c: {}, dm: {}, msg: {}, win: {}, err: {}, vel: [0, 0, 0, 0], fps: [], t: 0 };
    noti = new Map(); for (const b of game.buildings.values()) if (P.n > 1 || vecchia || b.free || b.kind === 'pylon') noti.set(b.id, b.kind);   // (i tralicci della mappa nuova ci sono già)
    prima = null; citta = null; cittaFatta = ''; cittaT = 0; daMandare = Math.min(daMandare, 60);
    nota(P.n === 1 ? 'i' : 'r', P.n > 1 ? 'Partita ripresa' : vecchia ? 'Città cominciata prima di questi dati' : 'Partita nuova');
  }
  // diario: [secondi giocati, tipo, cosa, quanti]; le stesse cose di fila entro un minuto si sommano
  function nota(tipo, cosa, n) {
    const D = S.d, t = Math.round(game.sv.t);
    if (n) for (let i = D.length - 1; i >= 0 && i > D.length - 6; i--) { const e = D[i]; if (t - e[0] > 60) break; if (e[1] === tipo && e[2] === cosa) { e[3] += n; return; } }
    D.push(n ? [t, tipo, cosa, n] : [t, tipo, cosa]);
    if (D.length > MAX_DIARIO) D.splice(20, 1);   // i primi passi restano sempre
  }

  // ---------- quello che succede: messaggi, finestre, errori ----------
  const italiano = new Map();   // il messaggio arriva già tradotto: si ritrova la frase italiana nel dizionario
  function inItaliano(m) {
    const k = m.replace(/[\d.,]+/g, 'N'); if (italiano.has(k)) return italiano.get(k);
    let out = k; const D = typeof LANG === 'string' && LANG !== 'it' && typeof DICT === 'object' && DICT[LANG];
    if (D) for (const a in D) { if (typeof D[a] !== 'string' || D[a].length < 4) continue; const pz = D[a].split(/\{\w+\}/); if (!pz[0] && pz.length > 1 && pz.join('').length < 8) continue; let i = 0, ok = true; for (let j = 0; j < pz.length && ok; j++) { const q = m.toLowerCase().indexOf(pz[j].toLowerCase(), i); if (q < 0 || (!j && q)) ok = false; i = q + pz[j].length; } if (ok && (i === m.length || !pz[pz.length - 1])) { out = a.replace(/\{\w+\}/g, '…').replace(/<[^>]+>/g, ''); break; } }
    if (italiano.size < 400) italiano.set(k, out); return out;
  }
  if (typeof toast === 'function') { const f = toast; toast = function (m, ms, kind) { if (S && kind !== 'ok') prova(() => { const k = inItaliano(String(m)).slice(0, 110); if (S.msg[k] || Object.keys(S.msg).length < 40) piu(S.msg, k); }); return f.apply(this, arguments); }; }
  const finestra = (f, n) => function () { if (S) prova(() => piu(S.win, n)); return f.apply(this, arguments); };
  if (typeof openStats === 'function') openStats = finestra(openStats, 'Produzione');
  if (typeof openProgress === 'function') openProgress = finestra(openProgress, 'Progressi');
  if (typeof openManual === 'function') openManual = finestra(openManual, 'Manuale');
  if (typeof openOrders === 'function') openOrders = finestra(openOrders, 'Ordini');
  if (typeof openGoals === 'function') openGoals = finestra(openGoals, 'Obiettivi');
  if (typeof openLaws === 'function') openLaws = finestra(openLaws, 'Ordinanze');
  if (typeof setMapView === 'function') setMapView = finestra(setMapView, 'Mappe a colori');
  if (typeof openBusLines === 'function') openBusLines = finestra(openBusLines, 'Linee dei bus');
  if (typeof openDepot === 'function') openDepot = finestra(openDepot, 'Deposito dei treni');
  if (typeof openBuildingPanel === 'function') openBuildingPanel = finestra(openBuildingPanel, 'Pannello di un edificio');
  const errore = m => { if (S) prova(() => { m = String(m).slice(0, 220); if (S.err[m] || Object.keys(S.err).length < 8) piu(S.err, m); }); };
  addEventListener('error', e => { if (e.message) errore(e.message + (e.lineno ? ' (' + e.lineno + ':' + e.colno + ')' : '')); });
  addEventListener('unhandledrejection', e => errore((e.reason && e.reason.message) || e.reason));
  for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(ev, e => { ultimoTocco = Date.now(); if (ev === 'touchstart') tocco = true; }, { passive: true, capture: true });

  // ---------- ogni 5 secondi ----------
  function giro() {
    const ora = performance.now(), dt = Math.min(12, (ora - t0) / 1000); t0 = ora;
    if (spento || !game.started || !game.map || !game.buildings) return;
    if (!S || !game.sv || game.sv.id !== S.id) inizia();
    const P = game.sv, menu = typeof menuIsOpen === 'function' && menuIsOpen();
    if (document.visibilityState === 'visible' && !menu) {
      P.t += dt; S.t += dt; if (Date.now() - ultimoTocco < 60000) P.att += dt;
      const v = game.speed == null ? 1 : game.speed; S.vel[v === 0 ? 0 : v === 1 ? 1 : v === 2 ? 2 : 3] += dt;
      if (S.t - (S.fpsT || 0) > 45) { S.fpsT = S.t; misura(); }
    }
    edifici(P); stato(P);
    daMandare -= dt; if (daMandare <= 0) manda();
  }
  function edifici(P) {
    const vivi = new Set();
    for (const b of game.buildings.values()) {
      vivi.add(b.id); if (noti.has(b.id)) continue;
      noti.set(b.id, b.kind); const n = nomeEd(b.kind); nota('+', n, 1); piu(S.c, n);
      const tappa = typeof isHome === 'function' && isHome(b) ? 'casa' : b.kind === 'waterWell' || b.kind === 'waterPlant' ? 'acqua' : b.kind === 'sewage' ? 'scarico' : b.kind === 'substation' || (typeof POWER === 'object' && POWER[b.kind]) ? 'corrente' : b.kind === 'farm' ? 'fattoria' : typeof SHOPS === 'object' && SHOPS[b.kind] ? 'negozio' : typeof RECIPES === 'object' && RECIPES[b.kind] ? 'fabbrica' : null;
      if (tappa && !P.pr[tappa]) P.pr[tappa] = Math.max(1, Math.round(P.t));
    }
    if (noti.size > vivi.size) for (const [id, k] of noti) if (!vivi.has(id)) { noti.delete(id); const n = nomeEd(k); nota('-', n, 1); piu(S.dm, n); }
  }
  function stato(P) {
    const G = game.goals || {}, U = game.unlocked, T = game.tut, E = game.events && game.events.cur, Q = game.protest, pop = game.population || 0;
    const o = { str: (game.roads || 0), bin: (game.rails || 0), U: U ? new Set(U) : null, liv: G.level == null ? -1 : G.level, ob: (G.claimed || []).slice(), tut: T ? Object.keys(T.done || {}) : [], tutA: typeof tutorialIsOpen === 'function' && tutorialIsOpen(), ev: E ? E.kind + (E.n || E.id || '') : '', evK: E && E.kind, pro: Q && Q.state === 'active' ? Q.cause : '', rosso: game.money < 0, mode: game.freePeople ? 1 : 0 };
    P.max = Math.max(P.max || 0, pop);
    for (const n of TAPPE) if (pop >= n && !P.pr['p' + n]) { P.pr['p' + n] = Math.max(1, Math.round(P.t)); if (prima || !vecchia) nota('p', n + ' abitanti'); }
    const a = prima; prima = o; if (!a) return;
    if (o.str > a.str) { nota('+', 'Strade (tratti)', o.str - a.str); piu(S.c, 'Strade (tratti)', o.str - a.str); } else if (o.str < a.str) nota('-', 'Strade (tratti)', a.str - o.str);
    if (o.bin > a.bin) { nota('+', 'Binari e vie pedonali (tratti)', o.bin - a.bin); piu(S.c, 'Binari e vie pedonali (tratti)', o.bin - a.bin); }
    if (o.U) for (const u of o.U) if (!a.U || !a.U.has(u)) { const x = UNLOCKS.find(q => q.id === u); nota('s', (x && (it(x, 'name') || (x.tools && nomeStrum(x.tools[0])))) || u); }
    if (!o.U && a.U) nota('s', 'Tutto (codice segreto)');
    if (o.liv > a.liv && o.liv > 0) nota('l', prova(() => it(CITY_LEVELS[o.liv], 'name')) || 'livello ' + o.liv);
    for (const g of o.ob) if (!a.ob.includes(g)) nota('o', prova(() => it(GOALS.find(q => q.id === g), 'name')) || g);
    for (const s of o.tut) if (!a.tut.includes(s)) nota('t', prova(() => TUT_STEPS.find(q => q.id === s).title) || s);
    if (o.tutA !== a.tutA) nota('t', o.tutA ? 'Tutorial aperto' : 'Tutorial chiuso');
    if (o.ev && o.ev !== a.ev) nota('e', { quake: 'Terremoto', flood: 'Alluvione', blackout: 'Blackout', drought: 'Siccità', epidemic: 'Epidemia' }[o.evK] || o.evK);
    if (o.pro && o.pro !== a.pro) nota('e', 'Manifestazione: ' + (prova(() => PROTEST_CAUSES[o.pro].name) || o.pro));
    if (o.rosso !== a.rosso) nota('e', o.rosso ? 'Fondi sotto zero' : 'Fondi di nuovo sopra zero');
  }
  function misura() {   // fotogrammi al secondo per 2 secondi, ogni 45
    let n = 0; const a = performance.now(), f = () => { n++; const d = performance.now() - a; if (d < 2000) requestAnimationFrame(f); else if (document.visibilityState === 'visible' && d < 4000) { S.fps.push(Math.round(n * 1000 / d)); if (S.fps.length > 60) S.fps.shift(); } }; requestAnimationFrame(f);
  }

  // ---------- il riassunto che parte ----------
  function dispositivo() {
    const u = navigator.userAgent, s = /iPad|Macintosh.*Mobile/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? 'iPad' : /iPhone/.test(u) ? 'iPhone' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : /Linux|CrOS/.test(u) ? 'Linux' : 'altro';
    const b = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /SamsungBrowser/.test(u) ? 'Samsung' : /Firefox|FxiOS/.test(u) ? 'Firefox' : /Chrome|CriOS/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : 'altro';
    return { tipo: /iPhone|Android/.test(s) || s === 'iPad' ? 'Telefono' : 'PC', nome: s + ' · ' + b, sch: innerWidth + '×' + innerHeight };
  }
  function mappa() {   // la città dall'alto, un punto per tile
    const N = game.size, M = game.map; let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const b of game.buildings.values()) { if (b.free || b.kind === 'pylon') continue; x0 = Math.min(x0, b.ax); y0 = Math.min(y0, b.ay); x1 = Math.max(x1, b.ax + 3); y1 = Math.max(y1, b.ay + 3); }
    if (x1 < x0) return '';
    const m = 7; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(N - 1, x1 + m); y1 = Math.min(N - 1, y1 + m);
    const L = Math.max(40, Math.max(x1 - x0, y1 - y0) + 1), p = Math.ceil(L / 130), w = Math.ceil((x1 - x0 + 1) / p), h = Math.ceil((y1 - y0 + 1) / p), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const c = cv.getContext('2d'), TERRA = ['#4a9fd8', '#e8d59a', '#7cc46a', '#4d9a4a', '#a8a39a', '#f2f5f7'];
    const GR = { homes: '#e8553d', bus: '#4a6fd0', trains: '#4a6fd0', water: '#2f6fb8', energy: '#2f6fb8', power: '#2f6fb8', farm: '#f0b429' };
    const colore = b => GR[BUILDINGS[b.kind] && BUILDINGS[b.kind].group] || (typeof isHome === 'function' && isHome(b) ? GR.homes : (typeof PARKS === 'object' && PARKS[b.kind]) ? '#1f7a3a' : (typeof SHOPS === 'object' && SHOPS[b.kind]) || (typeof LEISURE === 'object' && LEISURE[b.kind]) ? '#9a4fd8' : (typeof RECIPES === 'object' && RECIPES[b.kind]) || (typeof NATURE === 'object' && NATURE[b.kind]) || (typeof WAREHOUSE_CATS === 'object' && WAREHOUSE_CATS[b.kind]) || b.kind === 'farm' ? '#f0b429' : '#2f6fb8');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let t = M[y0 + y * p] && M[y0 + y * p][x0 + x * p]; if (!t) continue;
      if (p > 1) for (let j = 0; j < p; j++) for (let i = 0; i < p; i++) { const q = M[y0 + y * p + j] && M[y0 + y * p + j][x0 + x * p + i]; if (q && (q.building || (q.path && !t.building))) t = q; }
      c.fillStyle = t.building ? colore(t.building) : t.path || t.bridge ? '#3b3f4f' : t.field ? '#d9b65a' : TERRA[t.type] || '#7cc46a'; c.fillRect(x, y, 1, 1);
    }
    const u = cv.toDataURL('image/png'); return u.length < 26000 ? u : '';
  }
  function stati() {   // cosa manca agli edifici adesso, e cosa pesa di più sulla felicità
    const st = {}, sad = {}; let gente = 0;
    for (const b of game.buildings.values()) {
      const s = prova(() => buildingStatus(b)); if (s) piu(st, it({ n: typeof STATUS_TITLE === 'object' && STATUS_TITLE[s] }, 'n', s));
      if (b.happyWhy && b.residents > 0) { gente += b.residents; for (const k in b.happyWhy) { const v = +b.happyWhy[k]; if (v < 0) piu(sad, k, v * b.residents); } }
    }
    return { st, sad: gente ? Object.entries(sad).map(([k, v]) => [(typeof HAPPY_LABELS === 'object' && HAPPY_LABELS[k]) || k, Math.round(v / gente * 10) / 10]).filter(x => x[1] <= -1).sort((a, b) => a[1] - b[1]).slice(0, 5) : [] };
  }
  function riassunto() {
    const P = game.sv, D = dispositivo(), H = (game.hist && game.hist.pts) || [], passo = Math.max(1, Math.ceil(H.length / 70)), base = typeof TUT_STEPS === 'object' ? TUT_STEPS.filter(s => s.ch && s.ch !== 'guide') : [], fatti = game.tut ? Object.keys(game.tut.done || {}) : [], X = stati(), ora = {};
    let case_ = 0, quanti = 0; for (const b of game.buildings.values()) { if (b.free) continue; quanti++; piu(ora, nomeEd(b.kind)); if (prova(() => isHome(b))) case_++; }
    const passoT = game.tut && game.tut.s !== 'intro' && base.find(s => s.id === game.tut.s), fps = S.fps.slice().sort((a, b) => a - b), r = Math.round;
    return {
      s: { nome: String(prova(() => currentSaveName()) || 'Città ' + game.seed).slice(0, 60), ini: P.ini, vec: P.vec, t: r(P.t), att: r(P.att), n: P.n, pop: game.population || 0, max: P.max, soldi: game.mode === 'free' ? null : r(game.money), fel: game.happy == null ? null : r(game.happy), edif: quanti, case: case_, strade: game.roads || 0,
        liv: prova(() => it(CITY_LEVELS[Math.max(0, game.goals ? game.goals.level : 0)], 'name')) || '', sbl: game.unlocked ? game.unlocked.size : null, ob: game.goals && game.goals.claimed ? game.goals.claimed.length : 0, modo: { easy: 'Facile', normal: 'Normale', hard: 'Difficile', free: 'Libera' }[game.mode || 'normal'] || game.mode, dim: game.size, trucchi: game.freePeople ? 1 : 0,
        guad: H.length ? H[H.length - 1][4] : 0, tutF: base.filter(s => fatti.includes(s.id)).length, tutT: base.length, tutP: passoT ? passoT.title : '', lin: typeof LANG === 'string' ? LANG : '', ver: typeof GAME_VERSION === 'string' ? GAME_VERSION : '', tipo: D.tipo, disp: D.nome, sch: D.sch, tocco: tocco ? 1 : 0, fps: fps.length ? fps[fps.length >> 1] : null, fpsMin: fps.length ? fps[0] : null },
      q: { c: S.c, dm: S.dm, msg: S.msg, win: S.win, err: S.err, vel: S.vel.map(r), pr: P.pr, st: X.st, sad: X.sad },
      d: { d: S.d, h: H.filter((q, i) => i % passo === 0 || i === H.length - 1).map(q => [q[0], q[1], q[2]]), hs: ((game.hist && game.hist.step) || 1) * passo, ora, map: prova(mappa) || '' }
    };
  }
  let elencoMandato = false;
  function corpo() {
    const o = Object.assign({ a: 'partita', p: B.p, id: game.sv.id, k: S.k }, riassunto());
    if (!elencoMandato) o.el = Object.keys(BUILDINGS).filter(k => typeof groupOf !== 'function' || prova(() => groupOf(k)) || (BUILDINGS[k].apark)).map(nomeEd).filter((x, i, a) => a.indexOf(x) === i);   // tutto quello che si può costruire: per dire cosa non costruisce nessuno
    return o;
  }
  function manda() {
    daMandare = 150; if (inviando || spento || !S || !game.sv || game.sv.t < 15) return;
    inviando = true; const o = prova(corpo); if (!o) { inviando = false; return; }
    posta(B.url, o).then(r => { if (r.ok) elencoMandato = true; else if (r.errore === 'no' || r.errore === 'password') spento = true; if (r.ok) return mandaCitta(); }).catch(() => { daMandare = 60; }).then(() => { inviando = false; });
  }
  // la città intera (la stessa cosa che finisce nel salvataggio), al massimo ogni 4 minuti: così si può aprire e guardare
  async function mandaCitta(subito) {
    if (spento || !game.sv || !game.buildings.size || (!subito && game.sv.t - cittaT < 240 && cittaT)) return;
    const d = citta && citta.sv === game.sv ? citta : serializeGame(); citta = null;
    const id = game.sv.id, t = JSON.stringify(d), firma = d.buildings.length + ':' + d.paths.length + ':' + (d.hist ? d.hist.p.length : 0); if (firma === cittaFatta) return;
    cittaT = game.sv.t || 1; const z = await zip(t); if (z.length > 480000) return;
    const r = await posta(B.url, { a: 'citta', p: B.p, id, z }, z.length < 30000); if (r.ok) cittaFatta = firma;
  }
  // si cambia città (mappa nuova o Carica): prima parte quello che si sa di quella che si lascia
  function chiudi() { if (S && game.started && game.sv && game.sv.id === S.id && game.sv.t >= 15 && !spento) prova(() => { giro(); posta(B.url, corpo()).catch(() => {}); }); }
  // quando si chiude o si cambia app: il riassunto parte subito (keepalive: arriva anche a pagina chiusa, fino a 64 KB)
  function esce() {
    if (fuori || spento || !S || !game.started || !game.sv || game.sv.t < 15) return; fuori = true;
    prova(() => { giro(); const t = JSON.stringify(corpo()); if ('keepalive' in Request.prototype && t.length < 30000) fetch(B.url, { method: 'POST', body: t, credentials: 'omit', keepalive: true }).catch(() => {}); else if (navigator.sendBeacon) navigator.sendBeacon(B.url, t); daMandare = 150; });
    mandaCitta(true).catch(() => {});
  }
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') esce(); else { fuori = false; t0 = performance.now(); } });
  addEventListener('pagehide', esce);
  setInterval(() => prova(giro), OGNI * 1000);
  window.SV_PARTITE = { giro, manda, riassunto, mandaCitta, stato: () => ({ S, sv: game.sv, spento, daMandare }) };   // per le prove
})();
