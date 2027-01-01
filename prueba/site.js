// Lingue del sito: lo spagnolo è scritto in prueba/index.html, italiano e inglese qui. Ogni lingua ha il suo indirizzo (/, /it/, /en/:
// richiesta dell'utente del 30/12, per farsi trovare su Google anche in italiano e in inglese): le pagine le scrive tools/porta-prueba.py.
// Link per le donazioni (Ko-fi, pagamenti con Stripe): vuoto = la sezione non si vede
const DONATE_URL = 'https://ko-fi.com/supplyville';

const TEXT = {
  it: {
    'meta.title': 'Supplyville – City builder retro · Demo gratis nel browser', 'a.lang': 'Lingua', 'a.prev': 'Precedente', 'a.next': 'Successivo', 'a.top': 'Torna su',
    'what.kick': 'City builder isometrico · Logistica', 'cat.kick': 'Catalogo', 'prod.kick': 'Filiere produttive', 'gal.kick': 'Galleria',
    'prod.sub': 'Prendi un prodotto dallo scaffale e guarda da dove arriva, quali fabbriche lo lavorano e chi lo compra.',
    'st.1c': 'Il grano della fattoria diventa farina nella fabbrica e la farina diventa pane nel panificio.', 'st.2c': 'Camion su strade e autostrade, navi cargo nel porto: ogni merce arriva dove serve.',
    'st.3c': 'I magazzini tengono la merce e i negozi la vendono ai cittadini dei quartieri.', 'st.4c': 'Con lavoro e negozi pieni arriva più gente: scuole, municipio ed edifici sempre più alti.', 'st.pop': 'Abitanti',
    'dl.kick': 'Versione demo', 'dl.title2': 'Pronto a costruire la tua città?',
    'dl.f1': 'Italiano, spagnolo e inglese', 'dl.f2': 'Computer e telefono', 'dl.f3': 'Niente da installare', 'dl.f4': 'Gratis',
    'foot.tag': 'Il city builder retro dove tutto è collegato.', 'foot.game': 'Il gioco', 'foot.what': "Cos'è", 'foot.more': 'Altro',
    'nav.transport': 'Trasporti', 'tr.title': 'Mezzi di trasporto', 'tr.sub': 'Persone e merci si muovono su strada, rotaia, mare e aria.',
    'nav.game': 'Il gioco', 'nav.cta': 'Gioca la demo ▶', 'hero.more': 'Scopri il gioco',
    'what.title': "Cos'è Supplyville?", 'what.p': 'Un gioco di costruzione e logistica in cui progetti una città produttiva, colleghi le risorse, gestisci le filiere e fai crescere la tua economia.',
    'wf.1': 'Produci', 'wf.1p': 'Coltiva, estrai e fabbrica più di 50 prodotti.', 'wf.2': 'Collega', 'wf.2p': 'Crea strade, binari, porti e reti di trasporto.',
    'wf.3': 'Distribuisci', 'wf.3p': 'Porta i prodotti ai negozi e ai cittadini.', 'wf.4': 'Fai crescere', 'wf.4p': 'Allarga la città e sblocca nuove industrie.',
    'nav.gallery': 'Immagini', 'nav.play': 'Gioca',
    'hero.tagline': 'Costruisci, gestisci e collega la tua città produttiva.',
    'hero.lead': "Un city builder isometrico retro dove ogni prodotto fa la sua strada: dal campo alla fabbrica, dalla fabbrica al negozio e da lì alla tua città.",
    'hero.play': '▶ Gioca la demo',
    'gal.title': 'Immagini del gioco', 'gal.sub': 'Immagini vere del gioco, come lo vedrai nel tuo browser.',
    'gal.1': 'Quartieri pieni di case e negozi', 'gal.2': 'Fattorie, campi coltivati ed energia eolica', 'gal.3': 'Zona industriale accanto alla città',
    'gal.4': 'Il centro con i palazzi alti', 'gal.5': 'Il porto, le navi e il petrolio in mare',
    'dl.web.p': 'Questa è la versione demo: costruisci la tua città su una mappa già pronta. La partita non si salva: se chiudi o ricarichi la pagina, ricominci da capo. Sul telefono si gioca meglio in orizzontale.', 'dl.web.b': '▶ Gioca la demo',
    'don.title': 'Sostieni lo sviluppo', 'don.p1': 'Supplyville lo sto creando da solo, nel tempo libero. Se il progetto ti piace e vuoi vederlo crescere più in fretta, una piccola donazione mi aiuta tantissimo a dedicarci più ore e ad aggiungere nuove funzioni.',
    'don.p2': 'È del tutto volontario: il gioco andrà avanti comunque. Grazie di essere qui!', 'don.btn': '☕ Sostienimi su Ko-fi',
    'cat.title': 'Tutto quello che c\'è in Supplyville', 'cat.sub': 'Case, treni, montagne russe, centrali nucleari... Scegli una categoria e scopri più di 160 elementi del gioco.', 'cat.prod': 'Prodotti',
    'ck.settings': 'Impostazioni dei cookie', 'ck.title': '🍪 Accetti i cookie?', 'ck.text': 'Usiamo Google Analytics per sapere quante persone ci visitano e da dove, solo se accetti. Puoi cambiare idea in fondo alla pagina.', 'ck.yes': 'Accetta', 'ck.no': 'Rifiuta',
    'foot.contact': 'Contatti', 'ct.kick': 'Community', 'ct.title': 'Seguici e scrivici', 'soc.go': 'Segui',
    'ct.h': 'Scrivici', 'ct.p': 'Una domanda, un\'idea, un errore, o vuoi mostrare Supplyville sul tuo canale? Il tuo messaggio ci arriva direttamente.', 'ct.copy': 'Copia', 'ct.copied': 'Copiato!',
    'ct.topic': 'Di che cosa si tratta?', 'ct.t1': 'Domanda', 'ct.t2': 'Idea', 'ct.t3': 'Errore', 'ct.t4': 'Stampa e creator', 'ct.name': 'Nome (facoltativo)', 'ct.mail': 'La tua email, se vuoi una risposta', 'ct.msg': 'Messaggio',
    'ct.send': 'Invia messaggio', 'ct.sending': 'Invio in corso…', 'ct.ok': 'Messaggio inviato. Grazie di averci scritto!', 'ct.err': 'Non è partito: il servizio non risponde. Mandacelo dalla tua posta, il messaggio è già pronto.', 'ct.alt': '✉ Apri la mia posta', 'ct.need': 'Scrivi prima il messaggio.', 'ct.bad': 'Controlla la tua email: manca qualcosa.',
    'ct.priv': 'Titolare: {o}. Usiamo i tuoi dati solo per leggere il tuo messaggio e risponderti; ci arriva tramite {s}. Informazioni e diritti:', 'priv.link': 'Privacy e cookie', 'ck.more': 'Più informazioni',
    'bt.h': 'Vuoi diventare beta tester?', 'bt.p': 'Prova le novità di Supplyville prima di tutti e dicci cosa ne pensi.', 'bt.name': 'Nome', 'bt.mail': 'Email', 'bt.dev': 'Dove giochi?', 'bt.phone': 'Telefono', 'bt.pc': 'PC', 'bt.both': 'Tutti e due',
    'bt.ok': 'Ho almeno 14 anni e accetto che Supplyville mi scriva per la beta e salvi come gioco.', 'bt.send': 'Voglio fare il beta tester', 'bt.no': 'Non adesso', 'bt.close': 'Chiudi', 'bt.foot': 'Diventa beta tester',
    'bt.dh': 'Sei nella lista!', 'bt.dp': 'Grazie, {n}. Ti scriveremo a {m} quando ci sarà qualcosa da provare.', 'bt.see': 'Guarda la pagina',
    'bt.e.name': 'Scrivi il tuo nome.', 'bt.e.email': 'Controlla la tua email: manca qualcosa.', 'bt.e.plays': 'Scegli dove giochi.', 'bt.e.ok': 'Spunta la casella, così possiamo scriverti.', 'bt.err': 'Non è partito: il servizio non risponde. Mandacelo dalla tua posta, è già tutto pronto.',
    'foot.rights': 'Tutti i diritti riservati.',
  },
  en: {
    'meta.title': 'Supplyville – Retro city builder · Free demo in your browser', 'a.lang': 'Language', 'a.prev': 'Previous', 'a.next': 'Next', 'a.top': 'Back to top',
    'what.kick': 'Isometric city builder · Logistics', 'cat.kick': 'Catalogue', 'prod.kick': 'Production chains', 'gal.kick': 'Gallery',
    'prod.sub': 'Take a product off the shelf and see where it comes from, which factories make it and who buys it.',
    'st.1c': 'Wheat from the farm becomes flour in the factory, and flour becomes bread in the bakery.', 'st.2c': 'Trucks on roads and highways, cargo ships in the port: every good gets where it is needed.',
    'st.3c': 'Warehouses store the goods and shops sell them to the citizens of each neighbourhood.', 'st.4c': 'With jobs and full shops more people arrive: schools, a town hall and ever taller buildings.', 'st.pop': 'Residents',
    'dl.kick': 'Demo version', 'dl.title2': 'Ready to build your city?',
    'dl.f1': 'English, Spanish and Italian', 'dl.f2': 'Computer and phone', 'dl.f3': 'Nothing to install', 'dl.f4': 'Free',
    'foot.tag': 'The retro city builder where everything is connected.', 'foot.game': 'The game', 'foot.what': 'What it is', 'foot.more': 'More',
    'nav.transport': 'Transport', 'tr.title': 'Means of transport', 'tr.sub': 'People and goods move by road, rail, sea and air.',
    'nav.game': 'The game', 'nav.cta': 'Play the demo ▶', 'hero.more': 'Discover the game',
    'what.title': 'What is Supplyville?', 'what.p': 'A building and logistics game where you design a productive city, connect resources, run supply chains and grow your economy.',
    'wf.1': 'Produce', 'wf.1p': 'Farm, extract and manufacture over 50 products.', 'wf.2': 'Connect', 'wf.2p': 'Build roads, railways, ports and transport networks.',
    'wf.3': 'Distribute', 'wf.3p': 'Deliver products to shops and citizens.', 'wf.4': 'Grow', 'wf.4p': 'Expand your city and unlock new industries.',
    'nav.gallery': 'Screenshots', 'nav.play': 'Play',
    'hero.tagline': 'Build, manage and connect your own supply city.',
    'hero.lead': 'A retro isometric city builder where every product finds its way: from the field to the factory, from the factory to the shop, and on to your city.',
    'hero.play': '▶ Play the demo',
    'gal.title': 'Screenshots', 'gal.sub': 'Real screenshots of the game, exactly as you will see it in your browser.',
    'gal.1': 'Neighbourhoods packed with houses and shops', 'gal.2': 'Farms, crop fields and wind power', 'gal.3': 'Industrial zone next to the city',
    'gal.4': 'Downtown with the tall buildings', 'gal.5': 'The port, ships and offshore oil',
    'dl.web.p': 'This is the demo version: build your city on a ready-made map. Your game is not saved: if you close or reload the page, you start over. On a phone it plays best in landscape.', 'dl.web.b': '▶ Play the demo',
    'don.title': 'Support development', 'don.p1': "I'm building Supplyville on my own, in my spare time. If you like the project and want to see it grow faster, a small donation helps me a lot to spend more hours on it and add new features.",
    'don.p2': "It's completely optional: the game will keep moving forward anyway. Thanks for being here!", 'don.btn': '☕ Support me on Ko-fi',
    'cat.title': 'Everything in Supplyville', 'cat.sub': 'Homes, trains, roller coasters, nuclear plants... Pick a category and discover over 160 things from the game.', 'cat.prod': 'Products',
    'ck.settings': 'Cookie settings', 'ck.title': '🍪 Do you accept cookies?', 'ck.text': 'We use Google Analytics to see how many people visit and from where, only if you accept. You can change it at the bottom of the page.', 'ck.yes': 'Accept', 'ck.no': 'Decline',
    'foot.contact': 'Contact', 'ct.kick': 'Community', 'ct.title': 'Follow us and write to us', 'soc.go': 'Follow',
    'ct.h': 'Write to us', 'ct.p': 'A question, an idea, a bug, or want to show Supplyville on your channel? Your message reaches us directly.', 'ct.copy': 'Copy', 'ct.copied': 'Copied!',
    'ct.topic': 'What is it about?', 'ct.t1': 'Question', 'ct.t2': 'Idea', 'ct.t3': 'Bug', 'ct.t4': 'Press and creators', 'ct.name': 'Name (optional)', 'ct.mail': 'Your email, if you want a reply', 'ct.msg': 'Message',
    'ct.send': 'Send message', 'ct.sending': 'Sending…', 'ct.ok': 'Message sent. Thanks for writing!', 'ct.err': 'It did not go through: the service is not responding. Send it from your own email, the message is ready.', 'ct.alt': '✉ Open my email', 'ct.need': 'Write your message first.', 'ct.bad': 'Check your email: something is missing.',
    'ct.priv': 'Controller: {o}. We only use your data to read your message and reply; it reaches us through {s}. Details and your rights:', 'priv.link': 'Privacy and cookies', 'ck.more': 'More information',
    'bt.h': 'Want to be a beta tester?', 'bt.p': 'Try what\'s new in Supplyville before anyone else and tell us what you think.', 'bt.name': 'Name', 'bt.mail': 'Email', 'bt.dev': 'Where do you play?', 'bt.phone': 'Phone', 'bt.pc': 'PC', 'bt.both': 'Both',
    'bt.ok': 'I\'m 14 or older. Supplyville can email me about the beta and save how I play.', 'bt.send': 'I want to be a beta tester', 'bt.no': 'Not now', 'bt.close': 'Close', 'bt.foot': 'Become a beta tester',
    'bt.dh': 'You are on the list!', 'bt.dp': 'Thanks, {n}. We will write to {m} when there is something to try.', 'bt.see': 'See the page',
    'bt.e.name': 'Write your name.', 'bt.e.email': 'Check your email: something is missing.', 'bt.e.plays': 'Choose where you play.', 'bt.e.ok': 'Tick the box so we can write to you.', 'bt.err': 'It was not sent: the service is not responding. Send it from your own email, it is all ready.',
    'foot.rights': 'All rights reserved.',
  },
};

