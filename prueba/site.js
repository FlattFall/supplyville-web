// Lingue del sito: lo spagnolo è scritto nella pagina, italiano e inglese qui.
// La lingua si sceglie da sola (lingua del browser) e si ricorda se la si cambia.
// Link per le donazioni (Ko-fi, pagamenti con Stripe): vuoto = la sezione non si vede
const DONATE_URL = 'https://ko-fi.com/supplyville';

const TEXT = {
  it: {
    'what.kick': 'City builder isometrico · Logistica', 'cat.kick': 'Catalogo', 'prod.kick': 'Filiere produttive', 'gal.kick': 'Galleria',
    'prod.sub': 'Scegli un prodotto e guarda da dove arriva, quali fabbriche lo lavorano e dove lo comprano i tuoi cittadini.', 'prod.hint': '👇 Oppure scegli un prodotto qualsiasi dalla lista',
    'st.1c': 'Il grano della fattoria diventa farina nella fabbrica e la farina diventa pane nel panificio.', 'st.2c': 'Camion su strade e autostrade, navi cargo nel porto: ogni merce arriva dove serve.',
    'st.3c': 'I magazzini tengono la merce e i negozi la vendono ai cittadini dei quartieri.', 'st.4c': 'Con lavoro e negozi pieni arriva più gente: scuole, municipio ed edifici sempre più alti.', 'st.pop': 'Abitanti',
    'dl.kick': 'Gratis · Senza download', 'dl.title2': 'Pronto a costruire la tua città?',
    'dl.f1': 'Niente da installare', 'dl.f2': 'Computer e telefono', 'dl.f3': 'Partite salvate', 'dl.f4': "Sempre l'ultima versione",
    'foot.tag': 'Il city builder retro dove tutto è collegato.', 'foot.game': 'Il gioco', 'foot.what': "Cos'è", 'foot.more': 'Altro',
    'nav.transport': 'Trasporti', 'tr.title': 'Mezzi di trasporto', 'tr.sub': 'Persone e merci si muovono su strada, rotaia, mare e aria.',
    'tr.car': 'Auto', 'tr.carp': 'Gli abitanti arrivano in auto e girano per le tue strade; in autostrada vanno più del doppio più veloci.',
    'tr.bus': 'Autobus', 'tr.busp': 'Fanno il giro delle fermate delle loro linee: così la gente può lavorare lontano da casa.',
    'tr.van': 'Furgoni', 'tr.vanp': 'Ogni attività ha i suoi e consegna la merce dove scegli tu.',
    'tr.train': 'Treni', 'tr.trainp': 'Vapore, diesel e alta velocità, con vagoni merci e passeggeri.',
    'tr.tram': 'Tram', 'tr.tramp': 'Elettrico, con la linea aerea, per muoversi in città.',
    'tr.ship': 'Navi', 'tr.shipp': 'Portacontainer tra i porti e petroliere dalle piattaforme in mare.',
    'tr.plane': 'Aerei', 'tr.planep': "Aeroporto con aerei passeggeri e cargo che volano tra i tuoi aeroporti.",
    'nav.game': 'Il gioco', 'nav.updates': 'Aggiornamenti', 'nav.cta': 'Gioca ora ▶', 'hero.more': 'Scopri il gioco',
    'what.title': "Cos'è Supplyville?", 'what.p': 'Un gioco di costruzione e logistica in cui progetti una città produttiva, colleghi le risorse, gestisci le filiere e fai crescere la tua economia.',
    'wf.1': 'Produci', 'wf.1p': 'Coltiva, estrai e fabbrica più di 50 prodotti.', 'wf.2': 'Collega', 'wf.2p': 'Crea strade, binari, porti e reti di trasporto.',
    'wf.3': 'Distribuisci', 'wf.3p': 'Porta i prodotti ai negozi e ai cittadini.', 'wf.4': 'Fai crescere', 'wf.4p': 'Allarga la città e sblocca nuove industrie.',
    'up.title': 'Evoluzione e aggiornamenti', 'up.sub': 'Segui lo sviluppo di Supplyville e scopri tutto quello che abbiamo aggiunto.',
    'up.1': 'Fondazione', 'up.1p': 'Fattorie, fabbriche, energia, porto e più di 50 prodotti.', 'up.2': 'Treni', 'up.2p': 'Treni e tram, anche su ponti e salite.',
    'up.3': 'Servizi', 'up.3p': 'Pompieri, ambulanze e campetti da calcio di quartiere.', 'up.4': 'Più dettagli', 'up.4p': 'Fattorie, animali, legno e auto molto più dettagliati.',
    'up.5': 'Strade', 'up.5p': 'Curve, uscite e svincoli autostradali.',
    'nav.features': 'Caratteristiche', 'nav.gallery': 'Immagini', 'nav.download': 'Scarica', 'nav.play': 'Gioca',
    'hero.badge': 'In sviluppo · novità ogni settimana',
    'hero.tagline': 'Costruisci, gestisci e collega la tua città della filiera.',
    'hero.lead': "Un city builder isometrico retro dove ogni prodotto fa la sua strada: dal campo alla fabbrica, dalla fabbrica al negozio e da lì alla tua città.",
    'hero.play': '▶ Gioca gratis', 'hero.download': '⏳ Versione per PC a breve',
    'hero.mobile': 'Anche sul telefono: meglio in orizzontale.',
    'feat.title': 'Tutto è collegato',
    'feat.sub': 'Niente spunta dal nulla: ogni prodotto viaggia sulle tue strade, dalla materia prima al negozio.',
    'chain.1': 'Fattoria', 'chain.1s': 'grano', 'chain.2': 'Fabbrica', 'chain.2s': 'farina', 'chain.3': 'Panificio', 'chain.3s': 'pane e torte', 'chain.4': 'Supermercato', 'chain.4s': 'tasse = soldi',
    'f1.t': 'Una città viva', 'f1.p': "Gli abitanti arrivano in auto da fuori mappa, cercano casa e vanno a lavorare nelle tue attività. Senza lavoratori vicini la produzione si ferma.",
    'f2.t': 'Catene di produzione', 'f2.p': 'Agricoltura, allevamento, latticini, carne, legno, mobili, tessile e abbigliamento. Più di 50 prodotti, ognuno con la sua ricetta.',
    'f3.t': 'Logistica vera', 'f3.p': 'Furgoni con carichi misti, magazzini, destinazioni scelte da te e distribuzione in percentuale. I percorsi cercano la strada più rapida.',
    'f4.t': 'Energia', 'f4.p': "Centrali eoliche, solari e a carbone, rete di bassa e alta tensione, tralicci, sottostazioni e corrente comprata e venduta fuori mappa.",
    'f5.t': 'Acqua e sottosuolo', 'f5.p': 'Pozzi, depuratori, tubi sotto le strade e scarichi in mare. Premi U per vedere il sottosuolo della città.',
    'f6.t': 'Porto, petrolio e navi', 'f6.p': 'Piattaforme in mare, petroliere e portacontainer che viaggiano tra i porti fino alla raffineria.',
    'f7.t': 'Strade come vuoi tu', 'f7.p': 'Autostrade, sensi unici, ponti, tunnel sotto le montagne, autobus... e ogni tanto un incidente.',
    'f8.t': 'Terreno generato', 'f8.p': 'Isole, montagne, boschi e coste diverse in ogni partita, da 128×128 a 1024×1024 caselle.',
    'gal.title': 'Immagini del gioco', 'gal.sub': 'Immagini vere del gioco, come lo vedrai nel tuo browser.',
    'gal.1': 'Quartieri pieni di case e negozi', 'gal.2': 'Fattorie, campi coltivati ed energia eolica', 'gal.3': 'Zona industriale accanto alla città',
    'gal.4': 'Il centro con i palazzi alti', 'gal.5': 'Il porto, le navi e il petrolio in mare', 'gal.6': 'Isole, montagne e boschi diversi in ogni partita',
    'dl.title': 'Gioca', 'dl.t': 'Supplyville per PC', 'dl.p': 'Stiamo preparando la versione da scaricare per installare Supplyville sul tuo computer e giocare anche senza internet. Molto presto sarà disponibile qui!', 'dl.b': '⏳ Prossimamente',
    'dl.web.t': 'Nel browser', 'dl.web.p': 'Senza installare niente e sempre l\'ultima versione. Funziona sul computer e sul telefono (meglio in orizzontale). Le partite si salvano nel browser.', 'dl.web.b': '▶ Gioca ora',
    'dl.win.t': 'Versione per PC', 'dl.win.p': 'Presto potrai scaricare Supplyville e installarlo sul tuo computer. Nel frattempo gioca gratis nel browser.', 'dl.win.b': '⏳ Prossimamente',
    'dl.versions': 'Guarda tutte le versioni dello sviluppo →',
    'don.title': 'Sostieni lo sviluppo', 'don.p1': 'Supplyville lo sto creando da solo, nel tempo libero. Se il progetto ti piace e vuoi vederlo crescere più in fretta, una piccola donazione mi aiuta tantissimo a dedicarci più ore e ad aggiungere nuove funzioni.',
    'don.p2': 'È del tutto volontario: il gioco andrà avanti comunque. Grazie di essere qui!', 'don.btn': '☕ Sostienimi su Ko-fi',
    'cat.title': 'Tutto quello che c\'è in Supplyville', 'cat.sub': 'Veicoli, strade, colture, negozi, acqua, energia... e più di 50 prodotti che viaggiano per la tua città.', 'cat.prod': 'Prodotti', 'cat.hint': '👆 Tocca un elemento per vedere a cosa serve',
    'ck.settings': 'Impostazioni dei cookie', 'ck.title': '🍪 Accetti i cookie?', 'ck.text': 'Usiamo Google Analytics per sapere quante persone visitano la pagina e da dove arrivano. Si attiva solo se accetti. Puoi cambiare idea quando vuoi dal link in fondo alla pagina.', 'ck.yes': 'Accetta', 'ck.no': 'Rifiuta',
    'foot.rights': 'Tutti i diritti riservati.', 'foot.bug': 'Hai trovato un bug? Segnalamelo',
  },
  en: {
    'what.kick': 'Isometric city builder · Logistics', 'cat.kick': 'Catalogue', 'prod.kick': 'Production chains', 'gal.kick': 'Gallery',
    'prod.sub': 'Pick a product and see where it comes from, which factories process it and where your citizens buy it.', 'prod.hint': '👇 Or pick any product from the list',
    'st.1c': 'Wheat from the farm becomes flour in the factory, and flour becomes bread in the bakery.', 'st.2c': 'Trucks on roads and highways, cargo ships in the port: every good gets where it is needed.',
    'st.3c': 'Warehouses store the goods and shops sell them to the citizens of each neighbourhood.', 'st.4c': 'With jobs and full shops more people arrive: schools, a town hall and ever taller buildings.', 'st.pop': 'Residents',
    'dl.kick': 'Free · No downloads', 'dl.title2': 'Ready to build your city?',
    'dl.f1': 'Nothing to install', 'dl.f2': 'Computer and phone', 'dl.f3': 'Saved games', 'dl.f4': 'Always the latest version',
    'foot.tag': 'The retro city builder where everything is connected.', 'foot.game': 'The game', 'foot.what': 'What it is', 'foot.more': 'More',
    'nav.transport': 'Transport', 'tr.title': 'Means of transport', 'tr.sub': 'People and goods move by road, rail, sea and air.',
    'tr.car': 'Cars', 'tr.carp': 'Residents drive in and travel your roads; on highways they go more than twice as fast.',
    'tr.bus': 'Buses', 'tr.busp': 'They tour the stops of their lines, so people can work far from home.',
    'tr.van': 'Vans', 'tr.vanp': 'Every business has its own and delivers goods wherever you choose.',
    'tr.train': 'Trains', 'tr.trainp': 'Steam, diesel and high-speed, with freight and passenger wagons.',
    'tr.tram': 'Tram', 'tr.tramp': 'Electric, with overhead wires, to get around the city.',
    'tr.ship': 'Ships', 'tr.shipp': 'Container ships between ports and tankers from offshore platforms.',
    'tr.plane': 'Planes', 'tr.planep': 'An airport with passenger and cargo planes flying between your airports.',
    'nav.game': 'The game', 'nav.updates': 'Updates', 'nav.cta': 'Play now ▶', 'hero.more': 'Discover the game',
    'what.title': 'What is Supplyville?', 'what.p': 'A building and logistics game where you design a productive city, connect resources, run supply chains and grow your economy.',
    'wf.1': 'Produce', 'wf.1p': 'Farm, extract and manufacture over 50 products.', 'wf.2': 'Connect', 'wf.2p': 'Build roads, railways, ports and transport networks.',
    'wf.3': 'Distribute', 'wf.3p': 'Deliver products to shops and citizens.', 'wf.4': 'Grow', 'wf.4p': 'Expand your city and unlock new industries.',
    'up.title': 'Evolution and updates', 'up.sub': "Follow Supplyville's development and see everything we've added along the way.",
    'up.1': 'Foundation', 'up.1p': 'Farms, factories, power, a port and over 50 products.', 'up.2': 'Trains', 'up.2p': 'Trains and trams, even over bridges and slopes.',
    'up.3': 'Services', 'up.3p': 'Fire trucks, ambulances and neighbourhood football pitches.', 'up.4': 'More detail', 'up.4p': 'Farms, animals, wood and cars with far more detail.',
    'up.5': 'Roads', 'up.5p': 'Curves, exits and highway interchanges.',
    'nav.features': 'Features', 'nav.gallery': 'Screenshots', 'nav.download': 'Download', 'nav.play': 'Play',
    'hero.badge': 'In development · new features every week',
    'hero.tagline': 'Build, manage and connect your own supply city.',
    'hero.lead': 'A retro isometric city builder where every product finds its way: from the field to the factory, from the factory to the shop, and on to your city.',
    'hero.play': '▶ Play for free', 'hero.download': '⏳ PC version coming soon',
    'hero.mobile': 'Also on your phone: best in landscape.',
    'feat.title': 'Everything is connected',
    'feat.sub': 'Nothing appears out of thin air: every product travels on your roads, from raw material to the shop.',
    'chain.1': 'Farm', 'chain.1s': 'wheat', 'chain.2': 'Factory', 'chain.2s': 'flour', 'chain.3': 'Bakery', 'chain.3s': 'bread and cakes', 'chain.4': 'Supermarket', 'chain.4s': 'taxes = money',
    'f1.t': 'A living city', 'f1.p': 'Residents drive in from outside the map, look for a home and go to work at your businesses. With no workers nearby, production stops.',
    'f2.t': 'Production chains', 'f2.p': 'Farming, livestock, dairy, meat, wood, furniture, textiles and clothing. Over 50 products, each with its own recipe.',
    'f3.t': 'Real logistics', 'f3.p': 'Vans with mixed cargo, warehouses, destinations you choose and percentage splits. Routes find the fastest way.',
    'f4.t': 'Power', 'f4.p': 'Wind, solar and coal plants, low and high voltage grids, pylons, substations, and buying and selling power beyond the map.',
    'f5.t': 'Water and underground', 'f5.p': 'Wells, treatment plants, pipes under the streets and sewage outlets to the sea. Press U to see what lies beneath your city.',
    'f6.t': 'Port, oil and ships', 'f6.p': 'Offshore platforms, tankers and container ships sailing between ports all the way to the refinery.',
    'f7.t': 'Roads your way', 'f7.p': 'Highways, one-way streets, bridges, tunnels through mountains, buses... and the occasional crash.',
    'f8.t': 'Generated terrain', 'f8.p': 'Different islands, mountains, forests and coasts every game, from 128×128 to 1024×1024 tiles.',
    'gal.title': 'Screenshots', 'gal.sub': 'Real screenshots of the game, exactly as you will see it in your browser.',
    'gal.1': 'Neighbourhoods packed with houses and shops', 'gal.2': 'Farms, crop fields and wind power', 'gal.3': 'Industrial zone next to the city',
    'gal.4': 'Downtown with the tall buildings', 'gal.5': 'The port, ships and offshore oil', 'gal.6': 'Different islands, mountains and forests every game',
    'dl.title': 'Play', 'dl.t': 'Supplyville for PC', 'dl.p': "We're preparing the downloadable version so you can install Supplyville on your computer and play offline. It will be available here very soon!", 'dl.b': '⏳ Coming soon',
    'dl.web.t': 'In your browser', 'dl.web.p': 'Nothing to install and always the latest version. Works on computers and phones (best in landscape). Games are saved in your browser.', 'dl.web.b': '▶ Play now',
    'dl.win.t': 'PC version', 'dl.win.p': 'Soon you will be able to download Supplyville and install it on your computer. In the meantime, play free in your browser.', 'dl.win.b': '⏳ Coming soon',
    'dl.versions': 'See every development version →',
    'don.title': 'Support development', 'don.p1': "I'm building Supplyville on my own, in my spare time. If you like the project and want to see it grow faster, a small donation helps me a lot to spend more hours on it and add new features.",
    'don.p2': "It's completely optional: the game will keep moving forward anyway. Thanks for being here!", 'don.btn': '☕ Support me on Ko-fi',
    'cat.title': 'Everything in Supplyville', 'cat.sub': 'Vehicles, roads, crops, shops, water, power... and over 50 products travelling around your city.', 'cat.prod': 'Products', 'cat.hint': '👆 Tap any item to see what it does',
    'ck.settings': 'Cookie settings', 'ck.title': '🍪 Do you accept cookies?', 'ck.text': 'We use Google Analytics to know how many people visit the page and where they come from. It is only turned on if you accept. You can change your mind at any time from the link at the bottom of the page.', 'ck.yes': 'Accept', 'ck.no': 'Decline',
    'foot.rights': 'All rights reserved.', 'foot.bug': 'Found a bug? Let me know',
  },
};

