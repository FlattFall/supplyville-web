#!/usr/bin/env python3
# Scrive privacidad/index.html ("Privacidad y cookies", nelle tre lingue) con i testi qui sotto.
#   python3 tools/privacidad.py
# Il nome del responsabile sta in UN posto solo: OWNER in prueba/site.js (va anche nella riga sotto il modulo dei contatti).
# Vuoto = la sezione diventa "Contacto" con la sola email (scelta dell'utente, 30/12/2026).
# REGOLA: quello che c'è scritto deve essere vero. Se cambia un servizio (modulo, statistiche, "Segnala un bug" del gioco) o una
# chiave di localStorage, si cambia anche qui e si aggiorna DATE.
import re, pathlib, html as H
R = pathlib.Path(__file__).resolve().parent.parent
OWNER = re.search(r"const OWNER = '([^']*)'", (R / 'prueba/site.js').read_text(encoding='utf-8')).group(1)
DATE = {'es': '1 de enero de 2027', 'it': '1 gennaio 2027', 'en': '1 January 2027'}
MAIL = '<a href="mailto:supplyville.game@gmail.com">supplyville.game@gmail.com</a>'
own = f'<b>{H.escape(OWNER)}</b>'
A = lambda u, t: f'<a href="{u}" target="_blank" rel="noopener">{t}</a>'
W3, GC = A('https://web3forms.com/privacy', 'Web3Forms'), A('https://www.goatcounter.com/privacy', 'GoatCounter')
GA, GM, GS, GH = A('https://policies.google.com/privacy', 'Google Analytics'), A('https://policies.google.com/privacy', 'Gmail'), A('https://policies.google.com/privacy', 'Google Sheets'), A('https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement', 'GitHub Pages')
AEPD = A('https://www.aepd.es', 'www.aepd.es')

