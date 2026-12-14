// Prueba animaciones (14/12/2026). Si carica DOPO site.js e catalog.js.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lang = () => document.documentElement.lang || 'es';

  // barra di avanzamento
  const bar = document.createElement('div'); bar.className = 'progress'; document.body.appendChild(bar);

  // titolo SUPPLYVILLE lettera per lettera
  const logo = $('.hero2 .logo');
  if (logo) logo.innerHTML = [...logo.textContent].map((c, i) => `<span class="ch${i === 5 ? ' ky' : ''}" style="--i:${i}">${c}</span>`).join('');
  const hero = $('.hero2');
  const pin = document.createElement('div'); pin.className = 'hero-pin'; hero.before(pin); pin.appendChild(hero);
  const dive = document.createElement('div'); dive.className = 'dive'; dive.setAttribute('aria-hidden', 'true');
  const CL = [[1, 38, 40, 1.0], [3, 62, 36, 1.3], [2, 42, 62, 0.9], [1, 60, 60, 1.5], [3, 50, 48, 0.7], [2, 30, 52, 1.2], [1, 70, 48, 1.1], [3, 46, 30, 1.4], [2, 56, 70, 1.0], [1, 34, 70, 1.3], [3, 68, 66, 0.8], [2, 52, 40, 1.6]];
  dive.innerHTML = CL.map(([n, x, y, z], i) => `<img src="img/v3/cloud${n}.png" alt="" style="left:${x}%;top:${y}%" data-z="${z}" data-i="${i}">`).join('') +
    '<p class="dive-t"></p><div class="dive-mist"></div>';
  hero.appendChild(dive);
  const WELCOME = { es: 'Bienvenido a tu ciudad', it: 'Benvenuto nella tua città', en: 'Welcome to your city' };
  const setW = () => $('.dive-t').textContent = WELCOME[lang()] || WELCOME.es; setW();
  $$('.langs button').forEach(b => b.addEventListener('click', () => setTimeout(setW)));
  const clouds = $$('.dive img'), diveT = $('.dive-t'), mist = $('.dive-mist');
  hero.insertAdjacentHTML('beforeend', '<div class="scroll-hint" aria-hidden="true"></div>');
  $('.nav').classList.add('intro');
  requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('boot')));

  // numeri veri presi dal catalogo
  try {
    const nCat = CATALOG.length, nEl = CATALOG.reduce((a, c) => a + c.items.length, 0);
    const nProd = (Array.isArray(PRODUCTS) ? PRODUCTS : Object.values(PRODUCTS)).reduce((a, g) => a + g.items.length, 0);
    const L = { es: ['elementos en el juego', 'productos elaborados', 'categorías'], it: ['elementi nel gioco', 'prodotti lavorati', 'categorie'], en: ['things in the game', 'processed goods', 'categories'] };
    const ul = document.createElement('ul'); ul.className = 'stats';
    ul.innerHTML = [nEl, nProd, nCat].map((n, i) => `<li class="rv rv-pop" style="--d:${i * 120}ms"><b data-n="${n}">0</b><span data-s="${i}"></span></li>`).join('');
    $('.what').appendChild(ul);
    const setL = () => $$('.stats span').forEach(s => s.textContent = (L[lang()] || L.es)[s.dataset.s]);
    setL(); $$('.langs button').forEach(b => b.addEventListener('click', () => setTimeout(setL)));
  } catch (e) { /* senza catalogo niente numeri */ }
  const count = el => { const n = +el.dataset.n, t0 = performance.now(), dur = 1600;
    const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = Math.round(n * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); };

  // nuvole che attraversano il cielo (1.2: dentro il fondo fermo, sopra la città: salgono con lei e spariscono)
  const sky = $('.skyfall'), sfMove = $('.sf-move');
  if (sfMove) [[1, -46, 70, 0], [3, -34, 95, -40], [2, -22, 120, -75], [1, -12, 85, -20]].forEach(([n, top, dur, delay]) => {
    const c = document.createElement('img'); c.src = `img/v3/cloud${n}.png`; c.alt = ''; c.className = 'cloud'; c.decoding = 'async';
    c.style.cssText = `top:${top}vh;animation-duration:${dur}s;animation-delay:${delay}s;`; sfMove.appendChild(c); });

  // cosa compare allo scorrimento (con ritardo a cascata dentro ogni gruppo)
  const mark = (sel, cls = '', step = 90, max = 900) => $$(sel).forEach((el, i) => { el.classList.add('rv'); if (cls) el.classList.add(...cls.split(' ')); el.style.setProperty('--d', Math.min(i * step, max) + 'ms'); });
  mark('.what-pic', 'rv-l'); mark('.what-text', 'rv-r');
  mark('.steps-list li', 'rv-l', 110); mark('.steps-stage', 'rv-r', 0);
  mark('.updates .pxt, .transport .pxt'); mark('.up-sub');
  mark('.tl li', '', 130);
  mark('.tr-stage', '', 0);
  $$('.ptitle, .band .sub, .band .hint, .kicker').forEach(el => el.classList.add('rv'));
  const markCats = () => mark('#catalog .cat', 'tilt', 80);
  markCats();
  mark('.products', '', 0);
  mark('.pcard', 'rv-pop', 70);
  mark('.show', '', 0); mark('.xchain', '', 0); mark('.prod-hint', '', 0);
  mark('.play-copy', 'rv-l'); mark('.play-devices', 'rv-r'); mark('.perks li', 'rv-pop', 90); mark('.foot-in > *', '', 100);
  mark('.support-box', '', 0);
  $$('.what-pic, .what-feats img, .tl img').forEach((el, i) => { el.classList.add('float'); el.style.setProperty('--fd', (i * -0.7) + 's'); });

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; el.classList.add('in'); io.unobserve(el);
    if (el.matches('.stats li')) count($('b', el));
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  const watch = () => $$('.rv:not(.in), .tl:not(.in), .lap-wrap:not(.in)').forEach(el => io.observe(el));
  watch();
  // il catalogo si ridisegna quando cambia lingua: rimetti le animazioni sui nuovi elementi
  new MutationObserver(() => { $$('#catalog .cat:not(.rv)').forEach(c => c.classList.add('rv', 'in', 'tilt')); addSheen(); }).observe($('#catalog'), { childList: true, subtree: true });

  // inclinazione 3D col mouse
  function addSheen() { $$('.tilt').forEach(el => { if (!$('.sheen', el)) el.insertAdjacentHTML('beforeend', '<span class="sheen"></span>'); }); }
  addSheen();
  if (!calm && matchMedia('(hover: hover)').matches) {
    document.addEventListener('pointermove', e => {
      const el = e.target.closest && e.target.closest('.tilt.in'); if (!el) return;
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.transform = `perspective(900px) rotateY(${(x - .5) * 12}deg) rotateX(${(.5 - y) * 10}deg) translateZ(10px)`;
      el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
    });
    document.addEventListener('pointerout', e => { const el = e.target.closest && e.target.closest('.tilt'); if (el && !el.contains(e.relatedTarget)) el.style.transform = ''; });
  }

  // parallasse: copertina, contenuto della copertina, fondo della città
  const inner = $('.hero2-in'), nav = $('.nav');
  const links = $$('.nav .links a[href*="#"]').map(a => [a, $(a.getAttribute('href').replace(/^.*#/, '#'))]).filter(x => x[1]);
  let ticking = false, lastP = -1, sfH = 0;
  const ZOOM = innerWidth <= 760 ? 1.2 : 2.4;
  const sfSize = () => { sfH = sfMove ? sfMove.offsetHeight : 0; };
  sfSize(); addEventListener('resize', () => { sfSize(); onScroll(); }); addEventListener('load', () => { sfSize(); onScroll(); });
  const onScroll = () => {
    ticking = false;
    const y = scrollY, h = innerHeight, doc = document.documentElement.scrollHeight - h;
    bar.style.transform = `scaleX(${doc > 0 ? y / doc : 0})`;
    nav.classList.toggle('glass', y > 40);
    if (calm) return;
    // p = quanto del tuffo è fatto (0 in cima, 1 quando si arriva alla sezione dopo); finito il tuffo non si ricalcola più
    const pr = pin.getBoundingClientRect(), span = pin.offsetHeight - hero.offsetHeight;
    const p = Math.min(1, Math.max(0, -pr.top / (span || 1)));
    if (p !== lastP) { lastP = p; diveTo(p); }
    // fondo della città (1.2): fermo sullo schermo, l'immagine sale piano dal cielo fino al mare mentre si scorre la sezione
    if (sky && sfMove) { const r = sky.getBoundingClientRect();
      if (r.bottom > 0 && r.top < h) { const k = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - h))), y0 = h * 0.5, y1 = h - sfH;
        sfMove.style.transform = `translate3d(0, ${(y0 + (y1 - y0) * k).toFixed(1)}px, 0)`; } }
    let cur = null; for (const [a, s] of links) { const r = s.getBoundingClientRect(); if (r.top < h * 0.4 && r.bottom > h * 0.4) cur = a; }
    links.forEach(([a]) => a.classList.toggle('here', a === cur));
  };
  function diveTo(p) {
    const ease = t => t * t * (3 - 2 * t), seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
    hero.style.setProperty('--hs', (1 + ZOOM * Math.pow(p, 1.6)).toFixed(4));
    hero.style.setProperty('--hy', (-p * 6).toFixed(2) + '%');
    const out = ease(seg(p, 0, 0.3));
    inner.style.transform = `translate3d(0, ${-out * 60}px, 0) scale(${1 + out * 0.35})`;
    inner.style.opacity = 1 - out;
    hero.style.setProperty('--dark', (1 - ease(seg(p, 0.05, 0.4))).toFixed(3));
    clouds.forEach(c => { const z = +c.dataset.z, i = +c.dataset.i;
      const t = seg(p, 0.12 + i * 0.035, 0.7 + i * 0.02), s = 0.3 + Math.pow(t, 2.4) * 7 * z;
      const x = (parseFloat(c.style.left) - 50) * Math.pow(t, 1.6) * 5 * z, yy = (parseFloat(c.style.top) - 50) * Math.pow(t, 1.6) * 4 * z;
      c.style.transform = `translate(-50%, -50%) translate(${x}vw, ${yy}vh) scale(${s})`;
      c.style.opacity = Math.min(1, t * 4) * (1 - seg(t, 0.75, 1)); });
    const tw = seg(p, 0.32, 0.5) * (1 - seg(p, 0.62, 0.78));
    diveT.style.opacity = tw; diveT.style.transform = `translate(-50%, -50%) scale(${0.85 + seg(p, 0.32, 0.78) * 0.4})`;
    mist.style.opacity = ease(seg(p, 0.7, 0.97));
    const sh = $('.scroll-hint'); sh.style.transition = 'opacity .3s'; sh.style.opacity = p > 0.02 ? 0 : '';
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
})();

