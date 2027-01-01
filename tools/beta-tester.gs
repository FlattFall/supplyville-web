/**
 * Supplyville – beta tester. Questo programma vive DENTRO il foglio Google "Supplyville – Beta tester" dell'account del gioco
 * (Estensioni → Apps Script): qui c'è la copia. Non contiene niente di segreto: la chiave del gioco sta nelle proprietà dello script.
 *
 * - il formulario del sito scrive una riga nuova (azione 'iscrivi')
 * - spunte nella colonna "Invita", poi il link in cima alla tabella: apre la paginetta degli inviti (doGet), e il suo pulsante manda a ognuno
 *   l'email con il SUO link personale e la SUA password (testi nel foglio "Email di invito")
 *   ATTENZIONE: non mandare email da un attivatore (spunta, onEdit ecc.): il 01/01/2027 Google le consegnava con molti minuti di ritardo
 *   (una dopo circa 10, altre non ancora arrivate) senza dare errori. Dall'App web e dall'editor arrivano in pochi secondi.
 * - la pagina www.supplyville.com/test/ chiede qui se una password personale è buona (azione 'entra')
 * - COME GIOCANO (richiesta dell'utente, stesso giorno): test/partite.js manda ogni 2-3 minuti il riassunto di ogni partita (azione 'partita') e la
 *   città intera (azione 'citta'), solo per chi ha detto di sì (colonna Dati: dal formulario, o la prima volta che entra, azione 'dati'; "No" spegne
 *   tutto). Foglio "Partite" = una riga per città, da leggere; "Archivio" (nascosto) = i dati interi; il link in cima apre la pagina "Come giocano"
 *   (doGet?partite=codice): conti, grafici, diario di ogni partita, "Apri la città nel gioco" e i pulsanti per cancellare
 * - Stato "Bloccato" = quella password non apre più il gioco
 *
 * La prima volta: eseguire prepara() e dare i permessi, poi Esegui il deployment → App web (esegui come me, accesso: chiunque).
 * Dopo una modifica: Gestisci deployment → modifica → nuova versione (l'indirizzo resta lo stesso).
 * @OnlyCurrentDoc
 */
const FOGLIO = 'Beta tester', TESTI = 'Email di invito', LINK = 'https://www.supplyville.com/test/', POSTA = 'supplyville.game@gmail.com', MAX_GIORNO = 400, T0 = 2;   // T0 = riga dei titoli (sopra c'è il link degli inviti)
const APP = 'https://script.google.com/macros/s/AKfycbxYnMYzwSLGSOCV3Bl8lI2oV2ViZHUPo0-V1sLO2oNvtgMmiHoaLAoSeGemWHh2XlNA/exec';
const COL = ['Invita', 'Stato', 'Nome', 'Email', 'Dove gioca', 'Lingua', 'Iscritto il', 'Password', 'Invitato il', 'Ultimo accesso', 'Accessi', 'Partite', 'Ore di gioco', 'Dati', 'Note'];
const C = { invita: 1, stato: 2, nome: 3, email: 4, gioca: 5, lingua: 6, iscritto: 7, password: 8, invitato: 9, ultimo: 10, accessi: 11, partite: 12, ore: 13, dati: 14, note: 15 };
const PARTITE = 'Partite', ARCHIVIO = 'Archivio', CP = ['Giocatore', 'Città', 'Ultima volta', 'Iniziata', 'Minuti giocati', 'Volte', 'Abitanti', 'Abitanti (massimo)', 'Fondi', 'Felicità', 'Edifici', 'Livello', 'Sblocchi', 'Obiettivi', 'Tutorial', 'Modalità', 'Mappa', 'Dispositivo', 'Lingua', 'Versione', 'Fotogrammi', 'Email', 'ID'];
const MAX_CITTA = 200, MAX_PARTITE = 300, PEZZO = 49000, PEZZI = 10;   // città intere tenute (le più nuove), partite per persona, caratteri per casella
const STATI = ['Nuovo', 'Invitato', 'Gioca', 'Bloccato', 'Errore'];
const EMAIL_OK = /^[^\s@,;:<>"'()\[\]\\]+@[^\s@,;:<>"'()\[\]\\]+\.[^\s@,;:<>"'()\[\]\\]{2,}$/;
const INVITI = [
  ['es', 'Tu acceso a la beta de Supplyville', 'Hola, {nome}:\n\nGracias por apuntarte a la beta. Ya puedes probar la versión más nueva de Supplyville. Este es tu enlace personal:\n\n{link}\n\nSi en otro dispositivo te pide la contraseña, es esta: {password}\n\nSon solo para ti: no los compartas, por favor. En el móvil se juega mejor en horizontal.\n\nSi encuentras un fallo, usa «Informar de un error» en el menú del juego. Y si quieres contarnos qué te parece, responde a este correo.\n\nMientras juegas guardamos cómo construyes tu ciudad, para mejorar el juego. Si prefieres que no, o no quieres seguir en la beta, respóndenos y lo borramos.\n\nSupplyville\nhttps://www.supplyville.com'],
  ['it', 'Il tuo accesso alla beta di Supplyville', 'Ciao {nome},\n\ngrazie per esserti iscritto alla beta. Puoi già provare la versione più nuova di Supplyville. Questo è il tuo link personale:\n\n{link}\n\nSe su un altro dispositivo ti chiede la password, è questa: {password}\n\nSono solo per te: non condividerli, per favore. Sul telefono si gioca meglio in orizzontale.\n\nSe trovi un errore, usa «Segnala un bug» nel menu del gioco. E se vuoi dirci cosa ne pensi, rispondi a questa email.\n\nMentre giochi salviamo come costruisci la tua città, per migliorare il gioco. Se preferisci di no, o non vuoi più far parte della beta, rispondici e cancelliamo tutto.\n\nSupplyville\nhttps://www.supplyville.com/it/'],
  ['en', 'Your access to the Supplyville beta', 'Hi {nome},\n\nThank you for joining the beta. You can already try the newest version of Supplyville. This is your personal link:\n\n{link}\n\nIf another device asks you for the password, it is this one: {password}\n\nThey are just for you, so please do not share them. On a phone the game plays best in landscape.\n\nIf you find a bug, use "Report a bug" in the game menu. And if you want to tell us what you think, just reply to this email.\n\nWhile you play we save how you build your city, to improve the game. If you would rather we did not, or you no longer want to be part of the beta, reply and we will delete it all.\n\nSupplyville\nhttps://www.supplyville.com/en/']
];