// tra i due segni: tools/porta-prueba.py mette al suo posto i testi spagnoli già scritti (nelle pagine /it/ e /en/ non si possono leggere)
/*ES*/const ES = {};
document.querySelectorAll('[data-t]').forEach(e => { ES[e.dataset.t] = e.textContent; });
document.querySelectorAll('[data-ta]').forEach(e => { ES[e.dataset.ta] = e.getAttribute('aria-label'); });/*ES*/
TEXT.es = ES;
// indirizzo di ogni lingua; nella pagina di prova l'indirizzo non cambia
const ADDR = /^\/((it|en)\/)?(index\.html)?$/.test(location.pathname) ? { es: '/', it: '/it/', en: '/en/' } : null;
// responsabile dei dati (pagina privacidad/, fatta da tools/privacidad.py, e riga sotto il modulo). Vuoto = nessun nome, solo l'email
// (scelta dell'utente, 30/12/2026); con un nome qui torna da solo in tutti e due i posti
const OWNER = '';

function esc(t) { const d = document.createElement('span'); d.textContent = t; return d.innerHTML; }
let CUR_LANG = 'es';
// clic su un prodotto (schede, merci dentro la catena, "Produce" nel catalogo) → esploratore delle catene (explore.js)
document.addEventListener('click', e => { const g = e.target.closest('[data-g]'); if (g && window.SV_pick) SV_pick(g.dataset.g, !g.closest('.chain-box')); });

