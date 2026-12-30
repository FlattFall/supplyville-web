// Lingue del sito: lo spagnolo è scritto nella pagina, italiano e inglese qui.
// La lingua si sceglie da sola (lingua del browser) e si ricorda se la si cambia.
// Link per le donazioni (Ko-fi, pagamenti con Stripe): vuoto = la sezione non si vede
const DONATE_URL = 'https://ko-fi.com/supplyville';

const TEXT = {
  it: {
    'what.kick': 'City builder isometrico · Logistica', 'cat.kick': 'Catalogo', 'prod.kick': 'Filiere produttive', 'gal.kick': 'Galleria',
    'prod.sub': 'Prendi un prodotto dallo scaffale e guarda da dove arriva, quali fabbriche lo lavorano e chi lo compra.',
    'st.1c': 'Il grano della fattoria diventa farina nella fabbrica e la farina diventa pane nel panificio.', 'st.2c': 'Camion su strade e autostrade, navi cargo nel porto: ogni merce arriva dove serve.',
    'st.3c': 'I magazzini tengono la merce e i negozi la vendono ai cittadini dei quartieri.', 'st.4c': 'Con lavoro e negozi pieni arriva più gente: scuole, municipio ed edifici sempre più alti.', 'st.pop': 'Abitanti',
    'dl.kick': 'Versione demo', 'dl.title2': 'Pronto a costruire la tua città?',
    'dl.f1': 'Italiano, spagnolo e inglese', 'dl.f2': 'Computer e telefono', 'dl.f3': 'Niente da installare', 'dl.f4': 'Gratis',
    'foot.tag': 'Il city builder retro dove tutto è collegato.', 'foot.game': 'Il gioco', 'foot.what': "Cos'è", 'foot.more': 'Altro',
    'nav.transport': 'Trasporti', 'tr.title': 'Mezzi di trasporto', 'tr.sub': 'Persone e merci si muovono su strada, rotaia, mare e aria.',
    'tr.car': 'Auto', 'tr.carp': 'Gli abitanti arrivano in auto e girano per le tue strade; in autostrada vanno più del doppio più veloci.',
    'tr.bus': 'Autobus', 'tr.busp': 'Fanno il giro delle fermate delle loro linee: così la gente può lavorare lontano da casa.',
    'tr.van': 'Furgoni', 'tr.vanp': 'Ogni attività ha i suoi e consegna la merce dove scegli tu.',
    'tr.train': 'Treni', 'tr.trainp': 'Vapore, diesel e alta velocità, con vagoni merci e passeggeri.',
    'tr.tram': 'Tram', 'tr.tramp': 'Elettrico, con la linea aerea, per muoversi in città.',
    'tr.ship': 'Navi', 'tr.shipp': 'Portacontainer tra i porti e petroliere dalle piattaforme in mare.',
    'tr.plane': 'Aerei', 'tr.planep': "Aeroporto con aerei passeggeri e cargo che volano tra i tuoi aeroporti.",
    'nav.game': 'Il gioco', 'nav.updates': 'Aggiornamenti', 'nav.cta': 'Gioca la demo ▶', 'hero.more': 'Scopri il gioco',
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
    'hero.play': '▶ Gioca la demo', 'hero.download': '⏳ Versione per PC a breve',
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
    'dl.web.t': 'Nel browser', 'dl.web.p': 'Questa è la versione demo: costruisci la tua città su una mappa già pronta. La partita non si salva: se chiudi o ricarichi la pagina, ricominci da capo. Sul telefono si gioca meglio in orizzontale.', 'dl.web.b': '▶ Gioca la demo',
    'dl.win.t': 'Versione per PC', 'dl.win.p': 'Presto potrai scaricare Supplyville e installarlo sul tuo computer. Nel frattempo gioca gratis nel browser.', 'dl.win.b': '⏳ Prossimamente',
    'dl.versions': 'Guarda tutte le versioni dello sviluppo →',
    'don.title': 'Sostieni lo sviluppo', 'don.p1': 'Supplyville lo sto creando da solo, nel tempo libero. Se il progetto ti piace e vuoi vederlo crescere più in fretta, una piccola donazione mi aiuta tantissimo a dedicarci più ore e ad aggiungere nuove funzioni.',
    'don.p2': 'È del tutto volontario: il gioco andrà avanti comunque. Grazie di essere qui!', 'don.btn': '☕ Sostienimi su Ko-fi',
    'cat.title': 'Tutto quello che c\'è in Supplyville', 'cat.sub': 'Case, treni, montagne russe, centrali nucleari... Scegli una categoria e scopri più di 160 elementi del gioco.', 'cat.prod': 'Prodotti',
    'ck.settings': 'Impostazioni dei cookie', 'ck.title': '🍪 Accetti i cookie?', 'ck.text': 'Usiamo Google Analytics per sapere quante persone ci visitano e da dove, solo se accetti. Puoi cambiare idea in fondo alla pagina.', 'ck.yes': 'Accetta', 'ck.no': 'Rifiuta',
    'foot.contact': 'Contatti', 'ct.kick': 'Community', 'ct.title': 'Seguici e scrivici', 'soc.go': 'Segui',
    'ct.h': 'Scrivici', 'ct.p': 'Una domanda, un\'idea, un errore, o vuoi mostrare Supplyville sul tuo canale? Il tuo messaggio ci arriva direttamente.', 'ct.copy': 'Copia', 'ct.copied': 'Copiato!',
    'ct.topic': 'Di che cosa si tratta?', 'ct.t1': 'Domanda', 'ct.t2': 'Idea', 'ct.t3': 'Errore', 'ct.t4': 'Stampa e creator', 'ct.name': 'Nome (facoltativo)', 'ct.mail': 'La tua email, se vuoi una risposta', 'ct.msg': 'Messaggio',
    'ct.send': 'Invia messaggio', 'ct.sending': 'Invio in corso…', 'ct.ok': 'Messaggio inviato. Grazie di averci scritto!', 'ct.err': 'Non è partito: il servizio non risponde. Mandacelo dalla tua posta, il messaggio è già pronto.', 'ct.alt': '✉ Apri la mia posta', 'ct.need': 'Scrivi prima il messaggio.', 'ct.bad': 'Controlla la tua email: manca qualcosa.',
    'ct.priv': 'Titolare: {o}. Usiamo i tuoi dati solo per leggere il tuo messaggio e risponderti; ci arriva tramite {s}. Informazioni e diritti:', 'priv.link': 'Privacy e cookie', 'ck.more': 'Più informazioni',
    'foot.rights': 'Tutti i diritti riservati.', 'foot.bug': 'Hai trovato un bug? Segnalamelo',
  },
  en: {
    'what.kick': 'Isometric city builder · Logistics', 'cat.kick': 'Catalogue', 'prod.kick': 'Production chains', 'gal.kick': 'Gallery',
    'prod.sub': 'Take a product off the shelf and see where it comes from, which factories make it and who buys it.',
    'st.1c': 'Wheat from the farm becomes flour in the factory, and flour becomes bread in the bakery.', 'st.2c': 'Trucks on roads and highways, cargo ships in the port: every good gets where it is needed.',
    'st.3c': 'Warehouses store the goods and shops sell them to the citizens of each neighbourhood.', 'st.4c': 'With jobs and full shops more people arrive: schools, a town hall and ever taller buildings.', 'st.pop': 'Residents',
    'dl.kick': 'Demo version', 'dl.title2': 'Ready to build your city?',
    'dl.f1': 'English, Spanish and Italian', 'dl.f2': 'Computer and phone', 'dl.f3': 'Nothing to install', 'dl.f4': 'Free',
    'foot.tag': 'The retro city builder where everything is connected.', 'foot.game': 'The game', 'foot.what': 'What it is', 'foot.more': 'More',
    'nav.transport': 'Transport', 'tr.title': 'Means of transport', 'tr.sub': 'People and goods move by road, rail, sea and air.',
    'tr.car': 'Cars', 'tr.carp': 'Residents drive in and travel your roads; on highways they go more than twice as fast.',
    'tr.bus': 'Buses', 'tr.busp': 'They tour the stops of their lines, so people can work far from home.',
    'tr.van': 'Vans', 'tr.vanp': 'Every business has its own and delivers goods wherever you choose.',
    'tr.train': 'Trains', 'tr.trainp': 'Steam, diesel and high-speed, with freight and passenger wagons.',
    'tr.tram': 'Tram', 'tr.tramp': 'Electric, with overhead wires, to get around the city.',
    'tr.ship': 'Ships', 'tr.shipp': 'Container ships between ports and tankers from offshore platforms.',
    'tr.plane': 'Planes', 'tr.planep': 'An airport with passenger and cargo planes flying between your airports.',
    'nav.game': 'The game', 'nav.updates': 'Updates', 'nav.cta': 'Play the demo ▶', 'hero.more': 'Discover the game',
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
    'hero.play': '▶ Play the demo', 'hero.download': '⏳ PC version coming soon',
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
    'dl.web.t': 'In your browser', 'dl.web.p': 'This is the demo version: build your city on a ready-made map. Your game is not saved: if you close or reload the page, you start over. On a phone it plays best in landscape.', 'dl.web.b': '▶ Play the demo',
    'dl.win.t': 'PC version', 'dl.win.p': 'Soon you will be able to download Supplyville and install it on your computer. In the meantime, play free in your browser.', 'dl.win.b': '⏳ Coming soon',
    'dl.versions': 'See every development version →',
    'don.title': 'Support development', 'don.p1': "I'm building Supplyville on my own, in my spare time. If you like the project and want to see it grow faster, a small donation helps me a lot to spend more hours on it and add new features.",
    'don.p2': "It's completely optional: the game will keep moving forward anyway. Thanks for being here!", 'don.btn': '☕ Support me on Ko-fi',
    'cat.title': 'Everything in Supplyville', 'cat.sub': 'Homes, trains, roller coasters, nuclear plants... Pick a category and discover over 160 things from the game.', 'cat.prod': 'Products',
    'ck.settings': 'Cookie settings', 'ck.title': '🍪 Do you accept cookies?', 'ck.text': 'We use Google Analytics to see how many people visit and from where, only if you accept. You can change it at the bottom of the page.', 'ck.yes': 'Accept', 'ck.no': 'Decline',
    'foot.contact': 'Contact', 'ct.kick': 'Community', 'ct.title': 'Follow us and write to us', 'soc.go': 'Follow',
    'ct.h': 'Write to us', 'ct.p': 'A question, an idea, a bug, or want to show Supplyville on your channel? Your message reaches us directly.', 'ct.copy': 'Copy', 'ct.copied': 'Copied!',
    'ct.topic': 'What is it about?', 'ct.t1': 'Question', 'ct.t2': 'Idea', 'ct.t3': 'Bug', 'ct.t4': 'Press and creators', 'ct.name': 'Name (optional)', 'ct.mail': 'Your email, if you want a reply', 'ct.msg': 'Message',
    'ct.send': 'Send message', 'ct.sending': 'Sending…', 'ct.ok': 'Message sent. Thanks for writing!', 'ct.err': 'It did not go through: the service is not responding. Send it from your own email, the message is ready.', 'ct.alt': '✉ Open my email', 'ct.need': 'Write your message first.', 'ct.bad': 'Check your email: something is missing.',
    'ct.priv': 'Controller: {o}. We only use your data to read your message and reply; it reaches us through {s}. Details and your rights:', 'priv.link': 'Privacy and cookies', 'ck.more': 'More information',
    'foot.rights': 'All rights reserved.', 'foot.bug': 'Found a bug? Let me know',
  },
};