// 1.1 (14/12, richiesta dell'utente): immagini e icone degli elementi rifatte con il gioco all'ultima versione
// (tools/render/items2.js e icons2.js, in img/v3/): catalog.js resta quello della 1.0, qui si cambiano solo i percorsi
if (typeof CATALOG !== 'undefined') for (const it of CATALOG.flatMap(c => c.items).concat(PRODUCTS.flatMap(g => g.items))) {
  if (it.img) it.img = it.img.replace('img/items/', 'img/v3/items/');
  if (it.icon) it.icon = it.icon.replace('img/icons/', 'img/v3/icons/');
  // niente emoji: veicoli con il disegno vero del gioco, sottosuolo e corrente con le icone del gioco
  const NOEMO = { car: 'img/v3/tr-car1.webp', van: 'img/v3/tr-van.webp', bus: 'img/v3/tr-bus.webp', tanker: 'img/v3/tr-tanker.webp', cargo: 'img/v3/tr-ship.webp',
    underground: 'img/v3/icons/pipe.png', pylon: 'img/v3/icons/pylon.png' };
  const key = it.img && it.img.split('/').pop().replace('.jpg', '');
  if (!it.icon && NOEMO[key]) it.icon = NOEMO[key];
}
const ES = {};
document.querySelectorAll('[data-t]').forEach(e => { ES[e.dataset.t] = e.textContent; });
const DOC_LANG = { es: 'es', it: 'it', en: 'en' };

