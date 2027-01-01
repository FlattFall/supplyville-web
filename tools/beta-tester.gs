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
 * - Stato "Bloccato" = quella password non apre più il gioco
 *
 * La prima volta: eseguire prepara() e dare i permessi, poi Esegui il deployment → App web (esegui come me, accesso: chiunque).
 * Dopo una modifica: Gestisci deployment → modifica → nuova versione (l'indirizzo resta lo stesso).
 * @OnlyCurrentDoc
 */
const FOGLIO = 'Beta tester', TESTI = 'Email di invito', LINK = 'https://www.supplyville.com/test/', POSTA = 'supplyville.game@gmail.com', MAX_GIORNO = 400, T0 = 2;   // T0 = riga dei titoli (sopra c'è il link degli inviti)
const APP = 'https://script.google.com/macros/s/AKfycbxYnMYzwSLGSOCV3Bl8lI2oV2ViZHUPo0-V1sLO2oNvtgMmiHoaLAoSeGemWHh2XlNA/exec';
const COL = ['Invita', 'Stato', 'Nome', 'Email', 'Dove gioca', 'Lingua', 'Iscritto il', 'Password', 'Invitato il', 'Ultimo accesso', 'Accessi', 'Note'];
const C = { invita: 1, stato: 2, nome: 3, email: 4, gioca: 5, lingua: 6, iscritto: 7, password: 8, invitato: 9, ultimo: 10, accessi: 11, note: 12 };
const STATI = ['Nuovo', 'Invitato', 'Gioca', 'Bloccato', 'Errore'];
const EMAIL_OK = /^[^\s@,;:<>"'()\[\]\\]+@[^\s@,;:<>"'()\[\]\\]+\.[^\s@,;:<>"'()\[\]\\]{2,}$/;
const INVITI = [
  ['es', 'Tu acceso a la beta de Supplyville', 'Hola, {nome}:\n\nGracias por apuntarte a la beta. Ya puedes probar la versión más nueva de Supplyville. Este es tu enlace personal:\n\n{link}\n\nSi en otro dispositivo te pide la contraseña, es esta: {password}\n\nSon solo para ti: no los compartas, por favor. En el móvil se juega mejor en horizontal.\n\nSi encuentras un fallo, usa «Informar de un error» en el menú del juego. Y si quieres contarnos qué te parece, responde a este correo.\n\nSi no quieres seguir en la beta, respóndenos y te borramos de la lista.\n\nSupplyville\nhttps://www.supplyville.com'],
  ['it', 'Il tuo accesso alla beta di Supplyville', 'Ciao {nome},\n\ngrazie per esserti iscritto alla beta. Puoi già provare la versione più nuova di Supplyville. Questo è il tuo link personale:\n\n{link}\n\nSe su un altro dispositivo ti chiede la password, è questa: {password}\n\nSono solo per te: non condividerli, per favore. Sul telefono si gioca meglio in orizzontale.\n\nSe trovi un errore, usa «Segnala un bug» nel menu del gioco. E se vuoi dirci cosa ne pensi, rispondi a questa email.\n\nSe non vuoi più far parte della beta, rispondici e ti togliamo dalla lista.\n\nSupplyville\nhttps://www.supplyville.com/it/'],
  ['en', 'Your access to the Supplyville beta', 'Hi {nome},\n\nThank you for joining the beta. You can already try the newest version of Supplyville. This is your personal link:\n\n{link}\n\nIf another device asks you for the password, it is this one: {password}\n\nThey are just for you, so please do not share them. On a phone the game plays best in landscape.\n\nIf you find a bug, use "Report a bug" in the game menu. And if you want to tell us what you think, just reply to this email.\n\nIf you no longer want to be part of the beta, reply and we will take you off the list.\n\nSupplyville\nhttps://www.supplyville.com/en/']
];

// ---------- preparazione (si può rifare: non tocca le righe che ci sono già) ----------
function prepara() {
  const ss = SpreadsheetApp.getActive(), P = PropertiesService.getScriptProperties();
  ss.rename('Supplyville – Beta tester'); ss.setSpreadsheetTimeZone('Europe/Madrid');
  let sh = ss.getSheetByName(FOGLIO);
  if (!sh) { sh = ss.getSheets()[0]; sh.setName(FOGLIO); }
  if (sh.getRange(1, 1).getValue() === COL[0]) sh.insertRowBefore(1);   // tabella della prima versione
  if (!P.getProperty('INVITI')) P.setProperty('INVITI', Utilities.base64EncodeWebSafe(caso()).replace(/=/g, ''));
  sh.getRange(1, 1, 1, COL.length).clearNote().setBackground('#ffd23f').setFontColor('#111111').setFontWeight('bold').setVerticalAlignment('middle');
  sh.getRange(1, 1).setRichTextValue(SpreadsheetApp.newRichTextValue().setText('📨 Metti la spunta a chi vuoi invitare, poi premi qui per mandare gli inviti').setLinkUrl(APP + '?inviti=' + P.getProperty('INVITI')).build());
  sh.getRange(T0, 1, 1, COL.length).setValues([COL]).setFontWeight('bold').setBackground('#1a1c2c').setFontColor('#ffd23f').setVerticalAlignment('middle');
  sh.setFrozenRows(T0); sh.setRowHeight(1, 40); sh.setRowHeight(T0, 34);
  [64, 92, 150, 240, 110, 64, 130, 165, 130, 130, 70, 260].forEach((w, i) => sh.setColumnWidth(i + 1, w));
  sh.getRange(T0, C.stato).setNote('Scegli "Bloccato" per spegnere la password di una persona.');
  sh.getRange(T0, C.ultimo).setNote('L\'ultima volta che ha aperto il gioco con la sua password.');
  const colori = { Nuovo: '#fff2c2', Invitato: '#cfe8ff', Gioca: '#c9f0cf', Bloccato: '#d9d9d9', Errore: '#ffc9c6' }, r = sh.getRange(T0 + 1, C.stato, sh.getMaxRows() - T0, 1);
  sh.setConditionalFormatRules(Object.keys(colori).map(s => SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(s).setBackground(colori[s]).setRanges([r]).build()));
  let t = ss.getSheetByName(TESTI);
  if (!t || P.getProperty('TESTI') !== '2') {   // '2' = testi con il link personale
    if (t) t.clear(); else t = ss.insertSheet(TESTI);
    P.setProperty('TESTI', '2');
    t.getRange(1, 1, 1, 3).setValues([['Lingua', 'Oggetto', 'Testo ({nome}, {link} e {password} si riempiono da soli)']]).setFontWeight('bold').setBackground('#1a1c2c').setFontColor('#ffd23f');
    t.getRange(2, 1, INVITI.length, 3).setValues(INVITI).setVerticalAlignment('top').setWrap(true);
    [70, 300, 760].forEach((w, i) => t.setColumnWidth(i + 1, w)); t.setFrozenRows(1);
  }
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
function doGet(e) { const k = e && e.parameter && e.parameter.inviti; return k && k === PropertiesService.getScriptProperties().getProperty('INVITI') ? paginaInviti(k) : ContentService.createTextOutput('Supplyville'); }
function doPost(e) {
  let d = {}, r = { ok: false };
  try { d = JSON.parse(e.postData.contents) || {}; r = d.a === 'iscrivi' ? iscrivi(d) : d.a === 'entra' ? entra(d) : r; }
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
    sh.appendRow([false, 'Nuovo', nome, testo(email, 120), ['Telefono', 'PC', 'Telefono e PC'][gioca], lingua, new Date(), '', '', '', 0, '']);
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
  return { ok: true, k: PropertiesService.getScriptProperties().getProperty('CHIAVE') };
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
  if (!k || k !== PropertiesService.getScriptProperties().getProperty('INVITI')) throw new Error('link non valido');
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
