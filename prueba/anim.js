// Prueba animaciones (14/12/2026). Si carica DOPO site.js e catalog.js.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lang = () => document.documentElement.lang || 'es';

  // barra di avanzamento
  const bar = document.createElement('div'); bar.className = 'progress'; document.body.appendChild(bar);

  // titolo SUPPLYVILLE lettera per lettera
  const logo = $('.hero2 .logo');
  if (logo) logo.innerHTML = [...logo.textContent].map((c, i) => `<span class="ch" style="--i:${i}">${c}</span>`).join('');
  const hero = $('.hero2');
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
  mark('.updates .pxt'); mark('.up-sub');
  mark('.tl li', '', 130);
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
    if (y < h * 1.2) {
      hero.style.setProperty('--hy', y * 0.35 + 'px'); hero.style.setProperty('--hs', 1 + y * 0.00012);
      inner.style.transform = `translate3d(0, ${y * 0.22}px, 0)`; inner.style.opacity = Math.max(0, 1 - y / (h * 0.75));
    }
    if (sky) { const top = sky.getBoundingClientRect().top; sky.style.setProperty('--par', Math.max(0, -top) * 0.14 + 'px'); }
    let cur = null; for (const [a, s] of links) { const r = s.getBoundingClientRect(); if (r.top < h * 0.4 && r.bottom > h * 0.4) cur = a; }
    links.forEach(([a]) => a.classList.toggle('here', a === cur));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
})();