T = {}
T['es'] = dict(
  title='Privacidad y cookies', back='← Volver a Supplyville', upd='Última actualización:',
  short_h='En pocas palabras', short=[
    'Solo recibimos tu nombre, tu correo o tu mensaje si nos escribes o te apuntas como beta tester.',
    'Si juegas a la versión de prueba como beta tester, guardamos cómo juegas, solo si nos has dicho que sí.',
    'Las cookies de Google Analytics se guardan solo si las aceptas. Puedes cambiar de idea aquí abajo.',
    'No hay publicidad y no vendemos tus datos.'],
  who_h='Quién es el responsable', who=f'El responsable de tus datos en www.supplyville.com es {own}. Para cualquier cosa sobre tus datos, escribe a {MAIL}.',
  what_h='Qué datos usamos y para qué', lab=('Qué datos', 'Para qué', 'Base legal', 'Por dónde pasan', 'Cuánto tiempo'),
  what=[
   ('Si nos escribes desde el formulario', 'El tema, el mensaje y el idioma de la página. El nombre y el correo son opcionales: sin correo no podemos responderte.', 'Leer tu mensaje y responderte.', 'Tu consentimiento al enviarlo.', f'Llega a nuestro correo ({GM}) a través de {W3}, que también registra tu dirección IP, el navegador, la hora y la página de origen.', 'En nuestro correo, mientras haga falta para atender tu mensaje. Web3Forms guarda su copia hasta 3 años. Puedes pedirnos que lo borremos cuando quieras.'),
   ('Si te apuntas como beta tester', 'Tu nombre, tu correo, si juegas en el móvil o en el PC y el idioma de la página. Si te damos acceso, también tu contraseña personal y cuándo y cuántas veces abres el juego con ella.', 'Escribirte sobre la beta, darte acceso y saber quién la está probando.', 'Tu consentimiento al marcar la casilla.', f'Una tabla de {GS} en nuestra cuenta, que solo vemos nosotros. Si no responde, los datos llegan a nuestro correo ({GM}) a través de {W3}, que también registra tu dirección IP, el navegador, la hora y la página de origen.', 'Hasta que termine la beta o nos pidas que te borremos de la lista. Si tus datos han pasado por Web3Forms, su copia dura hasta 3 años.'),
   ('Si juegas a la versión de prueba como beta tester', 'Lo que pasa en tus partidas: qué construyes y cuándo, dinero, habitantes, duración, tutorial, ventanas que abres, mensajes y errores del juego, y una copia de la ciudad con los nombres que le pongas. También el tipo de dispositivo, el navegador, el tamaño de la pantalla y la velocidad a la que va el juego.', 'Entender cómo se juega y mejorar el juego.', 'Tu consentimiento, al apuntarte o la primera vez que entras. Puedes retirarlo cuando quieras escribiéndonos.', f'La misma tabla de {GS}, unido a tu nombre. Solo la vemos nosotros.', 'Hasta que termine la beta o nos pidas que lo borremos. De la copia de la ciudad guardamos solo la última, y solo de las 200 partidas más recientes.'),
   ('Si informas de un fallo en la demo', 'Lo que escribes y, si quieres, tu nombre. Si dejas marcada la casilla de información del juego: versión, idioma, navegador, tamaño de pantalla, estado de la partida y errores.', 'Encontrar y arreglar el fallo.', 'Tu consentimiento al enviarlo.', f'Llega a nuestro correo ({GM}) a través de {W3}, que también registra tu dirección IP, el navegador, la hora y la página de origen.', 'En nuestro correo, mientras haga falta para arreglar el fallo. Web3Forms guarda su copia hasta 3 años.'),
   ('Si aceptas las cookies', 'Las páginas que visitas, el tipo de dispositivo, tu ubicación aproximada y un número al azar que distingue tu navegador.', 'Saber cuántas personas nos visitan y desde dónde.', 'Tu consentimiento. Sin él, Google Analytics no se carga.', f'{GA}, de Google.', 'Las cookies duran hasta 2 años, o hasta que las rechaces.'),
   ('Para contar las visitas sin cookies', 'La página, la web de la que vienes, el navegador, el tamaño de pantalla y el país o la región.', 'Tener un recuento general de visitas.', 'Nuestro interés legítimo en saber si la web se usa. Puedes oponerte escribiéndonos.', f'{GC}, que no guarda tu dirección IP ni pone cookies.', 'Solo quedan totales, que no permiten identificarte.'),
   ('Para mostrarte la web', 'Tu dirección IP.', 'Enviarte las páginas y proteger el servicio.', 'Nuestro interés legítimo en que la web funcione y sea segura.', f'{GH}, donde está alojada la web.', 'Lo que establece GitHub. Nosotros no vemos esos registros.')],
  what_end='No tomamos decisiones automáticas sobre ti.',
  ck_h='Cookies y memoria del navegador', ck_p='Las cookies son pequeños archivos que una web guarda en tu navegador. La memoria del navegador es parecida, pero lo que se guarda en ella se queda en tu dispositivo.',
  ck_lab=('Nombre', 'De quién es', 'Para qué sirve', 'Cuánto dura'),
  ck=[('_ga', 'Google Analytics', 'Distinguir a un visitante de otro. Solo si aceptas.', '2 años'), ('_ga_6P6BSCXYS7', 'Google Analytics', 'Recordar tu visita mientras pasas de una página a otra. Solo si aceptas.', '2 años'),
      ('supplyville.cookies', 'Supplyville (memoria)', 'Recordar si has aceptado o rechazado las cookies.', 'Hasta que la borres'), ('supplyville.beta', 'Supplyville (memoria)', 'Recordar si ya has visto la ventana de beta tester, para no volver a abrirla.', 'Hasta que la borres'), ('supplyville.test', 'Supplyville (memoria)', 'Solo para beta testers: recordar en este dispositivo tu contraseña y si podemos guardar cómo juegas.', 'Hasta que la borres'), ('citybuilder.lang<br>citybuilder.settings<br>citybuilder.tutorial', 'Supplyville (memoria)', 'Recordar el idioma, las opciones y el tutorial de la demo.', 'Hasta que la borres')],
  ck_ch='Tu elección', ck_st=('Todavía no has elegido: las cookies de Google Analytics están apagadas.', 'Has aceptado las cookies de Google Analytics.', 'Has rechazado las cookies de Google Analytics.'), yes='Aceptar', no='Rechazar',
  ck_del='También puedes borrar las cookies y la memoria desde los ajustes de tu navegador.',
  out_h='Fuera de la Unión Europea', out='Google y GitHub son empresas de Estados Unidos, y Web3Forms trabaja desde India. Cuando tus datos salen de la Unión Europea, estos servicios aplican las garantías que prevé el RGPD, como las cláusulas contractuales tipo.',
  link_h='Enlaces a otras webs', link='Instagram, TikTok, YouTube y Ko-fi tienen sus propias normas de privacidad, que se aplican cuando entras en ellas. Si haces una donación, el pago lo gestiona Ko-fi: nosotros no vemos los datos de tu tarjeta.',
  r_h='Tus derechos', r=f'Puedes pedirnos ver tus datos, corregirlos, borrarlos, limitar su uso, oponerte a que los usemos o recibir una copia. También puedes retirar tu consentimiento cuando quieras. Escribe a {MAIL}: te responderemos en un mes como máximo.', r2=f'Si crees que no hemos respetado tus derechos, puedes reclamar ante la Agencia Española de Protección de Datos ({AEPD}).',
  kid_h='Menores de 14 años', kid='Si tienes menos de 14 años, pide a tu madre, a tu padre o a tu tutor que nos escriba por ti.')
