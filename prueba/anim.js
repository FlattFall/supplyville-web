// Animazioni della pagina (rifatte il 27/12/2026: "deve essere super fluida"). Si carica DOPO site.js.
// REGOLA: niente calcoli a ogni fotogramma. Tutto quello che si muove è un'animazione di solo transform/opacity consegnata
// una volta al browser (Web Animations): la muove la scheda grafica e il processore resta libero anche sui telefoni lenti.
//  - quello che dipende dallo scorrimento (tuffo, fondo della città, barra in alto) usa ViewTimeline/ScrollTimeline; dove non
//    ci sono (browser vecchi) la stessa animazione si sposta a mano con currentTime, da un solo ascoltatore di scroll
//  - quello che non si vede è in pausa (SV.onView)
const SV = window.SV = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // cb(si vede?) quando un elemento entra o esce dallo schermo
  const onView = (el, cb, opt) => { let was = null; new IntersectionObserver(es => { const v = es[es.length - 1].isIntersecting; if (v !== was) { was = v; cb(v); } }, opt || {}).observe(el); };
  // animazione legata allo scorrimento: da 0 (la sezione tocca il bordo alto) a 1 (finisce la sezione)
  const VT = 'ViewTimeline' in window && 'ScrollTimeline' in window && 'rangeStart' in Animation.prototype,   // (senza rangeStart il tuffo sarebbe sfasato: si usa l'altra strada)
    TL = new Map(), AN = new Map(), old = [];
  const scrub = (subject, el, frames) => {
    if (calm || !el) return;
    if (VT) {
      if (!TL.has(subject)) { TL.set(subject, new ViewTimeline({ subject, axis: 'block' })); AN.set(subject, []);
        // lontano dallo schermo si staccano (se no il browser le aggiorna a ogni passo dello scorrimento), prima di tornarci si riattaccano
        onView(subject, v => AN.get(subject).forEach(a => (v ? a.playState === 'idle' && a.play() : a.cancel())), { rootMargin: '60% 0px' }); }
      AN.get(subject).push(el.animate(frames, { timeline: TL.get(subject), rangeStart: 'contain 0%', rangeEnd: 'contain 100%', fill: 'both' })); return AN.get(subject).at(-1); }
    const a = el.animate(frames, { duration: 1000, fill: 'both' }); a.pause(); old.push([subject, a, -1]); return a;
  };
  // CARICARE SOLO QUELLO CHE SERVE: soon(elemento, cosa fare, px prima). All'apertura si scarica solo la copertina; il resto
  // parte dal primo gesto (o dopo 6 secondi) e solo quando ci si avvicina, così anche con poca linea si vede subito
  const armed = new Promise(ok => { const ev = ['scroll', 'touchstart', 'wheel', 'keydown', 'pointerdown'], go = () => { ev.forEach(e => removeEventListener(e, go)); ok(); };
    if (scrollY > 40 || location.hash) return ok(); ev.forEach(e => addEventListener(e, go, { passive: true })); addEventListener('load', () => setTimeout(go, 6000), { once: true }); });
  const soon = (el, cb, m = 1800) => el && armed.then(() => new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); cb(el); } }, { rootMargin: m + 'px 0px' }).observe(el));
  const fill = i => { const p = i.closest('picture'); if (p) p.querySelectorAll('source[data-srcset]').forEach(s => { s.srcset = s.dataset.srcset; }); if (i.dataset.srcset) i.srcset = i.dataset.srcset; if (i.dataset.src) i.src = i.dataset.src; if (i.dataset.href) i.setAttribute('href', i.dataset.href); };
  document.querySelectorAll('[data-src], [data-href]').forEach(i => soon(i.closest('.sf-bg') ? i.closest('.skyfall') : i.closest('.lap-wrap') || i, () => fill(i), +i.dataset.m || 1800));   // il fondo della città è dentro un riquadro fermo: si guarda la sezione
  document.querySelectorAll('.play2, .foot2').forEach(e => soon(e, () => e.classList.add('vic'), 1500));
  let tick = false;
  const place = () => { tick = false; const h = innerHeight, R = new Map();
    for (const o of old) { if (!R.has(o[0])) R.set(o[0], o[0].getBoundingClientRect()); }
    for (const o of old) { const r = R.get(o[0]), p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - h))); if (p !== o[2]) { o[2] = p; o[1].currentTime = p * 999.9; } } };
  const start = () => { if (!old.length) return; addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(place); } }, { passive: true }); addEventListener('resize', place); place(); };
  // un oggetto che percorre una strada (path SVG): il percorso diventa 14 tappe di transform; unit(x, y) → 'x, y' in css
  const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const along = (el, d, unit, ms, phase) => {
    pathEl.setAttribute('d', d); const L = pathEl.getTotalLength(), N = 14, fr = [];
    for (let i = 0; i <= N; i++) { const q = pathEl.getPointAtLength(L * i / N), o = i / N; fr.push({ transform: `translate(${unit(q.x, q.y)})`, opacity: o < 0.1 || o > 0.93 ? 0 : 1, offset: o }); }
    const a = el.animate(fr, { duration: ms, iterations: Infinity }); a.currentTime = ms * phase; return a;
  };
  return { calm, onView, scrub, start, along, soon, VT };
})();

