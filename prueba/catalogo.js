// Catalogo "Todo lo que hay en Supplyville" (rifatto il 27/12/2026, richiesta dell'utente: "non si vede bene, deve essere
// attrattivo"). Una vetrina: le categorie da una parte, l'elemento scelto in grande su un'isoletta, sotto tutti gli altri della
// categoria. Niente finestre che si aprono. Dati: prueba/catalogo.json, immagini: img/v5/*.webp e img/v5/t/*.webp (miniature),
// tutto preso dal gioco vero con tools/render/catalog3*.js e catalog3_post.py (rilanciarli quando il gioco ha cose nuove).
// Si caricano solo quando ci si avvicina alla sezione, e le foto grandi una alla volta.
(() => {
  const root = document.getElementById('cx'); if (!root) return;
  const $ = s => root.querySelector(s), { calm, onView } = SV;
  const lang = () => document.documentElement.lang || 'es';
  const T = {
    size: { es: 'Tamaño', it: 'Grandezza', en: 'Size' }, cost: { es: 'Precio', it: 'Prezzo', en: 'Price' }, tile: { es: 'por casilla', it: 'per casella', en: 'per tile' },
    jobs: { es: 'Empleos', it: 'Lavoratori', en: 'Jobs' }, makes: { es: 'Produce', it: 'Produce', en: 'Makes' }, more: { es: 'Mira la cadena', it: 'Guarda la catena', en: 'See the chain' },
    prev: { es: 'Anterior', it: 'Precedente', en: 'Previous' }, next: { es: 'Siguiente', it: 'Successivo', en: 'Next' },
  };
  const W = o => o[lang()] || o.es, esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tabs = $('.cx-tabs'), stage = $('.cx-img'), info = $('.cx-info'), grid = $('.cx-grid'), num = $('.cx-n');
  const DUR = 4600;
  let D = null, G = null, cat = 0, it = 0, timer = 0, vis = false, user = false, hold = false, shown = null, infoW = 0, infoH = 0;
  const big = k => `img/v5/${k}.webp`, mini = k => `img/v5/t/${k}.webp`;
  // un elemento dentro una striscia che scorre di lato (telefono): lo porta al centro senza muovere la pagina
  const center = (box, el) => { if (el && box.scrollWidth > box.clientWidth + 4) box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); };

  const drawTabs = () => { tabs.innerHTML = D.cats.map((c, i) => `<button type="button" class="cx-tab" data-c="${i}"><img src="${mini(c.c)}" alt="" width="66" height="50" decoding="async"><span>${esc(W(c.t))}</span><small>${c.i.length}</small></button>`).join(''); };
  const drawGrid = () => { const c = D.cats[cat], n = c.i.length;
    grid.style.setProperty('--cols', n <= 8 ? 4 : n <= 10 ? 5 : n <= 12 ? 6 : 7);
    grid.innerHTML = c.i.map((k, i) => `<button type="button" class="cx-it" data-i="${i}" style="--d:${Math.min(i * 22, 330)}ms"><img src="${mini(k)}" alt="" width="132" height="100" decoding="async"><span>${esc(W(D.items[k].n))}</span></button>`).join('');
    grid.scrollLeft = 0; };
  const drawInfo = () => { const c = D.cats[cat], k = c.i[it], x = D.items[k], f = [], nf = new Intl.NumberFormat(lang() === 'en' ? 'en-US' : lang() + '-' + lang().toUpperCase(), { useGrouping: 'always' });
    if (x.s) f.push([T.size, `${x.s[0]} × ${x.s[1]}`]);
    if (x.c) f.push([T.cost, nf.format(x.c) + ' €' + (x.p ? ` <i>${W(T.tile)}</i>` : '')]);
    if (x.j) f.push([T.jobs, x.j]);
    const goods = (x.g || []).filter(g => G.goods[g] && G.prod[g]);
    info.innerHTML = `<div class="cx-txt"><small>${esc(W(c.t))}</small><h3>${esc(W(x.n))}</h3><p>${esc(W(x.d))}</p>` +
      (f.length ? `<dl>${f.map(([a, b]) => `<div><dt>${W(a)}</dt><dd>${b}</dd></div>`).join('')}</dl>` : '') +
      (goods.length ? `<div class="cx-goods"><b>${W(T.makes)}</b>${goods.map(g => `<button type="button" class="chip" data-g="${g}" title="${W(T.more)}"><img src="img/v3/icons/g_${g}.png" alt="">${esc(W(G.goods[g].name))}</button>`).join('')}</div>` : '') + '</div>';
    num.textContent = `${it + 1} / ${c.i.length}`;
    // il riquadro della spiegazione cresce se serve ma non si restringe: la pagina sotto non salta a ogni cambio
    if (infoW !== innerWidth) { infoW = innerWidth; infoH = 0; info.style.minHeight = ''; } const h = info.offsetHeight; if (h > infoH && getComputedStyle(info).order === '3') { infoH = h; info.style.minHeight = h + 'px'; } };
  // cambio dell'isoletta: la vecchia esce, la nuova entra (solo transform e opacity) quando l'immagine è già pronta
  let want = null;
  const show = dir => { const k = D.cats[cat].i[it]; want = k; const im = new Image(), z = D.items[k].z || [960, 700];
    im.alt = W(D.items[k].n); im.width = z[0]; im.height = z[1]; im.src = big(k);
    const put = () => { if (want !== k) return; const old = shown; shown = im;
      stage.appendChild(im);
      if (calm || !old) { old && old.remove(); return; }
      im.animate([{ transform: `translateX(${dir * 16}%) scale(.86)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.22, 1.25, .36, 1)' });
      const a = old.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-dir * 14}%) scale(.9)`, opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' });
      a.onfinish = a.oncancel = () => old.remove(); [...stage.children].forEach(e => { if (e !== im && e !== old) e.remove(); }); };
    (im.decode ? im.decode() : Promise.resolve()).then(put, put);
    // la prossima si scarica prima, così il cambio è immediato
    const c = D.cats[cat].i, nx = c[(it + 1) % c.length]; setTimeout(() => { if (want === k) new Image().src = big(nx); }, 500); };
  const mark = () => {
    tabs.querySelectorAll('.cx-tab').forEach((b, i) => { b.classList.toggle('on', i === cat); b.setAttribute('aria-pressed', i === cat); });
    grid.querySelectorAll('.cx-it').forEach((b, i) => { b.classList.toggle('on', i === it); b.setAttribute('aria-pressed', i === it); }); };
  const plan = () => { clearTimeout(timer); if (vis && !hold && !user && !calm) timer = setTimeout(() => step(1), DUR); };
  const go = (c, i, dir, by) => { if (by) user = true; const nc = c !== cat;
    cat = c; it = i; if (nc) { root.dataset.c = D.cats[c].k; drawGrid(); } drawInfo(); mark(); show(dir);
    if (nc) center(tabs, tabs.children[c]); center(grid, grid.children[i]); plan(); };
  // avanti e indietro: finita una categoria si passa alla prossima
  const step = (d, by) => { let c = cat, i = it + d; const N = D.cats.length;
    if (i >= D.cats[c].i.length) { c = (c + 1) % N; i = 0; } else if (i < 0) { c = (c - 1 + N) % N; i = D.cats[c].i.length - 1; }
    go(c, i, d, by); };

  tabs.addEventListener('click', e => { const b = e.target.closest('.cx-tab'); if (b) go(+b.dataset.c, 0, +b.dataset.c >= cat ? 1 : -1, true); });
  grid.addEventListener('click', e => { const b = e.target.closest('.cx-it'); if (b) go(cat, +b.dataset.i, +b.dataset.i >= it ? 1 : -1, true); });
  $('.cx-prev').addEventListener('click', () => step(-1, true)); $('.cx-next').addEventListener('click', () => step(1, true));
  const view = $('.cx-view'); let sx = null, sy = 0;   // dito: scorri la foto per passare al prossimo
  view.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  view.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1, true); });
  root.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hold = true; plan(); } });
  root.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { hold = false; plan(); } });
  // toccare le strisce (telefono) conta come "ci penso io": non si muovono più da sole
  for (const b of [tabs, grid]) b.addEventListener('touchstart', () => { user = true; clearTimeout(timer); }, { passive: true });

  new IntersectionObserver((es, o) => { if (!es.some(e => e.isIntersecting)) return; o.disconnect();
    Promise.all(['prueba/catalogo.json', 'prueba/chains.json'].map(u => fetch(u).then(r => r.json()))).then(([d, g]) => {
      D = d; G = g; root.dataset.c = D.cats[0].k; it = Math.max(0, D.cats[0].i.indexOf(D.cats[0].c));   // si apre con la copertina della prima categoria
      const L = () => { ['prev', 'next'].forEach(k => $('.cx-' + k).setAttribute('aria-label', W(T[k]))); };
      drawTabs(); drawGrid(); drawInfo(); mark(); show(1); L(); root.classList.add('ready');
      onView(root, v => { vis = v; plan(); }, { threshold: .25 });
      document.querySelectorAll('.langs button').forEach(b => b.addEventListener('click', () => setTimeout(() => { const s = grid.scrollLeft; drawTabs(); drawGrid(); grid.scrollLeft = s; drawInfo(); mark(); L(); })));
    }); }, { rootMargin: '1200px' }).observe(root);
})();