T['it'] = dict(
  title='Privacy e cookie', back='← Torna a Supplyville', upd='Ultimo aggiornamento:',
  short_h='In breve', short=[
    'Riceviamo il tuo nome, la tua email o il tuo messaggio solo se ci scrivi o ti iscrivi come beta tester.',
    'Se giochi alla versione di prova come beta tester salviamo come giochi, solo se ci hai detto di sì.',
    'I cookie di Google Analytics si salvano solo se li accetti. Puoi cambiare idea qui sotto.',
    'Non c\'è pubblicità e non vendiamo i tuoi dati.'],
  who_h='Chi è il responsabile', who=f'Il titolare del trattamento dei tuoi dati su www.supplyville.com è {own}. Per qualsiasi cosa sui tuoi dati, scrivi a {MAIL}.',
  what_h='Quali dati usiamo e perché', lab=('Quali dati', 'Perché', 'Base legale', 'Da dove passano', 'Per quanto tempo'),
  what=[
   ('Se ci scrivi dal modulo', 'L\'argomento, il messaggio e la lingua della pagina. Nome ed email sono facoltativi: senza email non possiamo risponderti.', 'Leggere il tuo messaggio e risponderti.', 'Il tuo consenso quando lo invii.', f'Arriva nella nostra posta ({GM}) tramite {W3}, che registra anche il tuo indirizzo IP, il browser, l\'ora e la pagina di provenienza.', 'Nella nostra posta, finché serve per seguire il tuo messaggio. Web3Forms tiene la sua copia fino a 3 anni. Puoi chiederci di cancellarlo quando vuoi.'),
   ('Se ti iscrivi come beta tester', 'Il tuo nome, la tua email, se giochi sul telefono o sul PC e la lingua della pagina. Se ti diamo l\'accesso, anche la tua password personale e quando e quante volte apri il gioco con quella.', 'Scriverti per la beta, darti l\'accesso e sapere chi la sta provando.', 'Il tuo consenso quando spunti la casella.', f'Una tabella di {GS} nel nostro account, che vediamo solo noi. Se non risponde, i dati arrivano nella nostra posta ({GM}) tramite {W3}, che registra anche il tuo indirizzo IP, il browser, l\'ora e la pagina di provenienza.', 'Finché la beta non finisce o ci chiedi di toglierti dalla lista. Se i dati sono passati da Web3Forms, la sua copia dura fino a 3 anni.'),
   ('Se giochi alla versione di prova come beta tester', 'Quello che succede nelle tue partite: cosa costruisci e quando, soldi, abitanti, durata, tutorial, finestre che apri, messaggi ed errori del gioco, e una copia della città con i nomi che le dai. Anche il tipo di dispositivo, il browser, la grandezza dello schermo e quanto va veloce il gioco.', 'Capire come si gioca e migliorare il gioco.', 'Il tuo consenso, quando ti iscrivi o la prima volta che entri. Puoi ritirarlo quando vuoi scrivendoci.', f'La stessa tabella di {GS}, insieme al tuo nome. La vediamo solo noi.', 'Finché la beta non finisce o ci chiedi di cancellarlo. Della città teniamo solo l\'ultima copia, e solo delle 200 partite più recenti.'),
   ('Se segnali un errore nella demo', 'Quello che scrivi e, se vuoi, il tuo nome. Se lasci spuntata la casella delle informazioni del gioco: versione, lingua, browser, grandezza dello schermo, stato della partita ed errori.', 'Trovare e correggere l\'errore.', 'Il tuo consenso quando la invii.', f'Arriva nella nostra posta ({GM}) tramite {W3}, che registra anche il tuo indirizzo IP, il browser, l\'ora e la pagina di provenienza.', 'Nella nostra posta, finché serve per correggere l\'errore. Web3Forms tiene la sua copia fino a 3 anni.'),
   ('Se accetti i cookie', 'Le pagine che visiti, il tipo di dispositivo, la tua posizione approssimativa e un numero a caso che distingue il tuo browser.', 'Sapere quante persone ci visitano e da dove.', 'Il tuo consenso. Senza, Google Analytics non si carica.', f'{GA}, di Google.', 'I cookie durano fino a 2 anni, o finché non li rifiuti.'),
   ('Per contare le visite senza cookie', 'La pagina, il sito da cui arrivi, il browser, la grandezza dello schermo e il paese o la regione.', 'Avere un conteggio generale delle visite.', 'Il nostro interesse legittimo a sapere se il sito viene usato. Puoi opporti scrivendoci.', f'{GC}, che non conserva il tuo indirizzo IP e non mette cookie.', 'Restano solo i totali, che non permettono di identificarti.'),
   ('Per mostrarti il sito', 'Il tuo indirizzo IP.', 'Inviarti le pagine e proteggere il servizio.', 'Il nostro interesse legittimo a un sito che funzioni e sia sicuro.', f'{GH}, dove si trova il sito.', 'Quello che stabilisce GitHub. Noi non vediamo quei registri.')],
  what_end='Non prendiamo decisioni automatiche su di te.',
  ck_h='Cookie e memoria del browser', ck_p='I cookie sono piccoli file che un sito salva nel tuo browser. La memoria del browser è simile, ma quello che contiene resta sul tuo dispositivo.',
  ck_lab=('Nome', 'Di chi è', 'A cosa serve', 'Quanto dura'),
  ck=[('_ga', 'Google Analytics', 'Distinguere un visitatore da un altro. Solo se accetti.', '2 anni'), ('_ga_6P6BSCXYS7', 'Google Analytics', 'Ricordare la tua visita mentre passi da una pagina all\'altra. Solo se accetti.', '2 anni'),
      ('supplyville.cookies', 'Supplyville (memoria)', 'Ricordare se hai accettato o rifiutato i cookie.', 'Finché non la cancelli'), ('supplyville.beta', 'Supplyville (memoria)', 'Ricordare se hai già visto la finestra dei beta tester, per non riaprirla.', 'Finché non la cancelli'), ('supplyville.test', 'Supplyville (memoria)', 'Solo per i beta tester: ricordare su questo dispositivo la tua password e se possiamo salvare come giochi.', 'Finché non la cancelli'), ('citybuilder.lang<br>citybuilder.settings<br>citybuilder.tutorial', 'Supplyville (memoria)', 'Ricordare la lingua, le opzioni e il tutorial della demo.', 'Finché non la cancelli')],
  ck_ch='La tua scelta', ck_st=('Non hai ancora scelto: i cookie di Google Analytics sono spenti.', 'Hai accettato i cookie di Google Analytics.', 'Hai rifiutato i cookie di Google Analytics.'), yes='Accetta', no='Rifiuta',
  ck_del='Puoi cancellare i cookie e la memoria anche dalle impostazioni del tuo browser.',
  out_h='Fuori dall\'Unione Europea', out='Google e GitHub sono aziende degli Stati Uniti, e Web3Forms lavora dall\'India. Quando i tuoi dati escono dall\'Unione Europea, questi servizi applicano le garanzie previste dal GDPR, come le clausole contrattuali tipo.',
  link_h='Link ad altri siti', link='Instagram, TikTok, YouTube e Ko-fi hanno le loro regole sulla privacy, che valgono quando ci entri. Se fai una donazione, il pagamento lo gestisce Ko-fi: noi non vediamo i dati della tua carta.',
  r_h='I tuoi diritti', r=f'Puoi chiederci di vedere i tuoi dati, correggerli, cancellarli, limitarne l\'uso, opporti al loro uso o riceverne una copia. Puoi anche ritirare il consenso quando vuoi. Scrivi a {MAIL}: ti rispondiamo entro un mese.', r2=f'Se pensi che non abbiamo rispettato i tuoi diritti, puoi fare reclamo all\'autorità spagnola per la protezione dei dati ({AEPD}) o a quella del tuo paese.',
  kid_h='Meno di 14 anni', kid='Se hai meno di 14 anni, chiedi a un genitore o a chi si occupa di te di scriverci al posto tuo.')