const ES = {};
document.querySelectorAll('[data-t]').forEach(e => { ES[e.dataset.t] = e.textContent; });
const DOC_LANG = { es: 'es', it: 'it', en: 'en' };
// responsabile dei dati (pagina privacidad/, fatta da tools/privacidad.py, e riga sotto il modulo). Vuoto = nessun nome, solo l'email
// (scelta dell'utente, 30/12/2026); con un nome qui torna da solo in tutti e due i posti
const OWNER = '';

function esc(t) { const d = document.createElement('span'); d.textContent = t; return d.innerHTML; }
let CUR_LANG = 'es';
// clic su un prodotto (schede, merci dentro la catena, "Produce" nel catalogo) → esploratore delle catene (explore.js)
document.addEventListener('click', e => { const g = e.target.closest('[data-g]'); if (g && window.SV_pick) SV_pick(g.dataset.g, !g.closest('.chain-box')); });

function setLang(l) {
  if (!DOC_LANG[l]) l = 'es';
  CUR_LANG = l;
  const d = l === 'es' ? ES : TEXT[l];
  document.querySelectorAll('[data-t]').forEach(e => { const k = e.dataset.t; if (d[k] != null) e.textContent = d[k]; });
  document.documentElement.lang = l;
  document.querySelectorAll('a[href^="privacidad/"]').forEach(a => { a.setAttribute('href', 'privacidad/' + (l === 'es' ? '' : '?l=' + l) + a.hash); });   // la pagina della privacy si apre nella stessa lingua
  document.querySelectorAll('.langs button').forEach(b => b.classList.toggle('on', b.dataset.lang === l));
}

