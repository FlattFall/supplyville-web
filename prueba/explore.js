// Supplyville 1.2 (prueba, 14/12/2026). Si carica dopo site.js.
//  1) "¿Qué es?": i 4 passi (Produce, Conecta, Distribuye, Haz crecer) con le scene vere del gioco, le etichette sugli edifici
//     e le merci che viaggiano da un edificio all'altro. Dati: prueba/steps.json (tools/render/steps.js).
//  2) "Productos": l'esploratore delle catene. Scegli un prodotto e si vede da dove viene, chi lo lavora, dove si vende e chi
//     lo compra. Dati veri del gioco: prueba/chains.json (tools/render/chains.js).
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lang = () => (typeof CUR_LANG !== 'undefined' && CUR_LANG) || document.documentElement.lang || 'es';
  const W = o => (o && (o[lang()] || o.es)) || '';
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // disegni degli edifici: le miniature del catalogo (img/v5/t, tools/render/catalog3.js)
  const bIcon = b => `img/v5/t/${b}.webp`;
  const gIcon = g => `img/v5/g/s/${g}.webp`, gBig = g => `img/v5/g/${g}.webp`;   // merci con contorno e volume (tools/render/goods.js + goods_post.py)
  const onLang = f => $$('.langs button').forEach(b => b.addEventListener('click', () => setTimeout(f)));
  let data; const DATA = () => data || (data = fetch('prueba/chains.json').then(r => r.json()));   // si scarica una volta, quando serve
  // merce che viaggia lungo una freccia: un dischetto con l'icona mosso da SV.along (anim.js), un'animazione di solo transform
  const disc = (icon, cls = '') => { const e = document.createElement('i'); e.className = 'mvd ' + cls; e.innerHTML = `<img src="${icon}" alt="">`; return e; };

  // ================= 1) I quattro passi =================
  (() => {
    const root = $('#steps'); if (!root) return;
    const steps = $$('.xstep', root), figs = $$('.steps-stage figure', root), stage = $('.steps-stage', root);
    const LBL = { highway: { es: 'Autopista', it: 'Autostrada', en: 'Highway' }, road: { es: 'Carretera', it: 'Strada', en: 'Road' },
      ship: { es: 'Barco de carga', it: 'Nave cargo', en: 'Cargo ship' }, homes: { es: 'Ciudadanos', it: 'Cittadini', en: 'Citizens' } };
    const TIC = { highway: 'img/v5/t/motorway.webp', road: 'img/v5/t/road.webp', ship: 'img/v5/t/v_cargo.webp', homes: 'img/v5/t/house.webp' };
    const DUR = 7000, POP = 12480;
    let S = null, C = null, cur = 0, timer = 0, vis = false, user = false, hold = false;

    const pin = (p, i) => {
      const name = p.b ? W(C.buildings[p.b]) || p.b : W(LBL[p.t]), ic = p.b ? bIcon(p.b) : TIC[p.t];
      const cls = 'pin' + (p.y < 17 ? ' below' : '') + (p.x > 80 ? ' to-l' : p.x < 18 ? ' to-r' : '');
      return `<div class="${cls}" style="left:${p.x}%;top:${p.y}%;--d:${250 + i * 240}ms"><i class="dot"></i><span class="tag">` +
        (ic ? `<img src="${ic}" alt="">` : '') + `<b>${esc(name)}</b>` + (p.g ? `<img class="gi" src="${gIcon(p.g)}" alt="">` : '') + '</span></div>';
    };
    // frecce curve tra gli edifici, con la merce che ci viaggia sopra (coordinate dell'immagine 1100x700)
    const flows = d => {
      if (!d.flow || !d.flow.length) return '';
      d.paths = [];
      const P = d.pins.map(p => [p.x * 11, p.y * 7]);
      let o = '';
      d.flow.forEach(([a, b, g]) => {
        const [x1, y1] = P[a], [x2, y2] = P[b], len = Math.hypot(x2 - x1, y2 - y1);
        const qx = (x1 + x2) / 2, qy = Math.min(y1, y2) - len * 0.22 - 24, path = `M${x1},${y1} Q${qx},${qy} ${x2},${y2}`;
        o += `<path class="fl" d="${path}"/><path class="fl2" d="${path}"/>`; (d.paths = d.paths || []).push([path, g]);
      });
      return `<svg class="flows" viewBox="0 0 1100 700" aria-hidden="true">${o}</svg>`;
    };
    const build = () => figs.forEach(f => {
      const d = S[f.dataset.s]; if (!d) return;
      const sc = $('.sc', f);
      $$('.pin, .flows, .mvd', sc).forEach(e => e.remove()); f._mv = [];
      $('img', sc).insertAdjacentHTML('afterend', flows(d) + d.pins.map(pin).join(''));
      // coordinate in cqw (1% della larghezza della scena): si adattano da sole quando cambia la grandezza
      const svg = $('.flows', sc);
      if (svg && !calm) for (const [path, g] of d.paths) for (const k of [0, 1]) { const e = disc(gIcon(g)); svg.after(e); const a = SV.along(e, path, (x, y) => `${(x / 11).toFixed(3)}cqw, ${(y / 11).toFixed(3)}cqw`, 3600, k / 2); a.pause(); f._mv.push(a); }
    });
    let raf = 0;
    const countUp = () => {
      const b = $('.grow-count b', root); if (!b) return;
      const fmt = new Intl.NumberFormat(lang() === 'en' ? 'en-US' : lang()), t0 = performance.now(), dur = calm ? 1 : 2600;
      cancelAnimationFrame(raf);
      let lt = 0; const st = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); if (k === 1 || t - lt > 50) { lt = t; b.textContent = fmt.format(Math.round(POP * e)); } if (k < 1) raf = requestAnimationFrame(st); };
      raf = requestAnimationFrame(st);
    };
    const run = () => {
      clearTimeout(timer);
      figs.forEach((f, i) => (f._mv || []).forEach(a => (vis && i === cur ? a.play() : a.pause())));
      root.classList.toggle('hold', hold || !vis);
      if (vis && !hold && !user && !calm) timer = setTimeout(() => go(cur + 1), DUR);
    };
    const go = (k, byUser) => {
      cur = (k + figs.length) % figs.length;
      steps.forEach((s, i) => { s.classList.toggle('on', i === cur); s.setAttribute('aria-pressed', i === cur); });
      figs.forEach((f, i) => f.classList.toggle('on', i === cur));
      const bar = $('.st-bar', steps[cur]); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
      if (byUser) { user = true; root.classList.add('touched'); }
      if (figs[cur].dataset.s === 'grow') countUp();
      run();
    };
    steps.forEach((s, i) => s.addEventListener('click', () => go(i, true)));
    // col mouse sopra la scena si ferma (si possono leggere le etichette)
    stage.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hold = true; run(); } });
    stage.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { hold = false; go(cur); } });
    let sx = null;   // dito: scorri la scena per cambiare passo
    stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', e => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(d) > 40) go(cur + (d < 0 ? 1 : -1), true); });
    SV.soon(stage, () => Promise.all([fetch('prueba/steps.json').then(r => r.json()), DATA()]).then(([s, c]) => {
      S = s; C = c; build(); go(0);
      new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v !== vis) { vis = v; v ? go(cur) : run(); } }, { threshold: 0.3 }).observe(stage);
      onLang(() => { build(); run(); });
    }), 1600);
  })();

  // ================= 2) Esploratore delle catene di produzione =================
  (() => {
    const root = $('#chain'); if (!root) return;
    const box = $('.chain-box', root), head = $('.chain-head', root), cols = $('.chain-cols', root), svg = $('.chain-wires', root),
      note = $('.chain-note', root), tabs = $('.px-tabs', root), shelf = $('.px-shelf', root);
    const FEAT = ['bread', 'shirts', 'cars', 'wardrobes', 'wine', 'gasoline'];
    const T = {
      raw: { es: 'Materia prima', it: 'Materia prima', en: 'Raw material' }, make: { es: 'Fábrica', it: 'Fabbrica', en: 'Factory' },
      shop: { es: 'Tienda', it: 'Negozio', en: 'Shop' }, city: { es: 'Tu ciudad', it: 'La tua città', en: 'Your city' },
      used: { es: 'Se usa en', it: 'Si usa in', en: 'Used in' }, citizens: { es: 'Ciudadanos', it: 'Cittadini', en: 'Citizens' },
      buy: { es: 'lo compran', it: 'lo comprano', en: 'buy it' }, made: { es: 'Se hace con', it: 'Si fa con', en: 'Made from' },
      rawp: { es: 'Sale directamente de', it: 'Arriva direttamente da', en: 'Comes straight from' },
      also: { es: 'También se usa en', it: 'Si usa anche in', en: 'Also used in' },
      notsold: { es: 'No se vende en tiendas: lo usan otras fábricas', it: 'Non si vende nei negozi: lo usano altre fabbriche', en: 'Not sold in shops: other factories use it' },
      power: { es: 'Electricidad para la ciudad', it: 'Elettricità per la città', en: 'Power for the city' },
      mat: { es: 'Material', it: 'Materiale', en: 'Material' }, price: { es: 'Precio', it: 'Prezzo', en: 'Price' },
    };
    const DUR = 6500, EXTRA = { crude: ['oilPlatform'], coal: ['mine'] };
    let C = null, sel = null, vis = false, user = false, hold = false, timer = 0, chain = null;
    const bName = b => W(C.buildings[b]) || b, gName = g => W((C.goods[g] || {}).name) || g;
    // reparti del negozio: categorie delle merci del gioco (cat), copertina e nome
    const GR = [
      ['raw', 'wheat', { es: 'Cultivos', it: 'Colture', en: 'Crops' }], ['animal', 'eggs', { es: 'Granja', it: 'Fattoria', en: 'Farm' }], ['food', 'sauce', { es: 'Alimentos', it: 'Alimentari', en: 'Food' }],
      ['bakery', 'bread', { es: 'Panadería', it: 'Panificio', en: 'Bakery' }], ['dairy', 'cheese', { es: 'Lácteos', it: 'Latticini', en: 'Dairy' }], ['meat', 'ham', { es: 'Carne', it: 'Carne', en: 'Meat' }],
      ['fish', 'fish', { es: 'Pescado', it: 'Pesce', en: 'Fish' }], ['drink', 'wine', { es: 'Bebidas', it: 'Bevande', en: 'Drinks' }], ['wood lumber', 'logs', { es: 'Madera', it: 'Legno', en: 'Wood' }],
      ['furniture', 'chairs', { es: 'Muebles', it: 'Mobili', en: 'Furniture' }], ['textile', 'fabric', { es: 'Telas', it: 'Tessuti', en: 'Textiles' }], ['clothing', 'shirts', { es: 'Ropa', it: 'Vestiti', en: 'Clothes' }],
      ['metal vehicle', 'cars', { es: 'Metal y coches', it: 'Metallo e auto', en: 'Metal and cars' }], ['energy fuel', 'gasoline', { es: 'Energía', it: 'Energia', en: 'Energy' }]].map(([c, ic, t]) => ({ c: c.split(' '), ic, t }));
    const catOf = g => (g === 'cotton' ? 'raw' : g === 'wool' ? 'animal' : C.goods[g].cat), grOf = g => GR.findIndex(r => r.c.includes(catOf(g)));
    const group = g => { const x = GR[grOf(g)]; return x ? W(x.t) : ''; };
    const phone = matchMedia('(max-width: 760px)'); let dep = -1;
    // striscia dei reparti (telefono): porta al centro quello scelto senza muovere la pagina
    const center = el => { if (el && tabs.scrollWidth > tabs.clientWidth + 4) tabs.scrollTo({ left: el.offsetLeft - (tabs.clientWidth - el.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); };
    const drawTabs = () => { tabs.innerHTML = GR.map((r, i) => `<button type="button" class="px-tab" data-d="${i}"><img src="${gIcon(r.ic)}" alt="" width="42" height="42" decoding="async"><span>${esc(W(r.t))}</span></button>`).join(''); };
    // scaffale: tutti i prodotti del reparto si vedono insieme, senza scorrere; stessa altezza per tutti i reparti
    const drawShelf = () => { const gs = Object.keys(C.goods).filter(g => C.prod[g] && grOf(g) === dep), n = gs.length, per = !phone.matches ? 8 : n <= 3 ? n : n === 4 ? 2 : n <= 6 ? 3 : 4, rows = [];
      for (let i = 0; i < n; i += per) rows.push(gs.slice(i, i + per));
      // pochi prodotti: sul telefono l'insegna del reparto riempie la parete, sul computer altri pezzi uguali dietro a ognuno
      const few = n <= 5 && !phone.matches, sign = phone.matches && rows.length === 1;
      shelf.innerHTML = '<div class="awning" aria-hidden="true"></div>' + (sign ? `<div class="px-sign" aria-hidden="true"><span>${esc(W(GR[dep].t))}</span></div>` : '') + rows.map((r, y) => `<div class="px-row${few ? ' few' : ''}" style="--n:${phone.matches ? per : r.length}">` + r.map((g, x) => { const G = C.goods[g];
        return `<button type="button" class="px-it" data-g="${g}" style="--d:${(y * per + x) * 35}ms">${few ? `<img class="stk" src="${gBig(g)}" alt=""><img class="stk r" src="${gBig(g)}" alt="">` : ''}<img class="gd" src="${gBig(g)}" alt="" width="120" height="120" decoding="async"><span class="px-tag"><b>${esc(gName(g))}</b><i${G.shop ? '' : ' class="mat"'}>${G.shop ? G.price + ' €' : W(T.mat)}</i></span></button>`; }).join('') + '</div>').join(''); };
    const openDep = d => { if (d === dep) return; dep = d; drawShelf(); $$('.px-tab', tabs).forEach((b, i) => { b.classList.toggle('on', i === d); b.setAttribute('aria-pressed', i === d); }); center(tabs.children[d]); };
    const consumers = g => {
      const m = new Map();
      for (const [k, p] of Object.entries(C.prod)) if (p.in[g]) { if (!m.has(p.b)) m.set(p.b, []); m.get(p.b).push(k); }
      const r = [...m].map(([b, outs]) => ({ b, outs }));
      if (g === 'coal') r.push({ b: 'coalPlant', power: true });   // il carbone va alla centrale (non è una ricetta)
      return r;
    };
    // colonne: materia prima → fabbriche (per profondità della ricetta) → negozio → cittadini (o "si usa in")
    const chainOf = g => {
      const P = C.prod, dep = {}, nodes = {}, colsA = [], edges = new Map(), seen = new Set();
      const depth = k => dep[k] != null ? dep[k] : (dep[k] = Object.keys(P[k].in).length ? 1 + Math.max(...Object.keys(P[k].in).map(depth)) : 0);
      const nodeOf = k => { const p = P[k], d = depth(k), id = 'n' + d + p.b + (p.animal || '');
        if (!nodes[id]) { nodes[id] = { id, d, b: p.b, animal: p.animal, goods: [] }; (colsA[d] = colsA[d] || []).push(nodes[id]); } return nodes[id]; };
      const walk = k => { const n = nodeOf(k); if (seen.has(k)) return n; seen.add(k); n.goods.push(k);
        for (const i of Object.keys(P[k].in)) { const m = walk(i); edges.set(m.id + '>' + n.id + '>' + i, [m.id, n.id, i]); } return n; };
      const last = walk(g), G = C.goods[g], out = colsA.filter(Boolean).map((c, d) => ({ kind: d ? 'make' : 'raw', nodes: c }));
      if (G.shop) {
        out.push({ kind: 'shop', nodes: [{ id: 'shop', shop: G.shop, price: G.price }] }, { kind: 'city', nodes: [{ id: 'city', city: true }] });
        edges.set('s', [last.id, 'shop', g]); edges.set('c', ['shop', 'city', g]);
      } else {
        const use = consumers(g);
        out.push({ kind: 'used', nodes: use.map((u, i) => Object.assign({ id: 'use' + i }, u)) });
        use.forEach((u, i) => edges.set('u' + i, [last.id, 'use' + i, g]));
      }
      // il petrolio esce anche dalle piattaforme in mare (nel gioco: pozzo e piattaforma)
      for (const [a, b, gg] of [...edges.values()]) for (const x of EXTRA[gg] || []) {
        const id = 'n0' + x; if (!nodes[id]) { nodes[id] = { id, d: 0, b: x, goods: [gg] }; out[0].nodes.push(nodes[id]); }
        edges.set(id + '>' + b + '>' + gg, [id, b, gg]); }
      return { cols: out, edges: [...edges.values()] };
    };
    const goodBtn = (k, cls = '') => `<button type="button" class="cg ${cls}${k === sel ? ' on' : ''}" data-g="${k}"><img src="${gIcon(k)}" alt="">${esc(gName(k))}</button>`;
    const nodeHTML = (n, i) => {
      const st = `style="--d:${i * 90}ms"`;
      if (n.city) return `<div class="cn cn-city" data-id="city" ${st}><img class="cb" src="img/v5/t/house.webp" alt=""><b>${W(T.citizens)}</b><small>${W(T.buy)}</small></div>`;
      if (n.shop) return `<div class="cn cn-shop" data-id="shop" ${st}><img class="cb" src="${bIcon(n.shop)}" alt=""><b>${esc(bName(n.shop))}</b><span class="price">${n.price} €</span></div>`;
      const ic = bIcon(n.b), sub = n.animal ? `<small>${esc(W(C.animals[n.animal]))}</small>` : n.power ? `<small>⚡ ${W(T.power)}</small>` : '';
      const gs = (n.goods || n.outs || []).map(k => goodBtn(k)).join('');
      return `<div class="cn" data-id="${n.id}" ${st}>${ic ? `<img class="cb" src="${ic}" alt="">` : ''}<b>${esc(bName(n.b))}</b>${sub}${gs ? `<span class="cgs">${gs}</span>` : ''}</div>`;
    };
    const mvBox = document.createElement('div'); mvBox.className = 'chain-mv'; svg.after(mvBox); let mvs = [], minH = 0, minW = 0;
    const wire = () => {
      if (!chain) return;
      const br = box.getBoundingClientRect(); if (!br.width) return;
      svg.setAttribute('viewBox', `0 0 ${br.width.toFixed(1)} ${br.height.toFixed(1)}`);
      const R = id => { const e = cols.querySelector(`[data-id="${id}"]`); if (!e) return null; const r = e.getBoundingClientRect();
        return { m: !!e.closest('.multi'), l: r.left - br.left, r: r.right - br.left, t: r.top - br.top, b: r.bottom - br.top, cx: (r.left + r.right) / 2 - br.left, cy: (r.top + r.bottom) / 2 - br.top }; };
      let o = ''; const paths = [];
      // più merci tra gli stessi due edifici (es. tela e hilo): fili affiancati, non uno sopra l'altro
      const pair = {}; chain.edges.forEach(([a, b]) => { pair[a + b] = (pair[a + b] || 0) + 1; });
      const seenP = {};
      chain.edges.forEach(([a, b, g], i) => {
        const A = R(a), B = R(b); if (!A || !B) return;
        const n = pair[a + b], k = seenP[a + b] = (seenP[a + b] || 0) + 1, off = (k - 1 - (n - 1) / 2) * 30;
        let d;
        if (B.l >= A.r - 4) { const x1 = A.r, y1 = A.cy + off, x2 = B.l, y2 = B.cy + off, m = (x2 - x1) / 2; d = `M${x1},${y1} C${x1 + m},${y1} ${x2 - m},${y2} ${x2},${y2}`; }
        else {   // telefono: le colonne sono una sotto l'altra, il filo scende accanto alle icone (non sopra i nomi)
          const xa = A.m ? A.cx : A.l + 34, xb = B.m ? B.cx : B.l + 34;
          const x1 = xa + off, y1 = A.b, x2 = xb + off, y2 = B.t, m = (y2 - y1) / 2; d = `M${x1},${y1} C${x1},${y1 + m} ${x2},${y2 - m} ${x2},${y2}`; }
        o += `<path class="w" d="${d}"/>`; paths.push([d, g, i]);
      });
      svg.innerHTML = o; mvs.forEach(a => a.cancel()); mvs = []; mvBox.textContent = '';
      if (!calm) for (const [d, g, i] of paths) { const e = disc(gIcon(g), 'sm'); mvBox.appendChild(e); const a = SV.along(e, d, (x, y) => `${x.toFixed(1)}px, ${y.toFixed(1)}px`, 2200, (i % 2) / 2); if (!vis) a.pause(); mvs.push(a); }
    };
    const render = () => {
      const g = sel, G = C.goods[g], p = C.prod[g], ins = Object.entries(p.in);
      chain = chainOf(g);
      const recipe = ins.length ? `${W(T.made)}: ` + ins.map(([k, q]) => `<span class="ri">${q > 1 ? `<i>${q}×</i>` : ''}<img src="${gIcon(k)}" alt="">${esc(gName(k))}</span>`).join('<span class="plus">+</span>')
        : `${W(T.rawp)}: ` + [p.b, ...(EXTRA[g] || [])].map(x => `<span class="ri">${bIcon(x) ? `<img src="${bIcon(x)}" alt="" class="rb">` : ''}${esc(bName(x))}${p.animal ? ' · ' + esc(W(C.animals[p.animal])) : ''}</span>`).join('');
      head.innerHTML = `<img class="ch-ic" src="${gBig(g)}" alt=""><div class="ch-t"><small>${esc(group(g))}</small><h3>${esc(gName(g))}</h3><p>${recipe}</p></div>` +
        (G.shop ? `<div class="ch-price"><small>${W(T.price)}</small><b>${G.price} €</b></div>` : `<div class="ch-price no"><small>${W(T.notsold)}</small></div>`);
      const label = { raw: T.raw, make: T.make, shop: T.shop, city: T.city, used: T.used };
      let n = 0;
      cols.innerHTML = chain.cols.map(c => `<div class="cc cc-${c.kind}"><h5>${W(label[c.kind])}</h5><div class="cc-n${c.nodes.length > 1 ? ' multi' : ''}">${c.nodes.map(x => nodeHTML(x, n++)).join('')}</div></div>`).join('');
      cols.style.setProperty('--cols', chain.cols.length);
      const also = G.shop ? consumers(g).filter(u => !u.power) : [];
      note.innerHTML = also.length ? `${W(T.also)}: ` + also.map(u => `<b>${esc(bName(u.b))}</b> (${u.outs.map(k => goodBtn(k, 'mini')).join(' ')})`).join(', ') : '';
      note.hidden = !also.length;
      box.classList.remove('swap'); svg.classList.remove('in');
      requestAnimationFrame(() => {
        // il riquadro non si restringe più passando a un prodotto con meno passaggi: il resto della pagina non salta
        if (minW !== innerWidth) { minW = innerWidth; minH = 0; box.style.minHeight = ''; } const h = box.offsetHeight; if (h > minH) { minH = h; box.style.minHeight = h + 'px'; }
        wire(); setTimeout(() => svg.classList.add('in'), calm ? 0 : 260); });
    };
    const run = () => {
      clearTimeout(timer);
      root.classList.toggle('hold', hold || !vis || user);
      mvs.forEach(a => (vis ? a.play() : a.pause()));
      if (vis && !hold && !user && !calm) timer = setTimeout(() => { const i = FEAT.indexOf(sel); choose(FEAT[(i + 1) % FEAT.length]); }, DUR);
    };
    const choose = (g, byUser) => {
      if (!C || !C.prod[g] || !C.goods[g]) return;
      if (byUser) { user = true; root.classList.add('touched'); }
      const first = sel == null; sel = g;
      openDep(grOf(g)); $$('.px-it', shelf).forEach(b => { b.classList.toggle('on', b.dataset.g === g); b.setAttribute('aria-pressed', b.dataset.g === g); });
      if (first || calm) render(); else { box.classList.add('swap'); setTimeout(render, 170); }
      run();
    };
    // site.js manda qui i clic sui prodotti (scaffale, merci dentro la catena, "Produce" del catalogo)
    let want = null;   // clic arrivato prima dei dati
    window.SV_pick = (g, from) => {
      if (!C) want = g;
      choose(g, true);
      // dal catalogo, o se la catena resta sotto lo schermo: si porta su il negozio intero (scaffale e catena insieme)
      const y = box.getBoundingClientRect().top;
      if (from && (y < 64 || y > innerHeight * 0.68)) scrollTo({ top: scrollY + root.getBoundingClientRect().top - 72, behavior: calm ? 'auto' : 'smooth' });
    };
    // un reparto: si apre con il suo primo prodotto, così la catena sotto è sempre quella di quello che si vede
    tabs.addEventListener('click', e => { const b = e.target.closest('.px-tab'); if (!b) return; const d = +b.dataset.d; choose(Object.keys(C.goods).find(g => C.prod[g] && grOf(g) === d), true); });
    tabs.addEventListener('touchstart', () => { user = true; clearTimeout(timer); }, { passive: true });
    phone.addEventListener('change', () => { if (C) { drawShelf(); choose(sel); } });
    root.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hold = true; run(); } });
    root.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { hold = false; run(); } });
    let rw = 0;
    const reflow = () => { cancelAnimationFrame(rw); rw = requestAnimationFrame(wire); };
    if (window.ResizeObserver) new ResizeObserver(reflow).observe(box); else addEventListener('resize', reflow);
    SV.soon(root, () => DATA().then(c => {
      C = c; drawTabs(); choose(want || FEAT[0], !!want);
      new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v !== vis) { vis = v; run(); } }, { threshold: 0.25 }).observe(box);
      onLang(() => { const l = tabs.scrollLeft; drawTabs(); const d = dep; dep = -1; openDep(d); tabs.scrollLeft = l; $$('.px-it', shelf).forEach(b => b.classList.toggle('on', b.dataset.g === sel)); render(); });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(reflow);
    }), 1300);
  })();
})();