T['en'] = dict(
  title='Privacy and cookies', back='← Back to Supplyville', upd='Last updated:',
  short_h='In short', short=[
    'We only receive your name, email or message if you write to us or sign up as a beta tester.',
    'If you play the test version as a beta tester, we save how you play, only if you said yes.',
    'Google Analytics cookies are saved only if you accept them. You can change your mind below.',
    'There are no ads and we do not sell your data.'],
  who_h='Who is responsible', who=f'The controller of your data on www.supplyville.com is {own}. For anything about your data, write to {MAIL}.',
  what_h='What data we use and why', lab=('What data', 'Why', 'Legal basis', 'Where it goes', 'How long'),
  what=[
   ('If you write to us with the form', 'The topic, the message and the page language. Your name and email are optional: without an email we cannot reply.', 'To read your message and reply.', 'Your consent when you send it.', f'It reaches our mailbox ({GM}) through {W3}, which also records your IP address, browser, the time and the page you came from.', 'In our mailbox, for as long as we need it to deal with your message. Web3Forms keeps its copy for up to 3 years. You can ask us to delete it at any time.'),
   ('If you sign up as a beta tester', 'Your name, your email, whether you play on phone or PC, and the page language. If we give you access, also your personal password and when and how often you open the game with it.', 'To write to you about the beta, give you access and know who is trying it.', 'Your consent when you tick the box.', f'A {GS} table in our account that only we can see. If it does not respond, the data reaches our mailbox ({GM}) through {W3}, which also records your IP address, browser, the time and the page you came from.', 'Until the beta ends or you ask us to take you off the list. If your data went through Web3Forms, its copy lasts up to 3 years.'),
   ('If you play the test version as a beta tester', 'What happens in your games: what you build and when, money, residents, how long you play, the tutorial, windows you open, game messages and errors, and a copy of the city with the names you give it. Also your type of device, browser, screen size and how fast the game runs.', 'To understand how people play and improve the game.', 'Your consent, when you sign up or the first time you enter. You can withdraw it at any time by writing to us.', f'The same {GS} table, next to your name. Only we can see it.', 'Until the beta ends or you ask us to delete it. We keep only the latest copy of each city, and only for the 200 most recent games.'),
   ('If you report a bug in the demo', 'What you write and, if you like, your name. If you leave the game information box ticked: version, language, browser, screen size, state of your game and errors.', 'To find and fix the bug.', 'Your consent when you send it.', f'It reaches our mailbox ({GM}) through {W3}, which also records your IP address, browser, the time and the page you came from.', 'In our mailbox, for as long as we need it to fix the bug. Web3Forms keeps its copy for up to 3 years.'),
   ('If you accept cookies', 'The pages you visit, your type of device, your approximate location and a random number that tells your browser apart.', 'To know how many people visit us and from where.', 'Your consent. Without it, Google Analytics does not load.', f'{GA}, by Google.', 'The cookies last up to 2 years, or until you decline them.'),
   ('To count visits without cookies', 'The page, the site you came from, your browser, your screen size and your country or region.', 'To have an overall count of visits.', 'Our legitimate interest in knowing whether the site is used. You can object by writing to us.', f'{GC}, which does not store your IP address or set cookies.', 'Only totals remain, and they cannot identify you.'),
   ('To show you the site', 'Your IP address.', 'To send you the pages and protect the service.', 'Our legitimate interest in a site that works and is secure.', f'{GH}, where the site is hosted.', 'As set by GitHub. We cannot see those records.')],
  what_end='We make no automated decisions about you.',
  ck_h='Cookies and browser storage', ck_p='Cookies are small files that a site saves in your browser. Browser storage is similar, but what it holds stays on your device.',
  ck_lab=('Name', 'Whose it is', 'What it is for', 'How long it lasts'),
  ck=[('_ga', 'Google Analytics', 'Tells one visitor from another. Only if you accept.', '2 years'), ('_ga_6P6BSCXYS7', 'Google Analytics', 'Remembers your visit as you move between pages. Only if you accept.', '2 years'),
      ('supplyville.cookies', 'Supplyville (storage)', 'Remembers whether you accepted or declined cookies.', 'Until you delete it'), ('supplyville.beta', 'Supplyville (storage)', 'Remembers that you have already seen the beta tester window, so it does not open again.', 'Until you delete it'), ('supplyville.test', 'Supplyville (storage)', 'For beta testers only: remembers your password on this device and whether we may save how you play.', 'Until you delete it'), ('citybuilder.lang<br>citybuilder.settings<br>citybuilder.tutorial', 'Supplyville (storage)', 'Remembers the language, options and tutorial of the demo.', 'Until you delete it')],
  ck_ch='Your choice', ck_st=('You have not chosen yet: Google Analytics cookies are off.', 'You have accepted Google Analytics cookies.', 'You have declined Google Analytics cookies.'), yes='Accept', no='Decline',
  ck_del='You can also delete cookies and storage in your browser settings.',
  out_h='Outside the European Union', out='Google and GitHub are companies in the United States, and Web3Forms works from India. When your data leaves the European Union, these services apply the safeguards set out in the GDPR, such as standard contractual clauses.',
  link_h='Links to other sites', link='Instagram, TikTok, YouTube and Ko-fi have their own privacy rules, which apply when you visit them. If you donate, Ko-fi handles the payment: we never see your card details.',
  r_h='Your rights', r=f'You can ask us to show you your data, correct it, delete it, limit its use, stop using it or give you a copy. You can also withdraw your consent at any time. Write to {MAIL}: we will reply within one month.', r2=f'If you think we have not respected your rights, you can complain to the Spanish data protection authority ({AEPD}) or to the one in your country.',
  kid_h='Under 14', kid='If you are under 14, ask a parent or guardian to write to us for you.')