function setLang(l) {
  if (!TEXT[l]) l = 'es';
  CUR_LANG = l;
  const d = TEXT[l];
  document.querySelectorAll('[data-t]').forEach(e => { const k = e.dataset.t; if (d[k] != null) e.textContent = d[k]; });
  document.querySelectorAll('[data-ta]').forEach(e => e.setAttribute('aria-label', d[e.dataset.ta]));
  document.documentElement.lang = l;
  document.querySelectorAll('a[href^="privacidad/"]').forEach(a => { a.setAttribute('href', 'privacidad/' + (l === 'es' ? '' : '?l=' + l) + a.hash); });   // la pagina della privacy si apre nella stessa lingua
  document.querySelectorAll('.langs a').forEach(b => { b.classList.toggle('on', b.dataset.lang === l); if (b.dataset.lang === l) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
}
// l'indirizzo segue la lingua senza ricaricare la pagina: ricaricando, tornando indietro dal gioco o mandando il link resta quella lingua
// (il telefono condivide l'indirizzo scritto in canonical, quindi cambia anche quello)
function setAddr(l) {
  if (!ADDR) return;
  try { history.replaceState(history.state, '', ADDR[l] + location.search + location.hash); } catch (e) { return; }
  const u = 'https://www.supplyville.com' + ADDR[l];
  document.querySelector('link[rel="canonical"]').href = u; document.querySelector('meta[property="og:url"]').content = u;
}

// Il gioco parte nella lingua scelta qui (richiesta dell'utente, 28/12): /jugar/ è sullo stesso sito e legge la lingua da
// localStorage 'citybuilder.lang' (LANG_KEY in js/i18n.js di city-builder). Si scrive quando si preme ES/IT/EN e di nuovo quando si
// preme un pulsante per giocare (se intanto era stata cambiata dal menu del gioco). Chi arriva su /it/ o /en/ (per esempio da Google) ha già
// scelto. Chi apre la pagina spagnola e non sceglie niente tiene la lingua che ha già nel gioco (la prima volta spagnolo, come il sito).
let langPicked = document.documentElement.lang !== 'es';
function gameLang() { if (langPicked) try { localStorage.setItem('citybuilder.lang', CUR_LANG); } catch (e) { /* senza memoria il gioco parte in spagnolo */ } }
document.querySelectorAll('.langs a').forEach(b => b.addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;   // apri in un'altra scheda: ci pensa il browser
  e.preventDefault(); setLang(b.dataset.lang); setAddr(b.dataset.lang); langPicked = true; gameLang();
}));
document.querySelectorAll('a[href^="jugar/"]').forEach(a => ['click', 'auxclick'].forEach(n => a.addEventListener(n, gameLang)));
// www.supplyville.com si apre SEMPRE in spagnolo (richiesta dell'utente): mai mandare da soli a /it/ o /en/ secondo la lingua del browser
for (const l in TEXT) TEXT[l]['ct.priv'] = TEXT[l]['ct.priv'].replace('{s}', 'Web3Forms').replace(/^\S+ \{o\}\. /, m => OWNER ? m.replace('{o}', OWNER) : '');
setLang(document.documentElement.lang);
if (DONATE_URL) { document.getElementById('donate-link').href = DONATE_URL; document.getElementById('support').hidden = false; }

