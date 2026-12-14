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

  // nuvole che attraversano il cielo
  const sky = $('.skyfall');
  if (sky) [[1, 30, 70, 0], [3, 70, 95, -40], [2, 150, 120, -75], [1, 210, 85, -20]].forEach(([n, top, dur, delay]) => {
    const c = document.createElement('img'); c.src = `img/v3/cloud${n}.png`; c.alt = ''; c.className = 'cloud';
    c.style.cssText = `top:${top}px;left:0;animation-duration:${dur}s;animation-delay:${delay}s;`; sky.appendChild(c); });

  // cosa compare allo scorrimento (con ritardo a cascata dentro ogni gruppo)
  const mark = (sel, cls = '', step = 90, max = 900) => $$(sel).forEach((el, i) => { el.classList.add('rv'); if (cls) el.classList.add(...cls.split(' ')); el.style.setProperty('--d', Math.min(i * step, max) + 'ms'); });
  mark('.what-pic', 'rv-l'); mark('.what-text', 'rv-r');
  mark('.what-feats li', 'rv-pop', 110);
  mark('.updates .pxt, .transport .pxt'); mark('.up-sub');
  mark('.tl li', '', 130);
  mark('.tr-stage', '', 0); mark('.tr-cards li', 'rv-pop', 90);
  $$('.ptitle, .band .sub, .band .hint').forEach(el => el.classList.add('rv'));
  const markCats = () => mark('#catalog .cat', 'tilt', 80);
  markCats();
  mark('.products', '', 0);
  $$('.products .prow').forEach(row => $$('.chip', row).forEach((c, i) => { c.classList.add('rv'); c.style.setProperty('--d', Math.min(i * 45, 500) + 'ms'); }));
  mark('.carousel', '', 0);
  mark('.play-box', '', 0); mark('.play-text', 'rv-r');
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
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY, h = innerHeight, doc = document.documentElement.scrollHeight - h;
    bar.style.transform = `scaleX(${doc > 0 ? y / doc : 0})`;
    nav.classList.toggle('glass', y > 40);
    if (calm) return;
    // p = quanto del tuffo è fatto (0 in cima, 1 quando si arriva alla sezione dopo)
    const pr = pin.getBoundingClientRect(), span = pin.offsetHeight - hero.offsetHeight;
    const p = Math.min(1, Math.max(0, -pr.top / (span || 1)));
    const ease = t => t * t * (3 - 2 * t), seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
    hero.style.setProperty('--hs', (1 + 2.4 * Math.pow(p, 1.6)).toFixed(4));
    hero.style.setProperty('--hy', (-p * 6).toFixed(2) + '%');
    const out = ease(seg(p, 0, 0.3));
    inner.style.transform = `translate3d(0, ${-out * 60}px, 0) scale(${1 + out * 0.35})`;
    inner.style.opacity = 1 - out; inner.style.filter = `blur(${out * 10}px)`;
    hero.style.setProperty('--dark', (1 - ease(seg(p, 0.05, 0.4))).toFixed(3));
    clouds.forEach(c => { const z = +c.dataset.z, i = +c.dataset.i;
      const t = seg(p, 0.12 + i * 0.035, 0.7 + i * 0.02), s = 0.3 + Math.pow(t, 2.4) * 7 * z;
      const x = (parseFloat(c.style.left) - 50) * Math.pow(t, 1.6) * 5 * z, yy = (parseFloat(c.style.top) - 50) * Math.pow(t, 1.6) * 4 * z;
      c.style.transform = `translate(-50%, -50%) translate(${x}vw, ${yy}vh) scale(${s})`;
      c.style.opacity = Math.min(1, t * 4) * (1 - seg(t, 0.75, 1)); });
    const tw = seg(p, 0.32, 0.5) * (1 - seg(p, 0.62, 0.78));
    diveT.style.opacity = tw; diveT.style.transform = `translate(-50%, -50%) scale(${0.85 + seg(p, 0.32, 0.78) * 0.4})`; diveT.style.filter = `blur(${(1 - tw) * 8}px)`;
    mist.style.opacity = ease(seg(p, 0.7, 0.97));
    const sh = $('.scroll-hint'); sh.style.transition = 'opacity .3s'; sh.style.opacity = p > 0.02 ? 0 : '';
    if (sky) { const top = sky.getBoundingClientRect().top; sky.style.setProperty('--par', Math.max(0, -top) * 0.14 + 'px'); }
    let cur = null; for (const [a, s] of links) { const r = s.getBoundingClientRect(); if (r.top < h * 0.4 && r.bottom > h * 0.4) cur = a; }
    links.forEach(([a]) => a.classList.toggle('here', a === cur));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
})();