if not OWNER:
    T['es'].update(who_h='Contacto', who=f'Para cualquier cosa sobre tus datos en www.supplyville.com, escribe a {MAIL}.')
    T['it'].update(who_h='Contatto', who=f'Per qualsiasi cosa sui tuoi dati su www.supplyville.com, scrivi a {MAIL}.')
    T['en'].update(who_h='Contact', who=f'For anything about your data on www.supplyville.com, write to {MAIL}.')

def art(l):
    t = T[l]; cards = ''.join(f'<div class="use{" beta" if i == 1 else ""}"><h3>' + w[0] + '</h3><dl>' + ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in zip(t['lab'], w[1:])) + '</dl></div>' for i, w in enumerate(t['what']))   # .beta: qui porta il link …/privacidad/#beta
    rows = ''.join('<tr>' + ''.join((f'<th scope="row" data-l="{t["ck_lab"][i]}"><code>{c}</code></th>' if i == 0 else f'<td data-l="{t["ck_lab"][i]}">{c}</td>') for i, c in enumerate(r)) + '</tr>' for r in t['ck'])
    st = ''.join(f'<span data-s="{k}"{"" if i == 0 else " hidden"}>{x}</span>' for i, (k, x) in enumerate(zip(['', 'yes', 'no'], t['ck_st'])))
    return f'''<article lang="{l}" data-title="{t['title']}"{'' if l == 'es' else ' hidden'}>
<a class="back" href="../{'' if l == 'es' else l + '/'}">{t['back']}</a>
<h1>{t['title']}</h1>
<p class="upd">{t['upd']} {DATE[l]}</p>
<section class="box short"><h2>{t['short_h']}</h2><ul>{''.join(f'<li>{x}</li>' for x in t['short'])}</ul></section>
<section><h2>{t['who_h']}</h2><p>{t['who']}</p></section>
<section><h2>{t['what_h']}</h2>{cards}<p>{t['what_end']}</p></section>
<section class="ck"><h2>{t['ck_h']}</h2><p>{t['ck_p']}</p>
<table><thead><tr>{''.join(f'<th scope="col">{x}</th>' for x in t['ck_lab'])}</tr></thead><tbody>{rows}</tbody></table>
<div class="box choice"><h3>{t['ck_ch']}</h3><p class="st" role="status" aria-live="polite">{st}</p><div class="btns"><button type="button" data-c="yes">{t['yes']}</button><button type="button" data-c="no">{t['no']}</button></div></div>
<p>{t['ck_del']}</p></section>
<section><h2>{t['out_h']}</h2><p>{t['out']}</p></section>
<section><h2>{t['link_h']}</h2><p>{t['link']}</p></section>
<section><h2>{t['r_h']}</h2><p>{t['r']}</p><p>{t['r2']}</p></section>
<section><h2>{t['kid_h']}</h2><p>{t['kid']}</p></section>
</article>'''