function esc(t) { const d = document.createElement('span'); d.textContent = t; return d.innerHTML; }
let CUR_LANG = 'es';
const ITEMS = [];   // tutti gli elementi cliccabili (catalogo + prodotti), indice = data-i
function chip(item, l) {
  let i = ITEMS.indexOf(item); if (i < 0) { ITEMS.push(item); i = ITEMS.length - 1; }
  const ic = item.icon ? '<img src="' + item.icon + '" alt="">' : '<span class="emo">' + (item.emoji || '') + '</span>';
  return '<li><button type="button" class="chip" data-i="' + i + '">' + ic + esc(item.name[l]) + '</button></li>';
}
// categorie del catalogo come schede con l'isoletta vera del gioco (img/v3/dio-*.webp); clic = finestra con gli elementi
const CAT_PIC = ['vehicles', 'roads', 'crops', 'livestock', 'industry', 'shops', 'city', 'water', 'energy'];
const CAT_ICON = ['img/v3/icons/busDepot.png', null, null, 'img/v3/icons/livestock.png', 'img/v3/icons/factory.png', null, null, null, null];
function catIcon(c, i) {
  const ic = CAT_ICON[i] || (c.items.find(x => x.icon) || {}).icon;
  return ic ? '<img src="' + ic + '" alt="">' : '<span class="emo">' + c.icon + '</span>';
}
const ITEM_WORD = { es: 'elementos', it: 'elementi', en: 'items' };
function renderCatalog(l) {
  const list = document.getElementById('catalog-list'), prod = document.getElementById('product-list');
  if (!list || typeof CATALOG === 'undefined') return;
  list.innerHTML = CATALOG.map((c, i) => '<button type="button" class="cat" data-cat="' + i + '"><h3>' + catIcon(c, i) + esc(c.t[l]) + '</h3>' +
    (CAT_PIC[i] ? '<img class="cimg" src="img/v3/dio-' + CAT_PIC[i] + '.webp" alt="" loading="lazy">' : '') +
    '<span class="cnum">' + c.items.length + ' ' + ITEM_WORD[l] + '</span></button>').join('');
  // prodotti (1.1): una scheda per tipo di merce con la sua icona e quanti sono
  // 1.2: i prodotti si aprono nell'esploratore delle catene (explore.js) invece che nella finestra: data-g = chiave del gioco
  const gkey = i => ((i.icon || '').match(/\/g_(\w+)\.png$/) || [])[1];
  prod.innerHTML = PRODUCTS.map(g => { const ic = (g.items.find(x => x.icon) || {}).icon;
    return '<div class="pcard"><h4>' + (ic ? '<img src="' + ic + '" alt="">' : '') + '<span>' + esc(g.t[l]) + '</span><small>' + g.items.length + '</small></h4><ul>' +
      g.items.map(i => { const k = gkey(i); return k ? chip(i, l).replace('<button ', '<button data-g="' + k + '" ') : chip(i, l); }).join('') + '</ul></div>'; }).join('');
}
function openCat(i) {
  const l = CUR_LANG, c = CATALOG[i], box = document.getElementById('info');
  const pic = CAT_PIC[i] ? '<img class="info-cat-pic" src="img/v3/dio-' + CAT_PIC[i] + '.webp" alt="">' : '';
  box.querySelector('.info-body').innerHTML = pic + '<div class="info-head">' + catIcon(c, i) + '<h3>' + esc(c.t[l]) + '</h3></div>' +
    '<p class="hint" style="margin:0 0 10px;text-align:left">' + esc(document.querySelector('[data-t="cat.hint"]').textContent) + '</p>' +
    '<div class="info-chips"><ul>' + c.items.map(it => chip(it, l)).join('') + '</ul></div>';
  box.hidden = false;
  box.querySelector('.info-close').focus();
}