(() => {
  const { calm, onView, scrub } = SV;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lang = () => document.documentElement.lang || 'es';
  const onLang = f => $$('.langs button').forEach(b => b.addEventListener('click', () => setTimeout(f)));
  const small = innerWidth <= 760;

  // barra di avanzamento
  const bar = document.createElement('div'); bar.className = 'progress'; document.body.appendChild(bar);
  if (SV.VT) bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { timeline: new ScrollTimeline({ source: document.documentElement, axis: 'block' }), fill: 'both' });
  else scrub(document.body, bar, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }]);

  // ---- copertina di Steam a strati e tuffo nella città ----
  const tall = matchMedia('(max-width: 1100px) and (orientation: portrait)').matches;
  const hero = $('.hero2'), pin = $('.hero-pin'), inner = $('.hero2-in');
  const dive = document.createElement('div'); dive.className = 'dive'; dive.setAttribute('aria-hidden', 'true');
  // nuvole e scritta della transizione: quelle della 1.2, all'utente piacevano di più (27/12: via le nuvole piene e il riquadro)
  const CL = [[1, 38, 40, 1.0], [3, 62, 36, 1.3], [2, 42, 62, 0.9], [1, 60, 60, 1.5], [3, 50, 48, 0.7], [2, 30, 52, 1.2], [1, 70, 48, 1.1], [3, 46, 30, 1.4], [2, 56, 70, 1.0]].slice(0, small ? 6 : 9);
  dive.innerHTML = CL.map(([n, x, y]) => `<img src="img/v3/cloud${n}.png" alt="" style="left:${x}%;top:${y}%">`).join('') + '<p class="dive-t"></p><div class="dive-mist"></div>';
  hero.appendChild(dive);
  const WELCOME = { es: 'Bienvenido a tu ciudad', it: 'Benvenuto nella tua città', en: 'Welcome to your city' };
  const setW = () => { $('.dive-t').textContent = WELCOME[lang()] || WELCOME.es; }; setW(); onLang(setW);
  hero.insertAdjacentHTML('beforeend', '<div class="scroll-hint" aria-hidden="true"><i></i></div>');
  requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('boot')));
  {
    const ease = t => t * t * (3 - 2 * t), seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
    // le curve di prima diventano 24 tappe: il browser le percorre da solo mentre si scorre
    const steps = f => Array.from({ length: 25 }, (_, i) => Object.assign({ offset: i / 24 }, f(i / 24)));
    // la città viene avanti fino a riempire lo schermo (e su computer va in centro), le nuvole si aprono, il cielo quasi fermo
    const Z = tall ? 3 : 2.7, k = p => Math.pow(p, 1.7);
    const town = $('.h-town'), all = $('.t-all'), near = $('.t-near'), head = $('.nav').offsetHeight;
    // il punto della città che va in mezzo allo schermo (51%, 47%: la piazza del municipio), misurato sulla pagina
    const dives = () => { const w = town.offsetWidth, dx = hero.clientWidth / 2 - town.offsetLeft - w * .51, dy = (hero.clientHeight + head) / 2 - town.offsetTop - w * 2281 / 2600 * .47;
      const at = p => { const m = ease(seg(p, 0, 0.7)); return { transform: `translate3d(${(dx * m).toFixed(1)}px, ${(dy * m).toFixed(1)}px, 0) scale(${(1 + Z * k(p)).toFixed(4)})` }; };
      return [steps(at), steps(p => ({ ...at(p), opacity: seg(1 + Z * k(p), 1.12, 1.4) }))]; };
    if (!calm) { let f = dives(); const A = scrub(pin, all, f[0]), B = scrub(pin, near, f[1]); let size = hero.clientWidth + 'x' + hero.clientHeight;
      new ResizeObserver(() => { const n = hero.clientWidth + 'x' + hero.clientHeight; if (n === size) return; size = n; f = dives(); A.effect.setKeyframes(f[0]); B.effect.setKeyframes(f[1]); }).observe(hero);
      // il pezzo definito si scarica quando la pagina è già pronta e il telefono non ha altro da fare
      const load = () => { const f = `img/v6/near-${!tall && devicePixelRatio > 1.4 ? 2900 : 2000}.`; near.parentNode.firstElementChild.srcset = f + 'avif?v=3'; near.src = f + 'webp?v=3'; };
      const later = () => (window.requestIdleCallback || (g => setTimeout(g, 400)))(load, { timeout: 1500 }); if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true }); }
    scrub(pin, $('.h-sky'), [{ transform: 'none' }, { transform: 'scale(1.18)' }]);
    scrub(pin, $('.h-back'), steps(p => ({ transform: `scale(${(1 + 1.1 * k(p)).toFixed(4)})`, opacity: 1 - seg(p, 0.35, 0.6) })));
    scrub(pin, $('.h-front'), steps(p => ({ transform: `translate3d(0, ${(26 * ease(seg(p, 0, 0.6))).toFixed(2)}vh, 0) scale(${(1 + 2.2 * k(p)).toFixed(4)})`, opacity: 1 - seg(p, 0.3, 0.6) })));
    scrub(pin, inner, steps(p => { const o = ease(seg(p, 0, 0.3)); return { transform: `translate3d(0, ${(-o * 60).toFixed(1)}px, 0) scale(${(1 + o * 0.35).toFixed(3)})`, opacity: 1 - o, visibility: o >= 1 ? 'hidden' : 'visible' }; }));
    scrub(pin, $('.dive-mist'), steps(p => ({ opacity: ease(seg(p, 0.7, 0.97)) })));
    scrub(pin, $('.scroll-hint i'), [{ opacity: 1, offset: 0 }, { opacity: 0, offset: 0.05 }, { opacity: 0, offset: 1 }]);
    scrub(pin, $('.dive-t'), steps(p => ({ opacity: seg(p, 0.32, 0.5) * (1 - seg(p, 0.62, 0.78)), transform: `translate(-50%, -50%) scale(${(0.85 + seg(p, 0.32, 0.78) * 0.4).toFixed(3)})` })));
    $$('.dive img').forEach((c, i) => { const [, x, y, z] = CL[i];
      scrub(pin, c, steps(p => { const t = seg(p, 0.12 + i * 0.035, 0.7 + i * 0.02), k = Math.pow(t, 1.6);
        return { transform: `translate(-50%, -50%) translate(${((x - 50) * k * 5 * z).toFixed(1)}vw, ${((y - 50) * k * 4 * z).toFixed(1)}vh) scale(${(0.3 + Math.pow(t, 2.4) * 7 * z).toFixed(3)})`, opacity: Math.min(1, t * 4) * (1 - seg(t, 0.75, 1)) }; })); });
  }

  // ---- numeri veri del gioco (data-stats lo scrive tools/render/catalog3_post.py) ----
  const what = $('.what'), nums = (what.dataset.stats || '').split(',').map(Number).filter(Boolean);
  if (nums.length) {
    const L = { es: ['elementos en el juego', 'productos distintos', 'categorías'], it: ['elementi nel gioco', 'prodotti diversi', 'categorie'], en: ['things in the game', 'different products', 'categories'] };
    what.insertAdjacentHTML('beforeend', '<ul class="stats">' + nums.map((n, i) => `<li class="rv rv-pop" style="--d:${i * 120}ms"><b data-n="${n}">0</b><span data-s="${i}"></span></li>`).join('') + '</ul>');
    const setL = () => $$('.stats span').forEach(s => { s.textContent = (L[lang()] || L.es)[s.dataset.s]; }); setL(); onLang(setL);
  }
  const count = el => { const n = +el.dataset.n, t0 = performance.now(), dur = 1400; let last = -1, lt = 0;
    const step = t => { const k = Math.min(1, (t - t0) / dur), v = Math.round(n * (1 - Math.pow(1 - k, 4))); if (v !== last && (k === 1 || t - lt > 55)) { lt = t; el.textContent = last = v; } if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); };

  // ---- fondo della città: fermo sullo schermo, sale piano dal cielo fino al mare mentre si scorre la sezione ----
  const sky = $('.skyfall'), sf = $('.sf-move');
  if (sf) {
    scrub(sky, sf, [{ transform: 'translate3d(0, 50vh, 0)' }, { transform: 'translate3d(0, calc(100vh - 100%), 0)' }]);
    [[1, -46, 70, 0], [3, -34, 95, -40], [2, -22, 120, -75]].forEach(([n, top, dur, delay]) => {
      const c = document.createElement('img'); c.src = `img/v3/cloud${n}.png`; c.alt = ''; c.className = 'cloud'; c.decoding = 'async';
      c.style.cssText = `top:${top}vh;animation-duration:${dur}s;animation-delay:${delay}s;`; sf.appendChild(c); });
  }

  // ---- comparse allo scorrimento (con ritardo a cascata dentro ogni gruppo) ----
  const mark = (sel, cls = '', step = 90, max = 700) => $$(sel).forEach((el, i) => { el.classList.add('rv'); if (cls) el.classList.add(cls); el.style.setProperty('--d', Math.min(i * step, max) + 'ms'); });
  mark('.what-pic', 'rv-l'); mark('.what-text', 'rv-r'); mark('.steps-list li', 'rv-l', 90); mark('.steps-stage', 'rv-r', 0);
  mark('.transport .pxt'); mark('.up-sub'); mark('.tr-stage', '', 0);
  $$('.ptitle, .band .sub, .band .hint, .kicker').forEach(el => el.classList.add('rv'));
  mark('.cx', '', 0); mark('.show', '', 0); mark('.xchain', '', 0);
  mark('.play-copy', 'rv-l'); mark('.play-devices', 'rv-r'); mark('.perks li', '', 70); mark('.foot-in > *', '', 80); mark('.support-box', '', 0); mark('.soc', '', 70); mark('.ct', '', 0);
  $('.what-pic').classList.add('float');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; el.classList.add('in'); io.unobserve(el);
    if (el.matches('.stats li')) count($('b', el));
  }), { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
  $$('.rv, .lap-wrap').forEach(el => io.observe(el));

  // ---- voce del menu della sezione dove si è ----
  $$('.nav .links a[href*="#"]').forEach(a => { const s = $(a.getAttribute('href').replace(/^.*#/, '#')); if (s) onView(s, v => a.classList.toggle('here', v), { rootMargin: '-40% 0px -59% 0px' }); });
  // ---- link interni: se durante il viaggio una sezione sopra ha cambiato altezza, alla fine ci si rimette al punto giusto ----
  document.addEventListener('click', e => {
    const l = e.target.closest && e.target.closest('a[href*="#"]'), id = l && !l.target && l.getAttribute('href').split('#')[1], t = id && document.getElementById(id);
    if (!t || !('onscrollend' in window)) return;
    const stop = () => ['scrollend', 'wheel', 'touchstart', 'keydown'].forEach(n => removeEventListener(n, n === 'scrollend' ? fix : stop));
    const fix = () => { stop(); const d = t.getBoundingClientRect().top - (parseFloat(getComputedStyle(t).scrollMarginTop) || 0); if (Math.abs(d) > 8 && scrollY + innerHeight < document.documentElement.scrollHeight - 4) scrollBy({ top: d, behavior: 'smooth' }); };
    ['scrollend', 'wheel', 'touchstart', 'keydown'].forEach(n => addEventListener(n, n === 'scrollend' ? fix : stop, { passive: true }));
  });
  // aprendo un link diretto (…/#contacto): le sezioni sopra si riempiono dopo e spostano tutto, quindi si resta attaccati alla sezione finché la pagina si assesta o si tocca
  { const t = location.hash && document.getElementById(location.hash.slice(1)), nav = performance.getEntriesByType('navigation')[0];
    if (t && (!nav || nav.type === 'navigate')) {
      let on = true; const fix = () => { if (on && Math.abs(t.getBoundingClientRect().top - 70) > 2) t.scrollIntoView({ behavior: 'instant' }); }, ro = new ResizeObserver(fix), stop = () => { on = false; ro.disconnect(); };
      ro.observe(document.body); ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(n => addEventListener(n, stop, { once: true, passive: true }));
      addEventListener('load', () => { fix(); setTimeout(fix, 900); setTimeout(() => { fix(); stop(); }, 3500); }, { once: true });
    } }
  // ---- le animazioni CSS senza fine stanno ferme quando la sezione non si vede (classe .off, in fondo a explore.css) ----
  $$('body > section, .skyfall > section, .hero-pin, footer').forEach(el => onView(el, v => el.classList.toggle('off', !v), { rootMargin: '80px 0px' }));
  onView($('#catalog'), v => sky && sky.classList.toggle('noclouds', !v));
  SV.start();
})();

// ===== Medios de transporte: i veicoli del gioco vanno e vengono sulla scena =====
// Scena, veicoli, corsie e ancore vengono da tools/render/transport.js (prueba/transport.json). Le corsie sono al centro
// del tile; le auto tengono la destra a 0,18 tile come nel gioco. Ordine dal fondo: ombre degli aerei, strada, fili del
// tram, tram, fili della ferrovia, treni veloci, treni merci, navi, aerei: così pali e fili coprono solo chi sta dietro.
// 27/12: ogni veicolo è UNA animazione lineare da un capo all'altro della corsia (prima 24 transform ricalcolati a ogni fotogramma).
(() => {
  const stage = document.querySelector('.tr-stage'); if (!stage) return;
  const world = stage.querySelector('.tr-world'), calm = SV.calm;
  // s = immagine; lane = corsia; off = di lato in tile (+ = verso il mare); dir = verso; v = tile al secondo; len = lunghezza (tile);
  // ph = posizione di partenza nel giro (0-1); gap = tile vuoti in più nel giro; seq = si alternano sullo stesso binario
  const ACT = [
    { s: 'planeSh', lane: 'air1', dir: -1, v: 4.6, len: 3, z: 1, ph: .15, gap: 26, my: 60 }, { s: 'cargoSh', lane: 'air2', dir: 1, v: 3.6, len: 3, z: 1, ph: .6, gap: 30, my: 60 },
    { s: 'car2', lane: 'road', off: -.18, dir: -1, v: 1.9, len: 1, z: 2, ph: 0 }, { s: 'van', lane: 'road', off: -.18, dir: -1, v: 1.9, len: 1, z: 2, ph: .21 },
    { s: 'car4', lane: 'road', off: -.18, dir: -1, v: 1.9, len: 1, z: 2, ph: .4 }, { s: 'bus2', lane: 'road', off: -.18, dir: -1, v: 1.9, len: 1, z: 2, ph: .62 },
    { s: 'car6', lane: 'road', off: -.18, dir: -1, v: 1.9, len: 1, z: 2, ph: .83 },
    { s: 'car1', lane: 'road', off: .18, dir: 1, v: 1.7, len: 1, z: 3, ph: .05 }, { s: 'bus', lane: 'road', off: .18, dir: 1, v: 1.7, len: 1, z: 3, ph: .26 },
    { s: 'car3', lane: 'road', off: .18, dir: 1, v: 1.7, len: 1, z: 3, ph: .47 }, { s: 'farm', lane: 'road', off: .18, dir: 1, v: 1.7, len: 1, z: 3, ph: .66 },
    { s: 'car5', lane: 'road', off: .18, dir: 1, v: 1.7, len: 1, z: 3, ph: .86 },
    { ov: 'tramwire', z: 4 },
    { s: 'tram1', lane: 'tram', dir: 1, v: 1.5, len: 1.5, z: 5, seq: 'tram', pause: 1.5 }, { s: 'tram2', lane: 'tram', dir: -1, v: 1.5, len: 1.5, z: 5, seq: 'tram', pause: 1.5 },
    { ov: 'railwire', z: 6 },
    { s: 'hs1', lane: 'railEl', dir: -1, v: 5, len: 5.5, z: 7, seq: 'el', pause: 3 }, { s: 'hs2', lane: 'railEl', dir: 1, v: 5, len: 5.5, z: 7, seq: 'el', pause: 4 },
    { s: 'steam', lane: 'rail', dir: 1, v: 1.6, len: 5.5, z: 8, seq: 'rail', pause: 2 }, { s: 'diesel', lane: 'rail', dir: -1, v: 2.6, len: 6.5, z: 8, seq: 'rail', pause: 3 },
    { s: 'ship', lane: 'sea1', dir: -1, v: .55, len: 2, z: 9, ph: .35, gap: 3, bob: 1 }, { s: 'tanker', lane: 'sea2', dir: 1, v: .45, len: 2, z: 9, ph: .55, gap: 4, bob: 2 },
    { s: 'plane', lane: 'air1', dir: -1, v: 4.6, len: 3, z: 12, ph: .15, gap: 26, my: 60, fly: 1 }, { s: 'cargo', lane: 'air2', dir: 1, v: 3.6, len: 3, z: 12, ph: .6, gap: 30, my: 60, fly: 1 },
  ];
  const load = () => { stage.style.backgroundImage = 'url(img/v5/tr-scene.webp)'; return fetch('prueba/transport.json').then(r => r.json()).then(M => {
    const ovs = [];
    for (const a of ACT) {
      const im = new Image(); im.alt = ''; im.decoding = 'async'; im.style.zIndex = a.z;
      if (a.ov) { im.src = `img/v3/tr-${a.ov}.webp`; im.style.width = M.W + 'px'; im.style.height = M.H + 'px'; ovs.push(im); }
      else { a.sp = M.sprites[a.s]; a.L = M.lanes[a.lane]; im.src = `img/v3/tr-${a.s}.webp`; im.style.width = a.sp.w + 'px'; im.style.height = a.sp.h + 'px'; a.el = im; }
      world.appendChild(im);
    }
    const mov = ACT.filter(a => a.el), seqs = {}; let runs = [], on = false, W0 = 0, H0 = 0;
    mov.forEach(a => { if (a.seq) (seqs[a.seq] = seqs[a.seq] || []).push(a); });
    // un galleggiamento leggero per navi e aerei: proprietà `translate`, si somma al movimento sulla corsia
    mov.filter(a => a.bob || a.fly).forEach(a => { const y = a.fly ? 3 : 1.2; a.sway = a.el.animate([{ translate: `0 ${-y}px` }, { translate: `0 ${y}px` }], { duration: a.fly ? 3900 : 2100, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }); a.sway.pause(); });
    const at = (a, u) => [a.L.a[0] + a.L.d[0] * u + M.side[0] * (a.off || 0), a.L.a[1] + a.L.d[1] * u + M.side[1] * (a.off || 0)];
    // grandezza vera del riquadro (clientWidth): getBoundingClientRect cambia mentre la sezione compare (è rimpicciolita) e tutto finiva spostato
    const fit = () => {
      const w = stage.clientWidth, h = stage.clientHeight; if (!w || (w === W0 && h === H0)) return; W0 = w; H0 = h;
      const k = Math.max(w / M.W, h / M.H), ox = (w - M.W * k) / 2, oy = (h - M.H * k) / 2, lo = [-ox / k, -oy / k], hi = [(w - ox) / k, (h - oy) / k];
      const old = new Map(runs.map(r => [r.a, r.an.currentTime / r.dur])); runs.forEach(r => r.an.cancel()); runs = [];
      ovs.forEach(o => { o.style.transform = `translate(${ox}px, ${oy}px) scale(${k})`; });
      const tf = (a, u) => { const p = at(a, u); return `translate(${(ox + (p[0] - a.sp.ax) * k).toFixed(2)}px, ${(oy + (p[1] - a.sp.ay) * k).toFixed(2)}px) scale(${k.toFixed(4)})`; };
      for (const a of mov) {   // tratto della corsia che si vede (in tile), più la lunghezza del veicolo da una parte e dall'altra
        const p0 = at(a, 0); let u0 = -1e9, u1 = 1e9;
        for (const i of [0, 1]) { const d = a.L.d[i], m = i ? (a.my || 0) + 40 : 40; if (!d) continue;
          const q = [(lo[i] - m - p0[i]) / d, (hi[i] + m - p0[i]) / d].sort((x, y) => x - y); u0 = Math.max(u0, q[0]); u1 = Math.min(u1, q[1]); }
        u0 -= a.len; u1 += a.len; a.span = Math.max(1, u1 - u0); a.from = tf(a, a.dir > 0 ? u0 : u1); a.to = tf(a, a.dir > 0 ? u1 : u0);
      }
      const go = (a, frames, dur, t) => { const an = a.el.animate(frames, { duration: dur, iterations: Infinity }); an.currentTime = old.has(a) ? old.get(a) * dur : t; if (!on || calm) an.pause(); runs.push({ a, an, dur }); };
      for (const a of mov) if (!a.seq) { const tot = a.span + (a.gap || 0), dur = tot / a.v * 1000;
        go(a, a.gap ? [{ transform: a.from, offset: 0 }, { transform: a.to, offset: a.span / tot }, { transform: a.to, offset: 1 }] : [{ transform: a.from }, { transform: a.to }], dur, ((a.ph * dur + (calm ? 9000 : 4000)) % dur)); }
      for (const g of Object.values(seqs)) {   // un solo binario: passa uno, poi l'altro nel verso opposto
        const durs = g.map(a => a.span / a.v + a.pause), cyc = durs.reduce((x, y) => x + y, 0); let c = 0;
        g.forEach((a, i) => { const o0 = c / cyc, o1 = (c + a.span / a.v) / cyc; c += durs[i];
          go(a, [{ transform: a.from, offset: 0 }, { transform: a.from, offset: o0 }, { transform: a.to, offset: o1 }, { transform: a.to, offset: 1 }], cyc * 1000, calm ? 9000 : 4000); });
      }
    };
    fit(); new ResizeObserver(fit).observe(stage);
    SV.onView(stage, v => { on = v; if (calm) return; const f = v ? 'play' : 'pause'; runs.forEach(r => r.an[f]()); mov.forEach(a => a.sway && a.sway[f]()); });
  }); };
  SV.soon(stage, load, 1300);
})();

// ===== Galleria (1.1): foto grande che cambia da sola con uno zoom lento, miniature con la barra del tempo =====
(() => {
  const show = document.querySelector('.show'); if (!show) return;
  const figs = [...show.querySelectorAll('.show-stage figure')], th = [...show.querySelectorAll('.show-thumbs button')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, DUR = 5200;
  let cur = 0, timer = 0, seen = false, hold = false;
  const go = (k, user) => {
    cur = (k + figs.length) % figs.length;
    figs.forEach((f, i) => f.classList.toggle('on', i === cur));
    th.forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', i < cur); });
    const bar = th[cur].querySelector('.bar'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';   // ricomincia la barra
    const T = th[cur].parentElement; if (T.scrollWidth > T.clientWidth) T.scrollTo({ left: th[cur].offsetLeft - T.clientWidth / 2 + th[cur].clientWidth / 2, behavior: 'smooth' });   // (scrollIntoView muoveva anche la pagina)
    clearTimeout(timer); if (!calm && seen && !hold) timer = setTimeout(() => go(cur + 1), DUR);
    if (user) show.classList.add('touched');
  };
  th.forEach((b, i) => b.addEventListener('click', () => go(i, true)));
  show.querySelector('.show-nav.prev').addEventListener('click', () => go(cur - 1, true));
  show.querySelector('.show-nav.next').addEventListener('click', () => go(cur + 1, true));
  // in pausa col mouse sopra (la barra si ferma)
  show.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; hold = true; show.classList.add('hold'); clearTimeout(timer); });
  show.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; hold = false; show.classList.remove('hold'); go(cur); });
  let sx = null;
  const st = show.querySelector('.show-stage');
  st.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  st.addEventListener('touchend', e => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(d) > 40) go(cur + (d < 0 ? 1 : -1), true); });
  // parte quando si vede (prima la barra sarebbe già a metà)
  new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !seen) { seen = true; show.classList.add('run'); go(cur); } else if (!v && seen) { clearTimeout(timer); } else if (v) go(cur); }, { threshold: .35 }).observe(show);
})();

// ===== Fondo pagina: la freccia torna in cima =====
(() => { const t = document.querySelector('.to-top'); if (t) t.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); }); })();