// ---------- Contatti: il messaggio va all'email del gioco con Web3Forms (WEB3_KEY è pubblica: serve solo a dire a chi mandare; la stessa di "Segnala un
// bug" nel gioco). Prima c'era FormSubmit, che da novembre 2026 è spesso bloccato. Dopo 15 secondi ci si arrende e compare il pulsante che apre la posta
// di chi scrive con il messaggio già dentro ----------
const MAIL = 'supplyville.game@gmail.com', WEB3_KEY = '188067a8-a2b0-4432-b10e-e27207f8a538', WAIT = 15000, MAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
async function sendMail(data) {   // dà errore se il messaggio non è partito
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), WAIT);
  try {
    const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...data, access_key: WEB3_KEY, from_name: 'Supplyville web' }), signal: ac.signal });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || String(j.success) !== 'true') throw new Error(j.message || r.status);
  } finally { clearTimeout(t); }
}
{
  // testi che non stanno nella pagina
  Object.assign(ES, { 'ct.copied': '¡Copiado!', 'ct.sending': 'Enviando…', 'ct.ok': '¡Mensaje enviado! Gracias por escribirnos.', 'ct.err': 'No se ha enviado: el servicio no responde. Mándalo desde tu correo, el mensaje ya está preparado.', 'ct.need': 'Escribe primero el mensaje.', 'ct.bad': 'Revisa tu correo: falta algo.' });
  const T = k => TEXT[CUR_LANG][k];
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
    if (mail && !MAIL_OK.test(mail)) { say('ct.bad', 'bad'); form.elements.email.focus(); return; }
    if (form.elements._honey.value) { say('ct.ok', 'ok'); form.reset(); return; }   // riempito da un robot
    busy = true; send.disabled = true; alt.hidden = true; say('ct.sending');
    const first = msg.split('\n')[0], topic = form.elements.topic.value;
    const subject = 'Supplyville - [' + topic + '] ' + (first.length > 60 ? first.slice(0, 60) + '…' : first);
    const data = { subject, tema: topic, name: v('name') || '-', message: msg, idioma: CUR_LANG };
    if (mail) data.email = mail;   // con questo si risponde direttamente dalla posta
    try {
      await sendMail(data);
      form.reset(); say('ct.ok', 'ok'); fly();
    } catch (x) {   // il testo scritto resta; il pulsante apre la posta con il messaggio già dentro (su computer gli indirizzi mailto lunghi non si aprono: si taglia)
      const max = matchMedia('(pointer: coarse)').matches ? 4000 : 1200;
      alt.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(msg.length > max ? msg.slice(0, max) + '…' : msg);
      say('ct.err', 'bad'); alt.hidden = false;
    } finally { busy = false; send.disabled = false; }
  });
}