// ===== Medios de transporte: i veicoli del gioco vanno e vengono sulla scena =====
// Scena, veicoli, corsie e ancore vengono da tools/render/transport.js (prueba/transport.json). Le corsie sono al centro
// del tile; le auto tengono la destra a 0,18 tile come nel gioco. Ordine dal fondo: ombre degli aerei, strada, fili del
// tram, tram, fili della ferrovia, treni veloci, treni merci, navi, aerei: così pali e fili coprono solo chi sta dietro.
(() => {
  const stage = document.querySelector('.tr-stage'); if (!stage) return;
  const world = stage.querySelector('.tr-world');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  let started = false;
  const start = () => { if (started) return; started = true; fetch('prueba/transport.json').then(r => r.json()).then(M => {
    const ovs = [];
    for (const a of ACT) {
      const im = new Image(); im.alt = ''; im.style.zIndex = a.z;
      if (a.ov) { im.src = `img/v3/tr-${a.ov}.webp`; im.style.width = M.W + 'px'; im.style.height = M.H + 'px'; ovs.push(im); }
      else { a.sp = M.sprites[a.s]; a.L = M.lanes[a.lane]; im.src = `img/v3/tr-${a.s}.webp`; im.style.width = a.sp.w + 'px'; im.style.height = a.sp.h + 'px'; im.style.opacity = 0; a.el = im; }
      world.appendChild(im);
    }
    const mov = ACT.filter(a => a.el), seqs = {};
    mov.forEach(a => { if (a.seq) (seqs[a.seq] = seqs[a.seq] || []).push(a); });
    const at = (a, u) => [a.L.a[0] + a.L.d[0] * u + M.side[0] * (a.off || 0), a.L.a[1] + a.L.d[1] * u + M.side[1] * (a.off || 0)];
    let k = 1, ox = 0, oy = 0;
    // tratto della corsia che si vede (in tile), più la lunghezza del veicolo da una parte e dall'altra
    const fit = () => {
      // grandezza vera del riquadro (clientWidth): getBoundingClientRect cambia mentre la sezione compare (è rimpicciolita) e tutto finiva spostato
      const r = { width: stage.clientWidth, height: stage.clientHeight }; k = Math.max(r.width / M.W, r.height / M.H); ox = (r.width - M.W * k) / 2; oy = (r.height - M.H * k) / 2;
      const lo = [-ox / k, -oy / k], hi = [(r.width - ox) / k, (r.height - oy) / k];
      for (const a of mov) {
        const p0 = at(a, 0); let u0 = -1e9, u1 = 1e9;
        for (const i of [0, 1]) { const d = a.L.d[i], m = i ? (a.my || 0) + 40 : 40; if (!d) continue;
          const q = [(lo[i] - m - p0[i]) / d, (hi[i] + m - p0[i]) / d].sort((x, y) => x - y); u0 = Math.max(u0, q[0]); u1 = Math.min(u1, q[1]); }
        a.u0 = u0 - a.len; a.u1 = u1 + a.len; a.span = Math.max(1, a.u1 - a.u0);
      }
      ovs.forEach(o => { o.style.transform = `translate(${ox}px, ${oy}px) scale(${k})`; });
    };
    fit(); addEventListener('resize', fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(stage);
    const put = (a, u, dy) => { const p = at(a, u); a.el.style.transform = `translate(${ox + (p[0] - a.sp.ax) * k}px, ${oy + (p[1] - a.sp.ay + (dy || 0)) * k}px) scale(${k})`; a.el.style.opacity = 1; };
    let on = false; const t0 = performance.now();
    new IntersectionObserver(es => { const was = on; on = es[0].isIntersecting; if (on && !was) requestAnimationFrame(tick); }, { rootMargin: '100px' }).observe(stage);
    function tick(now) {
      if (!on) return;
      const T = calm ? 9 : 4 + (now - t0) / 1000;
      for (const a of mov) {
        if (a.seq) continue;
        const span = a.span + (a.gap || 0), s = ((a.v * T + a.ph * span) % span + span) % span;
        if (s > a.span) { a.el.style.opacity = 0; continue; }
        put(a, a.dir > 0 ? a.u0 + s : a.u1 - s, a.bob ? Math.sin(T * 1.5 + a.bob) * 1.2 : a.fly ? Math.sin(T * .8 + a.z) * 3 : 0);
      }
      for (const g of Object.values(seqs)) {   // un solo binario: passa uno, poi l'altro nel verso opposto
        const durs = g.map(a => a.span / a.v + a.pause), cyc = durs.reduce((x, y) => x + y, 0); let q = (T % cyc + cyc) % cyc;
        g.forEach((a, i) => { const s = q * a.v; if (q >= 0 && s <= a.span) put(a, a.dir > 0 ? a.u0 + s : a.u1 - s); else a.el.style.opacity = 0; q -= durs[i]; });
      }
      if (!calm) requestAnimationFrame(tick);
    }
  }); };
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); start(); } }, { rootMargin: '1200px' }).observe(stage);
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
    th[cur].scrollIntoView({ block: 'nearest', inline: 'nearest' });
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

// ===== 1.2: le animazioni CSS delle sezioni che non si vedono stanno ferme (classe .off, vedi explore.css) =====
(() => {
  if (!window.IntersectionObserver) return;
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)), { rootMargin: '150px 0px' });
  document.querySelectorAll('body > section, .skyfall > section, .hero-pin, footer').forEach(el => io.observe(el));
})();

// ===== Fondo pagina: la freccia in alto compare dopo un po' =====
(() => { const t = document.querySelector('.to-top'); if (!t) return; t.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); }); })();