// Il gioco parte nella lingua scelta qui (richiesta dell'utente, 28/12): /jugar/ è sullo stesso sito e legge la lingua da
// localStorage 'citybuilder.lang' (LANG_KEY in js/i18n.js di city-builder). Si scrive quando si preme ES/IT/EN e di nuovo quando si
// preme un pulsante per giocare (se intanto era stata cambiata dal menu del gioco). Chi qui non sceglie niente tiene la lingua che ha già
// nel gioco (la prima volta spagnolo, come il sito).
let langPicked = false;
function gameLang() { if (langPicked) try { localStorage.setItem('citybuilder.lang', CUR_LANG); } catch (e) { /* senza memoria il gioco parte in spagnolo */ } }
document.querySelectorAll('.langs button').forEach(b => b.addEventListener('click', () => { setLang(b.dataset.lang); langPicked = true; gameLang(); }));
document.querySelectorAll('a[href^="jugar/"]').forEach(a => ['click', 'auxclick'].forEach(n => a.addEventListener(n, gameLang)));
// richiesta dell'utente: il sito si apre sempre in spagnolo; le altre lingue con i pulsanti in alto
setLang('es');
if (DONATE_URL) { document.getElementById('donate-link').href = DONATE_URL; document.getElementById('support').hidden = false; }