// ---------- preparazione (si può rifare: non tocca le righe che ci sono già) ----------
function prepara() {
  const ss = SpreadsheetApp.getActive(), P = PropertiesService.getScriptProperties();
  ss.rename('Supplyville – Beta tester'); ss.setSpreadsheetTimeZone('Europe/Madrid');
  let sh = ss.getSheetByName(FOGLIO);
  if (!sh) { sh = ss.getSheets()[0]; sh.setName(FOGLIO); }
  if (sh.getRange(1, 1).getValue() === COL[0]) sh.insertRowBefore(1);   // tabella della prima versione
  if (sh.getRange(T0, 12).getValue() === 'Note') { sh.insertColumnsBefore(12, 3); sh.getRange(T0 + 1, 12, sh.getMaxRows() - T0, 3).clearDataValidations().setNumberFormat('0.##'); }   // tabella senza le colonne delle partite
  if (!P.getProperty('INVITI')) P.setProperty('INVITI', Utilities.base64EncodeWebSafe(caso()).replace(/=/g, ''));
  sh.getRange(1, 1, 1, COL.length).clearNote().setBackground('#ffd23f').setFontColor('#111111').setFontWeight('bold').setVerticalAlignment('middle');
  const link = [['📨 Manda gli inviti (prima metti la spunta)', '?inviti='], ['📊 Guarda come giocano', '?partite=']], sep = '     ', riga = link.map(x => x[0]).join(sep), rt = SpreadsheetApp.newRichTextValue().setText(riga);
  link.forEach(x => { const a = riga.indexOf(x[0]); rt.setLinkUrl(a, a + x[0].length, APP + x[1] + P.getProperty('INVITI')); });
  sh.getRange(1, 1).setRichTextValue(rt.build());
  sh.getRange(T0, 1, 1, COL.length).setValues([COL]).setFontWeight('bold').setBackground('#1a1c2c').setFontColor('#ffd23f').setVerticalAlignment('middle');
  sh.setFrozenRows(T0); sh.setRowHeight(1, 40); sh.setRowHeight(T0, 34);
  [64, 92, 150, 240, 110, 64, 130, 165, 130, 130, 70, 70, 100, 60, 260].forEach((w, i) => sh.setColumnWidth(i + 1, w));
  sh.getRange(T0, C.stato).setNote('Scegli "Bloccato" per spegnere la password di una persona.');
  sh.getRange(T0, C.ultimo).setNote('L\'ultima volta che ha aperto il gioco con la sua password.');
  sh.getRange(T0, C.dati).setNote('Sì = salviamo come gioca. Scrivi No per smettere. Vuoto = glielo chiede il gioco quando entra.');
  const colori = { Nuovo: '#fff2c2', Invitato: '#cfe8ff', Gioca: '#c9f0cf', Bloccato: '#d9d9d9', Errore: '#ffc9c6' }, r = sh.getRange(T0 + 1, C.stato, sh.getMaxRows() - T0, 1);
  sh.setConditionalFormatRules(Object.keys(colori).map(s => SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(s).setBackground(colori[s]).setRanges([r]).build()));
  let t = ss.getSheetByName(TESTI);
  if (!t || P.getProperty('TESTI') !== '3') {   // '3' = testi con il link personale e le partite
    if (t) t.clear(); else t = ss.insertSheet(TESTI);
    P.setProperty('TESTI', '3');
    t.getRange(1, 1, 1, 3).setValues([['Lingua', 'Oggetto', 'Testo ({nome}, {link} e {password} si riempiono da soli)']]).setFontWeight('bold').setBackground('#1a1c2c').setFontColor('#ffd23f');
    t.getRange(2, 1, INVITI.length, 3).setValues(INVITI).setVerticalAlignment('top').setWrap(true);
    [70, 300, 760].forEach((w, i) => t.setColumnWidth(i + 1, w)); t.setFrozenRows(1);
  }
  let pt = ss.getSheetByName(PARTITE);
  if (!pt) {
    pt = ss.insertSheet(PARTITE, 1); pt.getRange(1, 1, 1, CP.length).setValues([CP]).setFontWeight('bold').setBackground('#1a1c2c').setFontColor('#ffd23f'); pt.setFrozenRows(1); pt.setFrozenColumns(1);
    [150, 170, 130, 130, 100, 60, 80, 120, 90, 80, 75, 110, 75, 80, 220, 90, 80, 170, 65, 75, 85, 230, 130].forEach((w, i) => pt.setColumnWidth(i + 1, w)); pt.getRange(2, 3, pt.getMaxRows() - 1, 2).setNumberFormat('dd/mm/yyyy hh:mm');
  }
  if (!ss.getSheetByName(ARCHIVIO)) { const a = ss.insertSheet(ARCHIVIO); a.getRange(1, 1, 1, 6).setValues([['Chiave', 'ID', 'Email', 'Quando', 'Riassunto', 'Dettaglio']]); a.hideSheet(); }
  if (!P.getProperty('CHIAVE')) P.setProperty('CHIAVE', Utilities.base64Encode(caso()));
  ScriptApp.getProjectTriggers().forEach(g => { if (g.getHandlerFunction() === 'spunta') ScriptApp.deleteTrigger(g); });
  ss.setActiveSheet(sh);
  mostraChiave();
}
// serve a tools/gioco.js (comando `beta`) per far aprire il gioco alle password personali
function mostraChiave() { console.log('CHIAVE ' + PropertiesService.getScriptProperties().getProperty('CHIAVE')); }