// ===== Medios de transporte: i veicoli del gioco si muovono sulla scena (posizioni in prueba/transport.json) =====
(() => {
  const stage = document.querySelector('.tr-stage'); if (!stage) return;
  const world = stage.querySelector('.tr-world');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // corsia, scostamento di lato (in tile), verso, velocità (tile/s), ciclo (s), partenza nel ciclo (s)
  // s = immagine, lane = corsia, off = di lato (tile), dir = verso, v = tile al secondo, gap = pausa tra un passaggio e l'altro (s), at = ritardo iniziale
  const ACT = [
    { s: 'car1', lane: 'road', off: .22, dir: 1, v: 2.6, gap: 3, at: 0, z: 3 }, { s: 'bus', lane: 'road', off: .22, dir: 1, v: 1.9, gap: 6, at: 3.5, z: 3 },
    { s: 'car3', lane: 'road', off: .22, dir: 1, v: 2.4, gap: 4, at: 7, z: 3 }, { s: 'farm', lane: 'road', off: .22, dir: 1, v: 2, gap: 8, at: 11, z: 3 },
    { s: 'car2', lane: 'road', off: -.22, dir: -1, v: 2.8, gap: 2, at: 1, z: 2 }, { s: 'van', lane: 'road', off: -.22, dir: -1, v: 2.1, gap: 5, at: 5, z: 2 },
    { s: 'car4', lane: 'road', off: -.22, dir: -1, v: 2.5, gap: 3, at: 9, z: 2 },
    { s: 'train', lane: 'rail', off: 0, dir: -1, v: 6, gap: 0, at: 0, z: 4, len: 9, pair: 'rail', slot: 0 }, { s: 'freight', lane: 'rail', off: 0, dir: 1, v: 3, gap: 0, at: 0, z: 4, len: 9, pair: 'rail', slot: 1 },
    { s: 'tram', lane: 'tram', off: 0, dir: 1, v: 1.6, gap: 4, at: 2, z: 5, len: 2 },
    { s: 'ship', lane: 'sea', off: -1.3, dir: -1, v: 0.9, gap: 2, at: 0, z: 6, bob: 1, len: 3 }, { s: 'tanker', lane: 'sea', off: 0.2, dir: 1, v: 0.75, gap: 6, at: 8, z: 6, bob: 1, len: 3 },
    { s: 'plane', lane: 'road', off: -2, dir: -1, v: 7, gap: 7, at: 2, z: 9, lift: 330, shadow: 1, len: 4 },
    { s: 'plane2', lane: 'road', cross: 1, v: 5, gap: 9, at: 8, z: 9, lift: 340, shadow: 1, len: 4 },
  ];
  fetch('prueba/transport.json').then(r => r.json()).then(M => {
    const L = M.lanes, py = [(L.rail.a[0] - L.road.a[0]) / 2, (L.rail.a[1] - L.road.a[1]) / 2];   // un tile verso il mare
    for (const a of ACT) {
      const sp = M.sprites[a.s]; a.sp = sp;
      const mk = cls => { const im = new Image(); im.src = `img/v3/tr-${a.s}.png`; im.alt = ''; if (cls) im.className = cls; im.style.zIndex = cls ? 1 : a.z; im.style.width = sp.w + 'px'; im.style.height = sp.h + 'px'; world.appendChild(im); return im; };
      if (a.shadow) a.sh = mk('shadow');
      a.el = mk();
    }
    let k = 1, ox = 0, oy = 0;
    const fit = () => { const r = stage.getBoundingClientRect(); k = Math.max(r.width / M.W, r.height / M.H); ox = (r.width - M.W * k) / 2; oy = (r.height - M.H * k) / 2; };
    fit(); addEventListener('resize', fit);
    let on = false, t0 = performance.now();
    new IntersectionObserver(es => { on = es[0].isIntersecting; if (on) requestAnimationFrame(tick); }).observe(stage);
    const place = (el, x, y, sp) => { el.style.transform = `translate(${ox + (x - sp.ax) * k}px, ${oy + (y - sp.ay) * k}px) scale(${k})`; };
    function tick(now) {
      if (!on) return;
      const T = calm ? 8 : (now - t0) / 1000;
      const rail = ACT.filter(a => a.pair === 'rail');
      for (const a of ACT) {
        const ln = L[a.lane];
        // tratto visibile della corsia (in tile): da un bordo all'altro della scena, più la lunghezza del veicolo
        const u0 = (-ln.a[0]) / ln.d[0] - (a.len || 1.5) - 1, u1 = (M.W - ln.a[0]) / ln.d[0] + (a.len || 1.5) + 1;
        const crossLen = 14;
        const dur = (a.cross ? crossLen * 2 : (u1 - u0)) / a.v;
        let tt;
        if (a.pair) {   // i due treni si alternano sullo stesso binario
          const ds = rail.map(r => { const l = L[r.lane], a0 = -l.a[0] / l.d[0] - r.len - 1, a1 = (M.W - l.a[0]) / l.d[0] + r.len + 1; return (a1 - a0) / r.v + 2; });
          const cyc = ds[0] + ds[1]; let q = ((T - 1) % cyc + cyc) % cyc;
          tt = a.slot === 0 ? q : q - ds[0];
        } else { const cyc = dur + a.gap; tt = ((T - a.at) % cyc + cyc) % cyc; }
        const vis = tt >= 0 && tt < dur; a.el.style.opacity = vis ? 1 : 0; if (a.sh) a.sh.style.opacity = vis ? '' : 0;
        if (!vis) continue;
        let x, y;
        if (a.cross) {   // aereo cargo: attraversa le corsie verso il mare
          const um = (u0 + u1) / 2 + 4, w = -crossLen + tt * a.v;
          x = ln.a[0] + ln.d[0] * um + py[0] * w; y = ln.a[1] + ln.d[1] * um + py[1] * w;
        } else {
          const u = a.dir > 0 ? u0 + tt * a.v : u1 - tt * a.v;
          x = ln.a[0] + ln.d[0] * u + py[0] * (a.off || 0); y = ln.a[1] + ln.d[1] * u + py[1] * (a.off || 0);
        }
        if (a.bob) y += Math.sin(T * 1.6 + a.at) * 1.5;
        if (a.sh) place(a.sh, x + 30, y + 40, a.sp);
        place(a.el, x, y - (a.lift || 0) + (a.lift ? Math.sin(T * .8) * 6 : 0), a.sp);
      }
      if (!calm) requestAnimationFrame(tick);
    }
  });
})();