CSS = '''@font-face{font-family:Inter;font-weight:100 900;font-display:swap;src:url(../fonts/inter.woff2) format('woff2')}
@font-face{font-family:'Press Start 2P';font-display:swap;src:url(../fonts/press.woff2) format('woff2')}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}[hidden]{display:none!important}
body{margin:0;background:#fff8e7;color:#23273a;font:500 17px/1.6 Inter,system-ui,sans-serif}
header{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:12px;padding:10px 20px;background:#1c1e30;border-bottom:4px solid #111}
.brand{display:flex;align-items:center;gap:10px;margin-right:auto;color:#ffd23f;font:400 14px 'Press Start 2P',monospace;text-decoration:none}.brand img{border-radius:8px}
.langs{display:flex;border:2px solid #4a5070;border-radius:6px;overflow:hidden}.langs button{min-width:42px;min-height:36px;border:0;background:none;color:#fff;font:800 14px Inter,sans-serif;cursor:pointer}.langs button.on{background:#ffd23f;color:#111}
main{max-width:860px;margin:0 auto;padding:28px 20px 70px}
a{color:#1a4fb8;text-underline-offset:3px;overflow-wrap:anywhere}.back{display:inline-block;padding:8px 0;font-weight:800}
h1{margin:14px 0 6px;font:400 clamp(22px,5vw,36px)/1.4 'Press Start 2P',monospace;color:#111}.upd{margin:0 0 24px;color:#5b6074;font-size:15px}
section{margin:0 0 36px;scroll-margin-top:80px}h2{margin:0 0 10px;font:900 25px/1.25 Inter,sans-serif;color:#111}h3{margin:0 0 10px;font:900 18px/1.3 Inter,sans-serif;color:#111}p{margin:0 0 12px}
.box,.use{background:#fff;border:3px solid #111;border-radius:14px;box-shadow:5px 5px 0 #111;padding:20px 22px}.short{border-top:12px solid #ffd23f}.short ul{margin:0;padding-left:22px}.short li{margin:6px 0}
.use{margin:0 0 18px;scroll-margin-top:80px}dl{margin:0}dl div{display:grid;grid-template-columns:150px 1fr;gap:4px 16px;padding:9px 0;border-top:1px solid #e3dcc6}dl div:first-child{border-top:0;padding-top:0}dl div:last-child{padding-bottom:0}dt{font-weight:800;font-size:15px;line-height:1.7}dd{margin:0}
table{width:100%;margin:0 0 20px;border-collapse:separate;border-spacing:0;background:#fff;border:3px solid #111;border-radius:14px;overflow:hidden;font-size:15px;line-height:1.5}
th,td{padding:12px 14px;text-align:left;vertical-align:top;border-top:1px solid #e3dcc6}thead th{border-top:0;background:#1c1e30;color:#fff;font-weight:800}code{font:600 14px/1.6 ui-monospace,Menlo,Consolas,monospace;white-space:nowrap}
.choice{margin:0 0 16px}.btns{display:flex;gap:14px;flex-wrap:wrap}.btns button{flex:1 1 140px;min-height:48px;border:3px solid #111;border-radius:8px;box-shadow:3px 3px 0 #111;background:#fff;color:#111;font:900 16px Inter,sans-serif;cursor:pointer}.btns button[aria-pressed=true]{background:#ffd23f}
:focus-visible{outline:3px solid #2d7ff9;outline-offset:2px}
footer{padding:22px 20px 34px;background:#12141f;color:#b9c0d0;text-align:center;font-size:14px}
@media(max-width:640px){header{padding:9px 14px}.brand{font-size:12px}main{padding:18px 16px 56px}h2{font-size:22px}.box,.use{padding:17px 16px}dl div{grid-template-columns:1fr;gap:0}
table,tbody,tr,th,td{display:block}thead{display:none}tr{padding:12px 14px;border-top:3px solid #111}tr:first-child{border-top:0}th,td{padding:3px 0;border:0}td::before{content:attr(data-l) ': ';font-weight:800}}
@media print{header,.back,.btns{display:none}}'''
JS = '''(function(){var K='supplyville.cookies',arts=[].slice.call(document.querySelectorAll('article')),bt=[].slice.call(document.querySelectorAll('.langs button'));
function get(){try{return localStorage.getItem(K)||''}catch(e){return''}}
function show(l,go){if(!/^(es|it|en)$/.test(l))l='es';arts.forEach(function(a){a.hidden=a.lang!==l;if(!a.hidden)document.title=a.dataset.title+' – Supplyville'});document.documentElement.lang=l;document.querySelector('.brand').href='../'+(l==='es'?'':l+'/');bt.forEach(function(b){b.classList.toggle('on',b.dataset.lang===l);b.setAttribute('aria-pressed',b.dataset.lang===l)});var h={'#cookies':'.ck','#beta':'.beta'}[location.hash];if(go&&h)document.querySelector('article:not([hidden]) '+h).scrollIntoView()}
function state(){var v=get();document.querySelectorAll('[data-s]').forEach(function(e){e.hidden=e.dataset.s!==v});document.querySelectorAll('[data-c]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.c===v)})}
bt.forEach(function(b){b.addEventListener('click',function(){show(b.dataset.lang)})});
document.querySelectorAll('[data-c]').forEach(function(b){b.addEventListener('click',function(){try{localStorage.setItem(K,b.dataset.c)}catch(e){}
if(b.dataset.c==='no')document.cookie.split(';').forEach(function(c){var n=c.split('=')[0].trim();if(/^_ga/.test(n))['',location.hostname,'.'+location.hostname.replace(/^www\\./,'')].forEach(function(d){document.cookie=n+'=; Max-Age=0; path=/'+(d?'; domain='+d:'')})});state()})});
show(new URLSearchParams(location.search).get('l')||'es',true);state()})();'''
# noindex: il nome del responsabile si legge sulla pagina ma non esce cercandolo su Google
page = f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Privacidad y cookies – Supplyville</title>
<link rel="icon" type="image/png" href="../img/favicon.png">
<style>{CSS}</style>
</head>
<body>
<header><a class="brand" href="../"><img src="../img/icon-108.webp" alt="" width="36" height="36"><span>SUPPLYVILLE</span></a><div class="langs" role="group" aria-label="Idioma"><button type="button" data-lang="es">ES</button><button type="button" data-lang="it">IT</button><button type="button" data-lang="en">EN</button></div></header>
<main>
{chr(10).join(art(l) for l in ['es', 'it', 'en'])}
</main>
<footer>© 2026 SUPPLYVILLE</footer>
<script>{JS}</script>
<script data-goatcounter="https://supplyville.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
</body>
</html>
'''
(R / 'privacidad').mkdir(exist_ok=True); (R / 'privacidad/index.html').write_text(page, encoding='utf-8')
print('privacidad/index.html', len(page) // 1024, 'KB ·', 'responsabile: ' + (OWNER or 'nessun nome, solo email'))