// 32 byte a caso (gli UUID di Google vengono da un generatore sicuro)
function caso() { let s = ''; for (let i = 0; i < 6; i++) s += Utilities.getUuid(); return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s); }
function nuovaPassword() {
  const A = 'abcdefghjkmnpqrstuvwxyz23456789', L = Math.floor(256 / A.length) * A.length; let s = '';
  while (s.length < 12) caso().forEach(b => { const x = b & 255; if (s.length < 12 && x < L) s += A[x % A.length]; });
  return 'beta-' + s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8);
}
const pulita = p => String(p || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const testo = (v, n) => { const s = String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n); return /^[=+\-@']/.test(s) ? "'" + s : s; };   // mai una formula scritta da fuori

// ---------- richieste dal sito ----------
function doGet(e) {
  const q = (e && e.parameter) || {}, k = q.inviti || q.partite;
  if (!k || !admin(k)) return ContentService.createTextOutput('Supplyville');
  return q.inviti ? paginaInviti(k) : HtmlService.createHtmlOutput(PAGINA.replace('%%K%%', () => JSON.stringify(k))).setTitle('Supplyville – Come giocano').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
const admin = k => typeof k === 'string' && k.length > 30 && k === PropertiesService.getScriptProperties().getProperty('INVITI');
function doPost(e) {
  let d = {}, r = { ok: false };
  try { d = JSON.parse(e.postData.contents) || {}; const F = { iscrivi, entra, dati: salvaDati, partita, citta, vedi }; if (Object.keys(F).includes(d.a)) r = F[d.a](d); }
  catch (x) { console.error(x); r = { ok: false, errore: 'server' }; }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}
const foglio = () => SpreadsheetApp.getActive().getSheetByName(FOGLIO);
const colonna = (sh, c) => sh.getLastRow() <= T0 ? [] : sh.getRange(T0 + 1, c, sh.getLastRow() - T0, 1).getValues().map(r => r[0]);

function iscrivi(d) {
  const nome = testo(d.name, 80), email = String(d.email || '').trim().slice(0, 120), gioca = ['Móvil', 'PC', 'Móvil y PC'].indexOf(d.plays), lingua = ['es', 'it', 'en'].includes(d.lang) ? d.lang : 'es';
  if (!nome || !EMAIL_OK.test(email) || gioca < 0 || d.ok !== true) return { ok: false, errore: 'dati' };
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const P = PropertiesService.getScriptProperties(), oggi = Utilities.formatDate(new Date(), 'Europe/Madrid', 'yyyy-MM-dd'), g = (P.getProperty('GIORNO') || '').split(' '), n = g[0] === oggi ? +g[1] : 0;
    if (n >= MAX_GIORNO) return { ok: false, errore: 'troppi' };   // qualcuno riempie la tabella per scherzo: il sito passa all'email
    const sh = foglio(), i = colonna(sh, C.email).findIndex(x => String(x).replace(/^'/, '').toLowerCase() === email.toLowerCase());
    if (i >= 0) return { ok: true };   // è già in lista
    sh.appendRow([false, 'Nuovo', nome, testo(email, 120), ['Telefono', 'PC', 'Telefono e PC'][gioca], lingua, new Date(), '', '', '', 0, '', '', d.dati === true ? 'Sì' : '', '']);
    sistema(sh, sh.getLastRow()); P.setProperty('GIORNO', oggi + ' ' + (n + 1));
    avvisa(P, nome, sh.getLastRow() - T0);
  } finally { lock.releaseLock(); }
  return { ok: true };
}
function sistema(sh, r) {
  sh.getRange(r, C.invita).insertCheckboxes();
  sh.getRange(r, C.stato).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATI, true).build());
  [C.iscritto, C.invitato, C.ultimo].forEach(c => sh.getRange(r, c).setNumberFormat('dd/mm/yyyy hh:mm'));
}
// un'email al massimo ogni ora: le altre servono per gli inviti (Google ne permette 100 al giorno)
function avvisa(P, nome, tot) {
  const ora = Date.now(); if (ora - (+P.getProperty('AVVISO') || 0) < 3600e3) return;
  P.setProperty('AVVISO', String(ora));
  try { MailApp.sendEmail(POSTA, 'Supplyville – Nuovo beta tester: ' + nome.replace(/^'/, ''), 'Persone in lista: ' + tot + '\n\n' + SpreadsheetApp.getActive().getUrl() + '\n\n(Questo avviso arriva al massimo una volta all\'ora.)', { name: 'Supplyville' }); }
  catch (x) { console.error(x); }
}

function entra(d) {
  const p = pulita(d.p); if (!/^beta[a-z0-9]{12}$/.test(p)) return { ok: false, errore: 'password' };
  const sh = foglio(), i = colonna(sh, C.password).findIndex(x => pulita(x) === p); if (i < 0) return { ok: false, errore: 'password' };
  const r = i + T0 + 1, stato = sh.getRange(r, C.stato).getValue(); if (stato === 'Bloccato') return { ok: false, errore: 'password' };
  sh.getRange(r, C.ultimo, 1, 2).setValues([[new Date(), (+sh.getRange(r, C.accessi).getValue() || 0) + 1]]);
  if (stato !== 'Gioca') sh.getRange(r, C.stato).setValue('Gioca');
  return { ok: true, k: PropertiesService.getScriptProperties().getProperty('CHIAVE'), d: String(sh.getRange(r, C.dati).getValue() || '') };
}

// ---------- righe scritte a mano: bastano nome ed email, il resto si mette da solo (onEdit semplice: non manda niente) ----------
function onEdit(e) {
  const g = e.range, sh = g.getSheet(); if (sh.getName() !== FOGLIO || g.getColumn() > C.email || g.getLastColumn() < C.email) return;
  for (let r = Math.max(T0 + 1, g.getRow()); r <= g.getLastRow(); r++) if (sh.getRange(r, C.email).getValue() && !sh.getRange(r, C.stato).getValue()) {
    sistema(sh, r); sh.getRange(r, C.stato).setValue('Nuovo'); sh.getRange(r, C.iscritto).setValue(new Date());
    if (!sh.getRange(r, C.lingua).getValue()) sh.getRange(r, C.lingua).setValue('es');
  }
}

// ---------- paginetta degli inviti (si apre dal link in cima alla tabella; senza il codice del link non mostra niente) ----------
const daInvitare = sh => colonna(sh, C.invita).map((v, i) => v === true ? i + T0 + 1 : 0).filter(Boolean);
function paginaInviti(k) {
  const sh = foglio(), H = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), righe = daInvitare(sh).map(r => sh.getRange(r, 1, 1, COL.length).getValues()[0]), q = MailApp.getRemainingDailyQuota();
  return HtmlService.createHtmlOutput(`<style>body{margin:0;padding:22px 18px 40px;background:#fff8e7;color:#111;font:500 17px/1.5 system-ui,sans-serif}main{max-width:520px;margin:auto}h1{margin:0 0 6px;font-size:25px;line-height:1.2}p{margin:0 0 16px}ul{margin:0 0 20px;padding:0;list-style:none;background:#fff;border:3px solid #111;border-radius:12px}li{padding:11px 15px;border-top:1px solid #ddd;overflow-wrap:anywhere}li:first-child{border:0}li small{display:block;color:#555}button{width:100%;min-height:56px;border:3px solid #111;border-radius:10px;box-shadow:4px 4px 0 #111;background:#ffd23f;font:900 18px system-ui,sans-serif;cursor:pointer}button:disabled{opacity:.55}.ok{color:#1b7a3a;font-weight:700}.no{color:#b3261e;font-weight:700}</style><main>
<h1>${righe.length ? 'Mandare gli inviti?' : 'Nessuno da invitare'}</h1>
<p>${righe.length ? 'Ognuno riceve il suo link personale e la sua password.' : 'Torna alla tabella, metti la spunta nella colonna Invita e riapri questa pagina.'}</p>
${righe.length ? '<ul id="l">' + righe.map(v => `<li>${H(v[C.nome - 1])}<small>${H(v[C.email - 1])}${v[C.invitato - 1] ? ' · già invitato: riceve di nuovo la stessa password' : ''}</small></li>`).join('') + `</ul><button id="b">📨 Manda a ${righe.length === 1 ? '1 persona' : righe.length + ' persone'}</button>` : ''}
<p id="s" role="status" style="margin-top:18px">Google permette ancora ${q} email per oggi.</p></main>
<script>var b=document.getElementById('b'),s=document.getElementById('s');if(b)b.onclick=function(){b.disabled=true;s.className='';s.textContent='Invio in corso…';google.script.run.withSuccessHandler(function(r){b.remove();var l=document.getElementById('l');l.textContent='';r.forEach(function(x){var li=document.createElement('li'),m=document.createElement('small');li.textContent=x.nome;m.textContent=x.email+' · '+x.t;m.className=x.ok?'ok':'no';li.appendChild(m);l.appendChild(li)});var n=r.filter(function(x){return x.ok}).length;document.querySelector('h1').textContent=n===r.length?'Fatto!':'Qualcosa non è partito';s.textContent='Inviti mandati: '+n+' su '+r.length+'. Puoi chiudere questa pagina.'}).withFailureHandler(function(e){b.disabled=false;s.className='no';s.textContent='Non è partito: '+e.message}).mandaInviti(${JSON.stringify(k)})}</script>`)
    .setTitle('Supplyville – Inviti').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
function mandaInviti(k) {
  if (!admin(k)) throw new Error('link non valido');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { const sh = foglio(); return daInvitare(sh).map(r => invita(sh, r)); } finally { lock.releaseLock(); }
}
function invita(sh, r) {
  const v = sh.getRange(r, 1, 1, COL.length).getValues()[0], email = String(v[C.email - 1]).replace(/^'/, '').trim(), nome = String(v[C.nome - 1]).replace(/^'/, ''), esito = (ok, t) => ({ ok, nome, email, t });
  if (v[C.stato - 1] === 'Bloccato') return esito(false, 'è bloccato: cambia prima lo stato');
  if (!EMAIL_OK.test(email)) return esito(false, 'l\'email non è scritta bene');
  if (MailApp.getRemainingDailyQuota() < 1) return esito(false, 'finite le 100 email di oggi: riprova domani');
  const lingua = ['es', 'it', 'en'].includes(v[C.lingua - 1]) ? v[C.lingua - 1] : 'es', T = SpreadsheetApp.getActive().getSheetByName(TESTI), m = (T ? T.getDataRange().getValues() : INVITI).find(x => x[0] === lingua) || INVITI.find(x => x[0] === lingua);
  const pw = v[C.password - 1] || nuovaPassword(); sh.getRange(r, C.password).setValue(pw);
  const metti = s => String(s).replace(/\{nome\}/g, () => nome).replace(/\{link\}/g, () => LINK + '?l=' + lingua + '#' + pw).replace(/\{password\}/g, () => pw);
  try { MailApp.sendEmail(email, metti(m[1]), metti(m[2]), { name: 'Supplyville' }); }
  catch (x) { sh.getRange(r, C.stato).setValue('Errore'); return esito(false, x.message); }
  if (v[C.stato - 1] !== 'Gioca') sh.getRange(r, C.stato).setValue('Invitato');
  sh.getRange(r, C.invitato).setValue(new Date()); sh.getRange(r, C.invita).setValue(false);   // la spunta si toglie da sola: per rimandarlo basta rimetterla
  return esito(true, 'invito mandato');
}

// ---------- come giocano: quello che manda test/partite.js ----------
const CODICE = /^[a-z0-9]{6,24}$/, num = (v, a, b) => { v = Number(v); return isFinite(v) ? Math.max(a, Math.min(b, Math.round(v * 10) / 10)) : 0; };
function giocatore(d) {   // riga di chi manda, con la sua password personale
  const p = pulita(d.p); if (!/^beta[a-z0-9]{12}$/.test(p)) return null;
  const sh = foglio(), i = colonna(sh, C.password).findIndex(x => pulita(x) === p); if (i < 0) return null;
  const r = i + T0 + 1, v = sh.getRange(r, 1, 1, COL.length).getValues()[0];
  return v[C.stato - 1] === 'Bloccato' ? null : { sh, r, nome: String(v[C.nome - 1]).replace(/^'/, ''), email: String(v[C.email - 1]).replace(/^'/, '').toLowerCase(), dati: v[C.dati - 1] };
}
function salvaDati(d) {
  const g = giocatore(d); if (!g || !['Sì', 'No'].includes(d.v)) return { ok: false, errore: 'password' };
  g.sh.getRange(g.r, C.dati).setValue(d.v); return { ok: true };
}
const valori = (sh, c, n) => sh.getLastRow() < 2 ? [] : sh.getRange(2, c, sh.getLastRow() - 1, n || 1).getValues();
// scrive una riga dell'archivio (chiave = partita#sessione oppure partita#citta), nuova o al posto di quella di prima
function archivia(chiave, id, email, celle) {
  const A = SpreadsheetApp.getActive().getSheetByName(ARCHIVIO), i = valori(A, 1).findIndex(x => x[0] === chiave), r = i < 0 ? A.getLastRow() + 1 : i + 2, n = 4 + celle.length;
  if (A.getMaxColumns() < n) A.insertColumnsAfter(A.getMaxColumns(), n - A.getMaxColumns());
  if (r > A.getMaxRows()) A.insertRowsAfter(A.getMaxRows(), 50);
  if (i >= 0) A.getRange(r, 1, 1, A.getMaxColumns()).clearContent();
  A.getRange(r, 1, 1, n).setValues([[chiave, id, email, new Date()].concat(celle)]); return A;
}
function partita(d) {
  const s = d.s || {}, g = giocatore(d); if (!g) return { ok: false, errore: 'password' }; if (g.dati !== 'Sì') return { ok: false, errore: 'no' };
  if (!CODICE.test(d.id) || !CODICE.test(d.k) || !d.q || !d.d) return { ok: false, errore: 'dati' };
  const sunto = JSON.stringify({ s, q: d.q }), det = JSON.stringify(d.d); if (sunto.length > PEZZO || det.length > PEZZO) return { ok: false, errore: 'dati' };
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const P = SpreadsheetApp.getActive().getSheetByName(PARTITE), V = valori(P, CP.length - 1, 2), i = V.findIndex(x => x[1] === d.id);
    if (i >= 0 && V[i][0] !== g.email) return { ok: false, errore: 'dati' };
    if (i < 0 && V.filter(x => x[0] === g.email).length >= MAX_PARTITE) return { ok: false, errore: 'troppi' };
    const ini = new Date(s.ini), riga = [testo(g.nome, 80), testo(s.nome, 60), new Date(), isNaN(ini) ? '' : ini, num(s.t / 60, 0, 1e6), num(s.n, 0, 1e5), num(s.pop, 0, 1e7), num(s.max, 0, 1e7), s.soldi == null ? 'infiniti' : num(s.soldi, -1e12, 1e12), s.fel == null ? '' : num(s.fel, 0, 100), num(s.edif, 0, 1e6), testo(s.liv, 30), s.sbl == null ? 'tutti' : num(s.sbl, 0, 1e4), num(s.ob, 0, 1e4), testo(num(s.tutF, 0, 999) + ' passi di ' + num(s.tutT, 0, 999) + (s.tutP ? ' · ' + s.tutP : ''), 120), testo(s.modo, 20), testo(num(s.dim, 0, 1e5) + ' x ' + num(s.dim, 0, 1e5), 20), testo(s.disp, 60), testo(s.lin, 5), testo(s.ver, 15), s.fps == null ? '' : num(s.fps, 0, 500), g.email, d.id];
    if (i < 0 && P.getLastRow() >= P.getMaxRows()) P.insertRowsAfter(P.getMaxRows(), 50);
    P.getRange(i < 0 ? P.getLastRow() + 1 : i + 2, 1, 1, CP.length).setValues([riga]);
    archivia(d.id + '#' + d.k, d.id, g.email, [sunto, det]);
    if (Array.isArray(d.el) && d.el.length < 400) { const el = JSON.stringify(d.el.map(x => String(x).slice(0, 60))); if (el.length < PEZZO) archivia('#edifici', '', '', [el]); }
    conta(g, P);
  } finally { lock.releaseLock(); }
  return { ok: true };
}
function conta(g, P) { const T = valori(P, 1, CP.length).filter(x => x[CP.length - 2] === g.email); g.sh.getRange(g.r, C.partite, 1, 2).setValues([[T.length, Math.round(T.reduce((a, x) => a + (+x[4] || 0), 0) / 6) / 10]]); }
function citta(d) {
  const g = giocatore(d); if (!g) return { ok: false, errore: 'password' }; if (g.dati !== 'Sì') return { ok: false, errore: 'no' };
  if (!CODICE.test(d.id) || typeof d.z !== 'string' || d.z.length > PEZZO * PEZZI || !/^[A-Za-z0-9+\/=]+$/.test(d.z)) return { ok: false, errore: 'dati' };
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (!valori(SpreadsheetApp.getActive().getSheetByName(PARTITE), CP.length - 1, 2).some(x => x[1] === d.id && x[0] === g.email)) return { ok: false, errore: 'dati' };
    const pz = []; for (let i = 0; i < d.z.length; i += PEZZO) pz.push('z' + d.z.slice(i, i + PEZZO));   // la z davanti: un pezzo che comincia con + o = sembrerebbe una formula
    const A = archivia(d.id + '#citta', d.id, g.email, ['', ''].concat(pz)), T = valori(A, 1, 4).map((x, i) => [x[0], +new Date(x[3]), i + 2]).filter(x => /#citta$/.test(x[0]));
    if (T.length > MAX_CITTA) A.deleteRow(T.sort((a, b) => a[1] - b[1])[0][2]);
  } finally { lock.releaseLock(); }
  return { ok: true };
}
function vedi(d) {   // la città intera, per aprirla nel gioco: solo con il codice della pagina
  if (!admin(d.k) || !CODICE.test(d.id)) return { ok: false };
  const ss = SpreadsheetApp.getActive(), A = ss.getSheetByName(ARCHIVIO), i = valori(A, 1).findIndex(x => x[0] === d.id + '#citta'), p = valori(ss.getSheetByName(PARTITE), 1, CP.length).find(x => x[CP.length - 1] === d.id); if (i < 0 || !p) return { ok: false };
  return { ok: true, chi: p[0], nome: p[1], z: A.getRange(i + 2, 7, 1, Math.max(1, A.getMaxColumns() - 6)).getValues()[0].filter(Boolean).map(x => String(x).slice(1)).join('') };
}

// prova dall'editor dopo una modifica: una partita finta della prima persona della lista passa per tutte le funzioni (poi si cancella dalla pagina)
function autoprova() {
  const sh = foglio(), r = T0 + 1, p = sh.getRange(r, C.password).getValue(), prima = sh.getRange(r, C.dati).getValue(), id = 'prova' + Date.now().toString(36), k = PropertiesService.getScriptProperties().getProperty('INVITI'), z = 'A'.repeat(PEZZO - 1) + '+'.repeat(PEZZO) + 'b==', t0 = Date.now(), T = () => ' (' + (Date.now() - t0) + ' ms)'; sh.getRange(r, C.dati).setValue('Sì');
  const d = { p, id, k: 'sess' + Date.now().toString(36), s: { nome: 'Prova', ini: new Date().toISOString(), t: 1260, att: 1100, n: 1, pop: 84, max: 90, soldi: 12300, fel: 61, edif: 31, strade: 60, liv: 'Villaggio', sbl: 2, ob: 1, tutF: 7, tutT: 24, tutP: 'Il primo negozio', modo: 'Normale', dim: 256, disp: 'Windows · Chrome', sch: '1280×720', lin: 'it', ver: '0.80.0', fps: 58 }, q: { c: { 'Casa media': 14, 'Fattoria': 1 }, dm: {}, msg: { 'Serve una strada accanto': 4 }, win: { Progressi: 2 }, err: {}, vel: [20, 1200, 40, 0], pr: { casa: 22, acqua: 75, p50: 700 }, st: { 'Senza acqua': 3 }, sad: [['Lavoro', -6.5]] }, d: { d: [[0, 'i', 'Partita nuova'], [22, '+', 'Casa media', 14]], h: [[0, 50000, 0], [40, 22000, 58], [84, 12300, 61]], hs: 7, ora: { 'Casa media': 14, 'Fattoria': 1 }, map: '' }, el: ['Casa media', 'Fattoria', 'Aeroporto'] };
  console.log('partita', JSON.stringify(partita(d)) + T()); console.log('di nuovo', JSON.stringify(partita(d)) + T()); console.log('città', JSON.stringify(citta({ p, id, z })) + T()); const v = vedi({ k, id }); console.log('vedi', v.ok, v.z === z, v.chi + T());
  const P = JSON.parse(datiPartite(k)); console.log('pagina', P.p.length, P.tutti.length, JSON.stringify(P.p.find(x => x.id === id).q.c) + T()); console.log('dettaglio', JSON.parse(dettaglioPartita(k, id)).ses.length + T()); sh.getRange(r, C.dati).setValue(prima);
}

// ---------- pagina "Come giocano" ----------
function datiPartite(k) {
  if (!admin(k)) throw new Error('link non valido');
  const ss = SpreadsheetApp.getActive(), M = {}, A = valori(ss.getSheetByName(ARCHIVIO), 1, 5); let tutti = [];
  const unisci = (a, b) => { for (const x in b || {}) a[x] = (a[x] || 0) + (+b[x] || 0); };
  A.sort((a, b) => a[3] - b[3]).forEach(x => {
    if (x[0] === '#edifici') { tutti = JSON.parse(x[4]); return; } if (!x[4]) return;
    let o; try { o = JSON.parse(x[4]); } catch (e) { return; }
    const q = o.q || {}, m = M[x[1]] || (M[x[1]] = { c: {}, dm: {}, msg: {}, win: {}, err: {}, vel: [0, 0, 0, 0], pr: {} });
    unisci(m.c, q.c); unisci(m.dm, q.dm); unisci(m.msg, q.msg); unisci(m.win, q.win); for (const e in q.err || {}) { const n = (o.s.ver || '') + ' · ' + (o.s.disp || '') + ': ' + e; m.err[n] = (m.err[n] || 0) + q.err[e]; }
    (q.vel || []).forEach((v, i) => { m.vel[i] += +v || 0; }); m.pr = q.pr || m.pr; m.st = q.st; m.sad = q.sad; m.s = o.s;
  });
  const p = valori(ss.getSheetByName(PARTITE), 1, CP.length).map(x => ({ id: x[CP.length - 1], chi: String(x[0]).replace(/^'/, ''), email: x[CP.length - 2], ult: +new Date(x[2]), s: (M[x[CP.length - 1]] || {}).s, q: M[x[CP.length - 1]] })).filter(x => x.s).sort((a, b) => b.ult - a.ult);
  return JSON.stringify({ p, tutti, link: LINK });
}
function dettaglioPartita(k, id) {
  if (!admin(k)) throw new Error('link non valido');
  const A = valori(SpreadsheetApp.getActive().getSheetByName(ARCHIVIO), 1, 6).filter(x => x[1] === id);
  return JSON.stringify({ citta: A.some(x => /#citta$/.test(x[0])), ses: A.filter(x => x[5]).sort((a, b) => String(a[0]) < String(b[0]) ? -1 : 1).map(x => ({ quando: parseInt(String(x[0]).split('#')[1], 36) || +new Date(x[3]), d: JSON.parse(x[5]) })) });
}
function cancellaPartite(k, o) {   // { id } una partita, { email } tutte quelle di una persona
  if (!admin(k) || !o || !(o.id || o.email)) throw new Error('link non valido');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActive(), P = ss.getSheetByName(PARTITE), n = CP.length, via = (sh, f) => { const V = valori(sh, 1, sh === P ? n : 3); for (let i = V.length - 1; i >= 0; i--) if (f(V[i])) sh.deleteRow(i + 2); }, chi = o.email || (valori(P, n - 1, 2).find(x => x[1] === o.id) || [])[0];
    via(P, x => o.id ? x[n - 1] === o.id : x[n - 2] === o.email); via(ss.getSheetByName(ARCHIVIO), x => o.id ? x[1] === o.id : x[2] && x[2] === o.email);
    const sh = foglio(), i = colonna(sh, C.email).findIndex(x => String(x).replace(/^'/, '').toLowerCase() === chi); if (i >= 0) conta({ sh, r: i + T0 + 1, email: chi }, P);
  } finally { lock.releaseLock(); }
  return '{}';
}
const PAGINA = String.raw`<style>
*{box-sizing:border-box}[hidden]{display:none!important}
body{margin:0;padding:20px 16px 60px;background:#fff8e7;color:#111;font:500 16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:1000px;margin:auto}h1{margin:0;font-size:27px;line-height:1.2}h2{margin:0 0 4px;font-size:19px;line-height:1.3}p{margin:0 0 12px}.sub{color:#5a5a5a;font-size:14.5px;margin:0 0 12px}
.testa{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;justify-content:space-between;margin:0 0 16px}
select{min-height:44px;max-width:100%;padding:0 12px;border:2px solid #111;border-radius:8px;background:#fff;font:600 16px system-ui,sans-serif;color:#111}
.num{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:10px;margin:0 0 14px}.num div,.carta{background:#fff;border:2px solid #111;border-radius:12px}.num div{padding:11px 14px}.num b{display:block;font-size:26px;line-height:1.15}.num span{font-size:14px;color:#444}
.due{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:14px;align-items:start}.carta{padding:15px 16px;margin:0 0 14px;min-width:0}.due{margin:0 0 14px}.col{columns:2 380px;column-gap:14px}.col .carta{break-inside:avoid;display:inline-block;width:100%}
.riga{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:1px 10px;padding:5px 0;font-size:15px}.riga i{grid-column:1/-1;display:block;height:8px;border-radius:0 4px 4px 0;background:#e9e4d6}.riga i u{display:block;height:100%;border-radius:0 4px 4px 0;background:#2a6fdb}.riga b{font-weight:700;font-variant-numeric:tabular-nums}.riga span{overflow-wrap:anywhere}.riga small{color:#5a5a5a;font-size:13.5px}
button,.btn{min-height:44px;padding:9px 16px;border:2px solid #111;border-radius:9px;background:#fff;color:#111;font:700 15.5px/1.3 system-ui,sans-serif;text-decoration:none;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}.btn.g{background:#ffd23f}button.r{border-color:#b3261e;color:#b3261e}button:disabled{opacity:.55}:focus-visible{outline:3px solid #2a6fdb;outline-offset:2px}
.part{width:100%;display:block;text-align:left;padding:12px 14px;margin:0 0 9px;border-radius:12px;font-weight:500}.part b{font-size:16.5px}.part small{display:block;color:#444;font-size:14.5px;font-weight:500}.part[aria-expanded=true]{border-radius:12px 12px 0 0;margin:0;background:#fff3c4}
.det{background:#fff;border:2px solid #111;border-top:0;border-radius:0 0 12px 12px;padding:15px 14px;margin:0 0 12px}
.map{width:100%;max-width:420px;image-rendering:pixelated;border:2px solid #111;border-radius:8px;display:block;background:#7cc46a}.leg{display:flex;flex-wrap:wrap;gap:4px 14px;margin:8px 0 0;font-size:14px}.leg i{display:inline-block;width:12px;height:12px;margin:0 5px 0 0;border:1px solid #111;vertical-align:-1px}
.graf{margin:0 0 12px;position:relative}.graf h3,.det h3{margin:0 0 3px;font-size:15.5px}.graf svg{display:block;width:100%;height:92px;touch-action:pan-y}.graf output{float:right;font-weight:600;font-size:14px;color:#333}
.diario{max-height:340px;overflow:auto;border:1px solid #c9c2ae;border-radius:8px;margin:0;padding:6px 0;list-style:none;font-size:15px}.diario li{display:grid;grid-template-columns:58px 1fr;gap:8px;padding:3px 12px}.diario time{color:#5a5a5a;font-variant-numeric:tabular-nums}.diario .s{font-weight:700;border-top:1px solid #ddd;margin-top:4px;padding-top:6px}.diario .s:first-child{border:0;margin:0}
.azioni{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 0}.chip{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 0}.chip span{border:1px solid #b9b19b;border-radius:20px;padding:2px 11px;font-size:14px;background:#fffdf6}details summary{cursor:pointer;font-weight:700;padding:8px 0}
</style>
<main><div class="testa"><div><h1>Come giocano</h1><p class="sub" id="quando" style="margin:2px 0 0">Carico le partite…</p></div><label id="filtro" hidden>Giocatore: <select id="chi"></select></label></div><div id="corpo"></div></main>
<script>
(function () {
  var K = %%K%%, D = null, chi = '', $ = function (i) { return document.getElementById(i); };
  var H = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var N = function (n) { return Math.round(n).toLocaleString('it-IT'); }, sing = function (n, a, b) { return N(n) + ' ' + (n === 1 ? a : b); };
  var dur = function (s) { s = Math.round(s); var m = Math.round(s / 60); return s < 60 ? s + ' s' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : ''); };
  var ora = function (s) { var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), q = Math.floor(s % 60); return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (q < 10 ? '0' : '') + q; };
  var giorno = function (t) { return new Date(t).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
  var med = function (a) { a = a.slice().sort(function (x, y) { return x - y; }); return a.length ? a[a.length >> 1] : 0; };
  var chiama = function (f, arg, ok, no) { var r = google.script.run.withSuccessHandler(function (x) { ok(JSON.parse(x)); }).withFailureHandler(function (e) { no(e.message || e); }); r[f](K, arg); };
  var somma = function (P, c) { var o = {}; P.forEach(function (p) { var x = p.q[c] || {}; for (var k in x) { var v = o[k] || (o[k] = { n: 0, p: 0 }); v.n += x[k]; v.p++; } }); return Object.keys(o).map(function (k) { return [k, o[k].n, o[k].p]; }).sort(function (a, b) { return b[1] - a[1]; }); };
  // barre: [nome, valore, testo a destra]
  var barre = function (R, max) { max = max || Math.max.apply(null, R.map(function (r) { return r[1]; }).concat(1)); return R.map(function (r) { return '<div class="riga" title="' + H(r[0] + ': ' + r[2]) + '"><span>' + H(r[0]) + '</span><b>' + H(r[2]) + '</b><i><u style="width:' + Math.max(0, Math.min(100, r[1] / max * 100)).toFixed(1) + '%"></u></i></div>'; }).join(''); };
  var righe = function (R) { return R.map(function (r) { return '<div class="riga"><span>' + H(r[0]) + (r[2] ? '<br><small>' + H(r[2]) + '</small>' : '') + '</span><b>' + H(r[1]) + '</b></div>'; }).join(''); };
  var carta = function (t, sub, c) { return '<section class="carta"><h2>' + H(t) + '</h2><p class="sub">' + H(sub) + '</p>' + (c || '<p>Ancora niente.</p>') + '</section>'; };
  var TAPPE = [['casa', 'Prima casa'], ['acqua', 'Pozzo dell’acqua'], ['scarico', 'Scarico'], ['corrente', 'Corrente'], ['fattoria', 'Fattoria'], ['negozio', 'Primo negozio'], ['p50', '50 abitanti'], ['fabbrica', 'Prima fabbrica'], ['p100', '100 abitanti (Paese)'], ['p300', '300 abitanti (Cittadina)'], ['p800', '800 abitanti (Città)'], ['p2000', '2000 abitanti (Grande città)']];

  function disegna() {
    var P = D.p.filter(function (p) { return !chi || p.email === chi; }), n = P.length, c = $('corpo');
    if (!n) { c.innerHTML = '<section class="carta"><h2>Ancora nessuna partita</h2><p>Qui arrivano i dati quando un beta tester entra con il suo link personale e gioca almeno un minuto.</p></section>'; return; }
    var tot = P.reduce(function (a, p) { return a + p.s.t; }, 0), gente = {}; P.forEach(function (p) { gente[p.email] = 1; });
    var h = '<div class="num"><div><b>' + N(Object.keys(gente).length) + '</b><span>' + (Object.keys(gente).length === 1 ? 'giocatore' : 'giocatori') + '</span></div><div><b>' + N(n) + '</b><span>' + (n === 1 ? 'partita' : 'partite') + '</span></div><div><b>' + H(dur(tot)) + '</b><span>di gioco in tutto</span></div><div><b>' + H(dur(med(P.map(function (p) { return p.s.t; })))) + '</b><span>partita tipica</span></div><div><b>' + N(Math.max.apply(null, P.map(function (p) { return p.s.max; }))) + '</b><span>abitanti, la città più grande</span></div></div>';
    var quanti = function (v, m) { m = m || n; return m < 5 ? v + ' su ' + m : Math.round(v / m * 100) + '%'; }, I = P.filter(function (p) { return !p.s.vec; });   // (le città cominciate prima di raccogliere i dati non hanno i primi passi)
    h += '<div class="col">' + carta('Fin dove arrivano', 'Quante partite ci arrivano e dopo quanto tempo di gioco, di solito.', barre(TAPPE.map(function (t) { var a = I.filter(function (p) { return p.q.pr[t[0]]; }); return [t[1], a.length, quanti(a.length, I.length || 1) + (a.length ? ' · dopo ' + dur(med(a.map(function (p) { return p.q.pr[t[0]]; }))) : '')]; }), I.length || 1));
    var F = [['Meno di 5 minuti', 0, 300], ['5 – 15 minuti', 300, 900], ['15 – 30 minuti', 900, 1800], ['30 – 60 minuti', 1800, 3600], ['Più di un’ora', 3600, 1e9]];
    h += carta('Quanto dura una partita', 'Tempo vero di gioco, senza il menu e senza la pausa fuori dalla pagina.', barre(F.map(function (f) { var v = P.filter(function (p) { return p.s.t >= f[1] && p.s.t < f[2]; }).length; return [f[0], v, quanti(v)]; }), n));
    var C = somma(P, 'c'), fatti = {}; C.forEach(function (x) { fatti[x[0]] = 1; }); var mai = D.tutti.filter(function (x) { return !fatti[x]; });
    h += carta('Cosa costruiscono', 'Quante volte in tutto, e in quante partite.', barre(C.filter(function (x) { return !/tratti/.test(x[0]); }).slice(0, 14).map(function (x) { return [x[0], x[1], N(x[1]) + ' · ' + sing(x[2], 'partita', 'partite')]; })) + (mai.length ? '<details><summary>Mai costruiti da nessuno (' + mai.length + ')</summary><div class="chip">' + mai.map(function (x) { return '<span>' + H(x) + '</span>'; }).join('') + '</div></details>' : ''));
    h += carta('Dove si bloccano', 'I messaggi di errore che il gioco ha mostrato più spesso.', righe(somma(P, 'msg').slice(0, 10).map(function (x) { return [x[0], N(x[1]) + '×', sing(x[2], 'partita', 'partite')]; })));
    var sad = {}, st = somma(P, 'st'); P.forEach(function (p) { (p.q.sad || []).forEach(function (x) { var v = sad[x[0]] || (sad[x[0]] = [0, 0]); v[0]++; v[1] += x[1]; }); });
    h += carta('Cosa non va nelle città', 'I simboli sugli edifici quando hanno smesso di giocare.', righe(st.slice(0, 8).map(function (x) { return [x[0], sing(x[1], 'edificio', 'edifici'), sing(x[2], 'partita', 'partite')]; })));
    h += carta('Perché la gente è scontenta', 'Le cose che tolgono più felicità alle case.', righe(Object.keys(sad).map(function (k) { return [k, sad[k][0], sad[k][1] / sad[k][0]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 8).map(function (x) { return [x[0], (Math.round(x[2] * 10) / 10).toLocaleString('it-IT').replace('-', '−'), sing(x[1], 'partita', 'partite')]; })));
    var tu = {}, fin = 0; P.forEach(function (p) { if (p.s.tutT && p.s.tutF >= p.s.tutT) fin++; else { var k = p.s.tutP || (p.s.tutF ? 'Chiuso dopo ' + sing(p.s.tutF, 'passo', 'passi') : 'Non l’hanno aperto'); tu[k] = (tu[k] || 0) + 1; } });
    h += carta('Tutorial', 'A che passo si sono fermati.', righe([['Finito tutto', quanti(fin)]].concat(Object.keys(tu).sort(function (a, b) { return tu[b] - tu[a]; }).slice(0, 9).map(function (k) { return [k, quanti(tu[k])]; }))));
    h += carta('Finestre aperte', 'Quali parti del gioco usano.', righe(somma(P, 'win').slice(0, 10).map(function (x) { return [x[0], N(x[1]) + '×', sing(x[2], 'partita', 'partite')]; })));
    var dev = {}; P.forEach(function (p) { var k = p.s.disp || '?', v = dev[k] || (dev[k] = { n: 0, f: [] }); v.n++; if (p.s.fps) v.f.push(p.s.fps); });
    h += carta('Dispositivi', 'Fotogrammi al secondo: sopra 50 va fluido, sotto 25 va a scatti.', righe(Object.keys(dev).sort(function (a, b) { return dev[b].n - dev[a].n; }).map(function (k) { return [k, dev[k].f.length ? med(dev[k].f) + ' al secondo' : '–', sing(dev[k].n, 'partita', 'partite')]; })));
    h += carta('Errori del gioco', 'Da mandare a Claude per sistemarli.', righe(somma(P, 'err').slice(0, 10).map(function (x) { return [x[0], N(x[1]) + '×', sing(x[2], 'partita', 'partite')]; })) || '<p>Nessun errore.</p>') + '</div>';
    h += '<section><h2>Le partite</h2><p class="sub">Premi una partita per vedere la città, i grafici e cosa ha fatto.</p><div id="lista">' + P.map(function (p) { var s = p.s; return '<button type="button" class="part" aria-expanded="false" data-id="' + H(p.id) + '"><b>' + H(p.chi) + ' · ' + H(s.nome) + '</b><small>' + H([giorno(p.ult), dur(s.t), sing(s.pop, 'abitante', 'abitanti'), sing(s.edif, 'edificio', 'edifici'), s.fel == null ? '' : 'felicità ' + s.fel + '%', s.modo, s.disp].filter(Boolean).join(' · ')) + '</small></button>'; }).join('') + '</div></section>';
    if (chi) h += '<div class="azioni"><button type="button" class="r" id="via">Cancella tutti i dati di gioco di questa persona</button></div>';
    c.innerHTML = h;
    Array.prototype.forEach.call(c.querySelectorAll('.part'), function (b) { b.onclick = function () { apri(b); }; });
    if (chi) conferma($('via'), 'email', chi, null);
  }
  function conferma(b, cosa, v, poi) {
    var si = false; b.onclick = function () { if (!si) { si = true; b.textContent = 'Sicuro? Premi ancora per cancellare'; setTimeout(function () { if (!b.disabled) { si = false; b.textContent = testo; } }, 5000); return; } b.disabled = true; b.textContent = 'Cancello…'; var o = {}; o[cosa] = v; chiama('cancellaPartite', o, function () { chi = ''; carica(); }, function (e) { b.textContent = 'Non riuscito: ' + e; }); }; var testo = b.textContent;
  }
  function linea(t, V, f) {   // una linea sola, con il valore sotto il dito
    var n = V.length; if (n < 2) return ''; var a = Math.min.apply(null, V.concat(0)), b = Math.max.apply(null, V.concat(1)), y = function (v) { return 86 - (v - a) / (b - a) * 80; }, pt = V.map(function (v, i) { return (i / (n - 1) * 600).toFixed(1) + ',' + y(v).toFixed(1); }).join(' ');
    return '<div class="graf" data-v="' + H(JSON.stringify(V)) + '" data-f="' + f + '"><h3>' + H(t) + ' <output></output></h3><svg viewBox="0 0 600 92" preserveAspectRatio="none" role="img" aria-label="' + H(t + ': da ' + N(V[0]) + ' a ' + N(V[n - 1]) + ', massimo ' + N(b)) + '"><line x1="0" x2="600" y1="' + y(0) + '" y2="' + y(0) + '" stroke="#cfc8b6" vector-effect="non-scaling-stroke"/><polyline points="' + pt + '" fill="none" stroke="#2a6fdb" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><line class="x" y1="0" y2="92" stroke="#111" vector-effect="non-scaling-stroke" visibility="hidden"/></svg></div>';
  }
  function dito(box, passo) {
    Array.prototype.forEach.call(box.querySelectorAll('.graf'), function (g) {
      var V = JSON.parse(g.dataset.v), o = g.querySelector('output'), x = g.querySelector('.x'), sv = g.querySelector('svg'), un = function (v) { return g.dataset.f === 'e' ? N(v) + ' €' : g.dataset.f === 'p' ? N(v) + '%' : N(v); }, fine = function () { x.setAttribute('visibility', 'hidden'); o.textContent = 'alla fine ' + un(V[V.length - 1]); };
      fine(); sv.onpointermove = sv.onpointerdown = function (e) { var r = sv.getBoundingClientRect(), i = Math.max(0, Math.min(V.length - 1, Math.round((e.clientX - r.left) / r.width * (V.length - 1)))), X = i / (V.length - 1) * 600; x.setAttribute('x1', X); x.setAttribute('x2', X); x.setAttribute('visibility', 'visible'); o.textContent = 'minuto ' + N(i * passo) + ': ' + un(V[i]); }; sv.onpointerleave = fine;
    });
  }
  var VERBO = { '+': 'Costruisce ', '-': 'Demolisce ', s: 'Sblocca: ', l: '★ Diventa ', o: '🏆 Obiettivo: ', t: 'Tutorial: ', e: '⚠ ', p: '👥 ', i: '', r: '' };
  function apri(b) {
    if (b.getAttribute('aria-expanded') === 'true') { b.setAttribute('aria-expanded', 'false'); b.nextSibling.remove(); return; }
    b.setAttribute('aria-expanded', 'true'); var p = D.p.filter(function (q) { return q.id === b.dataset.id; })[0], s = p.s, box = document.createElement('div'); box.className = 'det'; box.textContent = 'Carico…'; b.after(box);
    chiama('dettaglioPartita', p.id, function (r) {
      var u = r.ses[r.ses.length - 1].d, V = u.h || [], col = function (i) { return V.map(function (q) { return Math.max(i === 2 ? 0 : -1e9, q[i]); }); }, vel = (p.q.vel || []), vt = vel.reduce(function (a, v) { return a + v; }, 0) || 1, righeD = '';
      r.ses.forEach(function (x) { x.d.d.forEach(function (e) { var ses = e[1] === 'i' || e[1] === 'r'; righeD += '<li' + (ses ? ' class="s"' : '') + '><time>' + ora(e[0]) + '</time><span>' + H((VERBO[e[1]] || '') + (e[3] > 1 ? N(e[3]) + ' × ' : '') + e[2]) + (ses ? ' · ' + H(giorno(x.quando)) : '') + '</span></li>'; }); });
      var ed = Object.keys(u.ora || {}).sort(function (x, y) { return u.ora[y] - u.ora[x]; });
      var fatti = [['Iniziata', giorno(s.ini)], ['Tempo di gioco', dur(s.t) + (s.att < s.t * 0.7 ? ' (di cui ' + dur(s.att) + ' toccando qualcosa)' : '')], ['Volte che ha giocato', s.n], ['Abitanti', N(s.pop) + (s.max > s.pop ? ' (al massimo ' + N(s.max) + ')' : '')], ['Fondi', s.soldi == null ? 'infiniti' : N(s.soldi) + ' €'], ['Livello', s.liv], ['Sblocchi presi', s.sbl == null ? 'tutti' : s.sbl], ['Obiettivi riscossi', s.ob], ['Tutorial', s.tutF + ' passi su ' + s.tutT + (s.tutP ? ', fermo a «' + s.tutP + '»' : '')], ['Velocità', ['in pausa', '1x', '2x', '5x'].map(function (q, i) { return Math.round((vel[i] || 0) / vt * 100) + '% ' + q; }).filter(function (q) { return q[0] !== '0'; }).join(', ')], ['Mappa', s.dim + ' × ' + s.dim + ', modalità ' + s.modo + (s.trucchi ? ' (con i trucchi)' : '')], ['Dispositivo', s.disp + ', schermo ' + s.sch + (s.fps ? ', ' + s.fps + ' fotogrammi al secondo' : '')], ['Versione e lingua', s.ver + ' · ' + s.lin]];
      box.innerHTML = '<div class="due"><div>' + (u.map ? '<h3>La città dall’alto</h3><img class="map" alt="La città vista dall’alto" src="' + H(u.map) + '"><div class="leg"><span><i style="background:#e8553d"></i>case</span><span><i style="background:#f0b429"></i>campi e industrie</span><span><i style="background:#9a4fd8"></i>negozi e svago</span><span><i style="background:#2f6fb8"></i>servizi</span><span><i style="background:#1f7a3a"></i>parchi</span><span><i style="background:#3b3f4f"></i>strade</span></div>' : '') + '</div><div>' + linea('Abitanti', col(0), 'n') + linea('Fondi', col(1), 'e') + linea('Felicità', col(2), 'p') + '</div></div>'
        + '<div class="due"><div><h3>La partita</h3>' + righe(fatti) + '</div><div><h3>Cosa ha fatto, minuto per minuto</h3><ol class="diario" tabindex="0">' + righeD + '</ol></div></div>'
        + '<h3>Cosa c’è nella città</h3><div class="chip">' + ed.map(function (k) { return '<span>' + H(k) + ' ' + N(u.ora[k]) + '</span>'; }).join('') + '</div><div class="azioni">' + (r.citta ? '<a class="btn g" target="_blank" rel="noopener" href="' + H(D.link + '?citta=' + p.id + '#v=' + K) + '">🏙 Apri la città nel gioco</a>' : '') + '<button type="button" class="r">Cancella questa partita</button></div>';
      dito(box, u.hs || 1); conferma(box.querySelector('.r'), 'id', p.id);
    }, function (e) { box.textContent = 'Non riesco a caricarla: ' + e; });
  }
  function carica() {
    chiama('datiPartite', null, function (r) {
      D = r; $('quando').textContent = 'Aggiornato alle ' + new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) + ' · solo i beta tester che hanno detto di sì';
      var g = {}; D.p.forEach(function (p) { g[p.email] = p.chi; }); var e = Object.keys(g).sort(function (a, b) { return g[a].localeCompare(g[b]); });
      $('filtro').hidden = e.length < 2; $('chi').innerHTML = '<option value="">Tutti</option>' + e.map(function (x) { return '<option value="' + H(x) + '">' + H(g[x]) + '</option>'; }).join(''); $('chi').value = chi; $('chi').onchange = function () { chi = this.value; disegna(); }; disegna();
    }, function (e) { $('quando').textContent = 'Non riesco a caricare le partite: ' + e; });
  }
  carica();
})();
</script>`;