// finestra con le informazioni di un elemento
function openInfo(item) {
  const l = CUR_LANG, box = document.getElementById('info');
  const ic = item.icon ? '<img src="' + item.icon + '" alt="">' : '<span class="emo">' + (item.emoji || '') + '</span>';
  const desc = item.desc && item.desc[l] ? '<p>' + esc(item.desc[l]) + '</p>' : '';
  const lines = item.lines && item.lines[l] && item.lines[l].length ? '<ul>' + item.lines[l].map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '';
  const pic = item.img ? '<img class="info-pic" src="' + item.img + '" alt="">' : '';
  box.querySelector('.info-body').innerHTML = pic + '<div class="info-head">' + ic + '<h3>' + esc(item.name[l]) + '</h3></div>' + desc + lines;
  box.hidden = false;
  box.querySelector('.info-close').focus();
}
function closeInfo() { document.getElementById('info').hidden = true; }
document.addEventListener('click', e => {
  const pg = e.target.closest('[data-g]');
  if (pg && window.SV_pick) { SV_pick(pg.dataset.g, !pg.closest('.chain-box')); return; }
  const c = e.target.closest('.chip');
  if (c) { openInfo(ITEMS[+c.dataset.i]); return; }
  const k = e.target.closest('.cat');
  if (k) { openCat(+k.dataset.cat); return; }
  if (e.target.id === 'info' || e.target.closest('.info-close')) closeInfo();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeInfo(); });