// ---------- Contatti: il messaggio va all'email del gioco. Con WEB3_KEY passa da Web3Forms (la chiave è pubblica: serve solo a dire a chi mandare);
// senza, da FormSubmit, che da novembre 2026 è spesso bloccato (prova vera del 27/12: errore dopo 62 secondi). Dopo 15 secondi ci si arrende e
// compare il pulsante che apre la posta di chi scrive con il messaggio già dentro ----------
{
  const MAIL = 'supplyville.game@gmail.com', WEB3_KEY = '188067a8-a2b0-4432-b10e-e27207f8a538', WAIT = 15000;
  const VIA = WEB3_KEY ? 'Web3Forms' : 'FormSubmit';   // nome del servizio nella riga sulla privacy
  for (const d of [ES, TEXT.it, TEXT.en]) d['ct.priv'] = d['ct.priv'].replace('{s}', VIA).replace(/^\S+ \{o\}\. /, m => OWNER ? m.replace('{o}', OWNER) : '');
  document.querySelector('.ct-priv span').textContent = ES['ct.priv'];
  // testi che non stanno nella pagina
  Object.assign(ES, { 'ct.copied': '¡Copiado!', 'ct.sending': 'Enviando…', 'ct.ok': '¡Mensaje enviado! Gracias por escribirnos.', 'ct.err': 'No se ha enviado: el servicio no responde. Mándalo desde tu correo, el mensaje ya está preparado.', 'ct.need': 'Escribe primero el mensaje.', 'ct.bad': 'Revisa tu correo: falta algo.' });
  const T = k => (CUR_LANG === 'es' ? ES : TEXT[CUR_LANG])[k];
  const form = document.getElementById('ct-form'), st = document.getElementById('ct-st'), send = document.getElementById('ct-send'), addr = document.getElementById('ct-addr'), copy = document.getElementById('ct-copy'), alt = document.getElementById('ct-alt');
  let stKey = '', busy = false;
  const say = (k, cls) => { stKey = k; st.textContent = k ? T(k) : ''; st.className = 'ct-st ' + (cls || ''); if (k) st.dataset.t = k; else delete st.dataset.t; };   // data-t: cambiando lingua si traduce anche questo
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(MAIL); }
    catch (e) { const r = document.createRange(); r.selectNodeContents(addr); const s = getSelection(); s.removeAllRanges(); s.addRange(r); try { document.execCommand('copy'); } catch (x) {} s.removeAllRanges(); }
    copy.textContent = T('ct.copied'); copy.classList.add('ok');
    setTimeout(() => { copy.textContent = T('ct.copy'); copy.classList.remove('ok'); }, 1800);
  });
  // la lettera vola dal pulsante all'ufficio postale (solo transform/opacity)
  function fly() {
    const env = form.querySelector('.ct-env'), post = document.querySelector('.ct-post');
    if (!env.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const a = send.getBoundingClientRect(), b = post.getBoundingClientRect(), f = form.getBoundingClientRect();
    const x0 = a.left + a.width / 2 - f.left - 30, y0 = a.top - f.top - 10, x1 = b.left + b.width / 2 - f.left - 30, y1 = b.top + b.height * .45 - f.top;
    const top = Math.min(y0, y1) - 60, pt = (x, y, s, r) => `translate(${x}px, ${y}px) scale(${s}) rotate(${r}deg)`;
    env.animate([
      { transform: pt(x0, y0, .4, 0), opacity: 0 }, { transform: pt(x0, y0 - 40, 1.1, -6), opacity: 1, offset: .2 },
      { transform: pt((x0 + x1) / 2, top, 1, 8), opacity: 1, offset: .6 }, { transform: pt(x1, y1, .35, 0), opacity: 1, offset: .94 }, { transform: pt(x1, y1, .2, 0), opacity: 0 },
    ], { duration: 1500, easing: 'ease-in-out' }).onfinish = () => post.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
  }
  form.addEventListener('input', () => { if (stKey && !busy) { say(''); alt.hidden = true; } });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    const v = n => form.elements[n].value.trim(), msg = v('message'), mail = v('email');
    if (!msg) { say('ct.need', 'bad'); form.elements.message.focus(); return; }
    if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) { say('ct.bad', 'bad'); form.elements.email.focus(); return; }
    if (form.elements._honey.value) { say('ct.ok', 'ok'); form.reset(); return; }   // riempito da un robot
    busy = true; send.disabled = true; alt.hidden = true; say('ct.sending');
    const first = msg.split('\n')[0], topic = form.elements.topic.value;
    const subject = 'Supplyville - [' + topic + '] ' + (first.length > 60 ? first.slice(0, 60) + '…' : first);
    const data = { tema: topic, name: v('name') || '-', message: msg, idioma: CUR_LANG };
    if (mail) data.email = mail;   // con questo si risponde direttamente dalla posta
    if (WEB3_KEY) Object.assign(data, { access_key: WEB3_KEY, subject, from_name: 'Supplyville web' });
    else Object.assign(data, { _subject: subject, _template: 'box', _captcha: 'false' });
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), WAIT);
    try {
      const r = await fetch(WEB3_KEY ? 'https://api.web3forms.com/submit' : 'https://formsubmit.co/ajax/' + MAIL, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), signal: ac.signal });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) !== 'true') throw new Error(j.message || r.status);
      form.reset(); say('ct.ok', 'ok'); fly();
    } catch (x) {   // il testo scritto resta; il pulsante apre la posta con il messaggio già dentro (su computer gli indirizzi mailto lunghi non si aprono: si taglia)
      const max = matchMedia('(pointer: coarse)').matches ? 4000 : 1200;
      alt.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(msg.length > max ? msg.slice(0, max) + '…' : msg);
      say('ct.err', 'bad'); alt.hidden = false;
    } finally { clearTimeout(t); busy = false; send.disabled = false; }
  });
}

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
if (ckGet() === 'yes') loadGA(); else if (ckGet() !== 'no') {
  // l'avviso esce passata la copertina (o dopo 20 s): prima copriva la città e la transizione con le nuvole.
  // Prima della scelta Analytics non parte comunque
  const ask = () => { removeEventListener('scroll', onS); clearTimeout(tm); if (!ckGet()) showCookies(true); };
  const pinEl = document.querySelector('.hero-pin'), onS = () => { if (scrollY > pinEl.offsetHeight - innerHeight * 0.7) ask(); }, tm = setTimeout(ask, 20000);
  addEventListener('scroll', onS, { passive: true });
}