// ---------- Beta tester (richiesta dell'utente, 01/01/2027): il modulo si apre appena si entra nella pagina ----------
// Una volta sola per browser: 'supplyville.beta' = 'no' (chiuso) | 'si' (inviato). Si riapre dal fondo pagina o con …/#beta (link per i social).
// Nella pagina di prova (ADDR vuoto) si apre sempre. Chi arriva con un link a un punto preciso (…/#contacto) non lo vede: cercava quello.
// Ogni iscrizione è una riga della tabella Google "Supplyville – Beta tester" dell'account del gioco (programma: tools/beta-tester.gs). Se la tabella non
// risponde arriva per email come i contatti, con [Beta tester] nell'oggetto (lì contano i 250 messaggi al mese di Web3Forms) e va aggiunta a mano.
const BETA_URL = 'https://script.google.com/macros/s/AKfycbxYnMYzwSLGSOCV3Bl8lI2oV2ViZHUPo0-V1sLO2oNvtgMmiHoaLAoSeGemWHh2XlNA/exec';   // indirizzo dell'App web; lo stesso è in test/index.html
{
  Object.assign(ES, { 'bt.dp': 'Gracias, {n}. Te escribiremos a {m} cuando haya algo que probar.', 'bt.e.name': 'Escribe tu nombre.', 'bt.e.email': 'Revisa tu correo: falta algo.', 'bt.e.plays': 'Elige dónde juegas.', 'bt.e.ok': 'Marca la casilla para que podamos escribirte.', 'bt.err': 'No se ha enviado: el servicio no responde. Mándalo desde tu correo, ya está todo preparado.' });
  const $ = id => document.getElementById(id), T = k => TEXT[CUR_LANG][k], KEY = 'supplyville.beta', HASH = '#beta';
  const win = $('beta-win'), form = $('bt-form'), done = $('bt-done'), st = $('bt-st'), send = $('bt-send'), alt = $('bt-alt'), F = form.elements;
  const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } }, set = v => { try { localStorage.setItem(KEY, v); } catch (e) { /* si aprirà anche la prossima volta */ } };
  let busy = false;
  async function toSheet(d) {   // true = scritto nella tabella. Testo semplice: con application/json il browser chiederebbe prima un permesso che Google non dà
    if (!BETA_URL) return false;
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), WAIT);
    try { const r = await fetch(BETA_URL, { method: 'POST', body: JSON.stringify(d), credentials: 'omit', signal: ac.signal }); return (await r.json()).ok === true; }
    catch (e) { return false; } finally { clearTimeout(t); }
  }
  const say = (k, bad) => { st.textContent = k ? T(k) : ''; st.className = 'ct-st' + (bad ? ' bad' : ''); };
  function open() {
    if (win.open || !win.showModal) return;
    const city = win.querySelector('.bt-city'), plane = win.querySelector('.bt-plane');
    if (!city.src) { city.src = document.querySelector('.t-all').currentSrc || 'img/v6/town-1300.webp?v=3'; plane.src = 'img/v6/plane.webp'; }   // gli stessi file della copertina: niente da scaricare in più
    form.hidden = false; done.hidden = true; say(''); alt.hidden = true;
    document.documentElement.classList.add('bt-on'); win.showModal(); win.scrollTop = 0; $('bt-h').focus({ preventScroll: true });
  }
  win.addEventListener('close', () => {
    document.documentElement.classList.remove('bt-on'); if (get() !== 'si') set('no');
    if (location.hash === HASH) history.replaceState(history.state, '', location.pathname + location.search);
  });
  const close = () => win.close();
  [win.querySelector('.bt-x'), $('bt-no'), $('bt-see')].forEach(b => b.addEventListener('click', close));
  win.addEventListener('click', e => { if (e.target === win && !F.name.value && !F.email.value) close(); });   // clic fuori: solo se non c'è niente di scritto
  document.querySelectorAll('a[href$="#beta"]:not([target])').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(); }));
  addEventListener('hashchange', () => { if (location.hash === HASH) open(); });
  form.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); if (!busy) { say(''); alt.hidden = true; } });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    const name = F.name.value.trim(), email = F.email.value.trim(), plays = F.plays.value;
    const bad = !name ? 'name' : !MAIL_OK.test(email) ? 'email' : !plays ? 'plays' : !F.ok.checked ? 'ok' : '';
    if (bad) { const f = bad === 'plays' ? F.plays[0] : F[bad]; if (bad !== 'plays') f.setAttribute('aria-invalid', 'true'); say('bt.e.' + bad, true); f.focus(); return; }
    busy = true; send.disabled = true; alt.hidden = true; say('ct.sending');
    const subject = 'Supplyville - [Beta tester] ' + name + ' · ' + plays;
    try {
      if (!F._honey.value && !await toSheet({ a: 'iscrivi', name, email, plays, lang: CUR_LANG, ok: true, dati: true })) await sendMail({ subject, name, email, juega_en: plays, idioma: CUR_LANG, message: 'Quiere ser beta tester. Juega en: ' + plays + '. Ha aceptado que le escribamos sobre la beta y guardemos cómo juega, y dice que tiene 14 años o más.' });
      set('si'); $('bt-dp').textContent = T('bt.dp').replace('{n}', () => name).replace('{m}', () => email);
      form.reset(); say(''); form.hidden = true; done.hidden = false; win.scrollTop = 0; $('bt-dh').focus({ preventScroll: true });
    } catch (x) {
      alt.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(name + '\n' + email + '\n' + plays);
      say('bt.err', true); alt.hidden = false;
    } finally { busy = false; send.disabled = false; }
  });
  if (location.hash === HASH) open();
  else if (!location.hash && (!ADDR || !get())) setTimeout(open, 900);   // prima si vede la copertina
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