function setLang(l) {
  if (!DOC_LANG[l]) l = 'es';
  CUR_LANG = l;
  renderCatalog(l);
  const d = l === 'es' ? ES : TEXT[l];
  document.querySelectorAll('[data-t]').forEach(e => { const k = e.dataset.t; if (d[k] != null) e.textContent = d[k]; });
  document.documentElement.lang = l;
  document.querySelectorAll('.langs button').forEach(b => b.classList.toggle('on', b.dataset.lang === l));
}

document.querySelectorAll('.langs button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
// richiesta dell'utente: il sito si apre sempre in spagnolo; le altre lingue con i pulsanti in alto
setLang('es');
if (DONATE_URL) { document.getElementById('donate-link').href = DONATE_URL; document.getElementById('support').hidden = false; }

// ---------- Google Analytics solo con il consenso (banner dei cookie) ----------
const GA_ID = 'G-6P6BSCXYS7';
const GTAG_ID = 'GTM-544V358J';   // tag Google consigliato da Analytics per questo stream (contiene già G-6P6BSCXYS7)
const CK_KEY = 'supplyville.cookies';   // 'yes' | 'no'
function ckGet() { try { return localStorage.getItem(CK_KEY); } catch (e) { return null; } }
function ckSet(v) { try { localStorage.setItem(CK_KEY, v); } catch (e) {} }
let gaLoaded = false;
function loadGA() {
  if (gaLoaded || !GA_ID) return;
  gaLoaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  gtag('js', new Date());
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTAG_ID;
  document.head.appendChild(s);
}
function clearGACookies() {
  for (const c of document.cookie.split(';')) {
    const n = c.split('=')[0].trim();
    if (/^_ga/.test(n)) for (const d of ['', location.hostname, '.' + location.hostname.replace(/^www\./, '')])
      document.cookie = n + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
  }
}
function showCookies(show) { document.getElementById('cookies').hidden = !show; }
document.getElementById('ck-yes').addEventListener('click', () => { ckSet('yes'); showCookies(false); loadGA(); });
document.getElementById('ck-no').addEventListener('click', () => {
  const was = ckGet(); ckSet('no'); showCookies(false); clearGACookies();
  if (was === 'yes' && gaLoaded) location.reload();   // Analytics era già attivo: si ricarica senza
});
document.getElementById('cookie-open').addEventListener('click', () => showCookies(true));
if (ckGet() === 'yes') loadGA(); else if (ckGet() !== 'no') showCookies(true);

// ---------- galleria a carosello (3 immagini alla volta sul computer, 2 sul tablet, 1 sul telefono) ----------
(function () {
  const track = document.querySelector('.car-track'), dots = document.querySelector('.car-dots');
  if (!track) return;
  const n = track.children.length;
  let pos = 0;
  const per = () => innerWidth <= 760 ? 1 : innerWidth <= 900 ? 2 : 3;
  const pages = () => Math.max(1, n - per() + 1);
  function show() {
    pos = Math.max(0, Math.min(pages() - 1, pos));
    const f = track.children[0], step = f.getBoundingClientRect().width + 18;
    track.style.transform = 'translateX(' + (-pos * step) + 'px)';
    dots.innerHTML = Array.from({ length: pages() }, (_, i) => '<button type="button" aria-label="' + (i + 1) + '"' + (i === pos ? ' class="on"' : '') + '></button>').join('');
  }
  document.querySelector('.car-btn.prev').addEventListener('click', () => { pos = pos > 0 ? pos - 1 : pages() - 1; show(); });
  document.querySelector('.car-btn.next').addEventListener('click', () => { pos = pos < pages() - 1 ? pos + 1 : 0; show(); });
  dots.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { pos = [...dots.children].indexOf(b); show(); } });
  let sx = null;   // scorrimento con il dito
  track.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(d) > 40) { pos += d < 0 ? 1 : -1; if (pos < 0) pos = 0; show(); } });
  addEventListener('resize', show);
  show();
})();
