/**
 * Supplyville – beta tester. Questo programma vive DENTRO il foglio Google "Supplyville – Beta tester" dell'account del gioco
 * (Estensioni → Apps Script): qui c'è la copia. Non contiene niente di segreto: la chiave del gioco sta nelle proprietà dello script.
 *
 * - il formulario del sito scrive una riga nuova (azione 'iscrivi')
 * - una spunta nella colonna "Invita" manda a quella persona l'email con la SUA password (testi nel foglio "Email di invito")
 * - la pagina www.supplyville.com/test/ chiede qui se una password personale è buona (azione 'entra')
 * - Stato "Bloccato" = quella password non apre più il gioco
 *
 * La prima volta: eseguire prepara() e dare i permessi, poi Esegui il deployment → App web (esegui come me, accesso: chiunque).
 * Dopo una modifica: Gestisci deployment → modifica → nuova versione (l'indirizzo resta lo stesso).
 * @OnlyCurrentDoc
 */
const FOGLIO = 'Beta tester', TESTI = 'Email di invito', LINK = 'https://www.supplyville.com/test/', POSTA = 'supplyville.game@gmail.com', MAX_GIORNO = 400;
const COL = ['Invita', 'Stato', 'Nome', 'Email', 'Dove gioca', 'Lingua', 'Iscritto il', 'Password', 'Invitato il', 'Ultimo accesso', 'Accessi', 'Note'];
const C = { invita: 1, stato: 2, nome: 3, email: 4, gioca: 5, lingua: 6, iscritto: 7, password: 8, invitato: 9, ultimo: 10, accessi: 11, note: 12 };
const STATI = ['Nuovo', 'Invitato', 'Gioca', 'Bloccato', 'Errore'];
const EMAIL_OK = /^[^\s@,;:<>"'()\[\]\\]+@[^\s@,;:<>"'()\[\]\\]+\.[^\s@,;:<>"'()\[\]\\]{2,}$/;
const INVITI = [
  ['es', 'Tu acceso a la beta de Supplyville', 'Hola, {nome}:\n\nGracias por apuntarte a la beta. Ya puedes probar la versión más nueva de Supplyville:\n\n{link}\n\nTu contraseña: {password}\n\nEs solo para ti: no la compartas, por favor. La escribes una vez en cada dispositivo y ya está. En el móvil se juega mejor en horizontal.\n\nSi encuentras un fallo, usa «Informar de un error» en el menú del juego. Y si quieres contarnos qué te parece, responde a este correo.\n\nSi no quieres seguir en la beta, respóndenos y te borramos de la lista.\n\nSupplyville\nhttps://www.supplyville.com'],
  ['it', 'Il tuo accesso alla beta di Supplyville', 'Ciao {nome},\n\ngrazie per esserti iscritto alla beta. Puoi già provare la versione più nuova di Supplyville:\n\n{link}\n\nLa tua password: {password}\n\nÈ solo per te: non condividerla, per favore. La scrivi una volta su ogni dispositivo e basta. Sul telefono si gioca meglio in orizzontale.\n\nSe trovi un errore, usa «Segnala un bug» nel menu del gioco. E se vuoi dirci cosa ne pensi, rispondi a questa email.\n\nSe non vuoi più far parte della beta, rispondici e ti togliamo dalla lista.\n\nSupplyville\nhttps://www.supplyville.com/it/'],
  ['en', 'Your access to the Supplyville beta', 'Hi {nome},\n\nThank you for joining the beta. You can already try the newest version of Supplyville:\n\n{link}\n\nYour password: {password}\n\nIt is just for you, so please do not share it. You type it once on each device and that is all. On a phone the game plays best in landscape.\n\nIf you find a bug, use "Report a bug" in the game menu. And if you want to tell us what you think, just reply to this email.\n\nIf you no longer want to be part of the beta, reply and we will take you off the list.\n\nSupplyville\nhttps://www.supplyville.com/en/']
];

// ---------- preparazione (si può rifare: non tocca le righe che ci sono già) ----------
function prepara() {
  const ss = SpreadsheetApp.getActive(), P = PropertiesService.getScriptProperties();
  ss.rename('Supplyville – Beta tester'); ss.setSpreadsheetTimeZone('Europe/Madrid');
  let sh = ss.getSheetByName(FOGLIO);
  if (!sh) { sh = ss.getSheets()[0]; sh.setName(FOGLIO); }
  sh.getRange(1, 1, 1, COL.length).setValues([COL]).setFontWeight('bold').setBackground('#1a1c2c').setFontColor('#ffd23f').setVerticalAlignment('middle');
  sh.setFrozenRows(1); sh.setRowHeight(1, 34);
  [64, 92, 150, 240, 110, 64, 130, 165, 130, 130, 70, 260].forEach((w, i) => sh.setColumnWidth(i + 1, w));
  sh.getRange(1, C.invita).setNote('Spunta = gli arriva subito l\'email con la sua password. Per rimandarla togli la spunta e rimettila.');
  sh.getRange(1, C.stato).setNote('Scegli "Bloccato" per spegnere la password di una persona.');
  sh.getRange(1, C.ultimo).setNote('L\'ultima volta che ha aperto il gioco con la sua password.');
  const colori = { Nuovo: '#fff2c2', Invitato: '#cfe8ff', Gioca: '#c9f0cf', Bloccato: '#d9d9d9', Errore: '#ffc9c6' }, r = sh.getRange(2, C.stato, sh.getMaxRows() - 1, 1);
  sh.setConditionalFormatRules(Object.keys(colori).map(s => SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(s).setBackground(colori[s]).setRanges([r]).build()));
  let t = ss.getSheetByName(TESTI);
  if (!t) {
    t = ss.insertSheet(TESTI);
    t.getRange(1, 1, 1, 3).setValues([['Lingua', 'Oggetto', 'Testo ({nome}, {link} e {password} si riempiono da soli)']]).setFontWeight('bold').setBackground('#1a1c2c').setFontColor('#ffd23f');
    t.getRange(2, 1, INVITI.length, 3).setValues(INVITI).setVerticalAlignment('top').setWrap(true);
    [70, 300, 760].forEach((w, i) => t.setColumnWidth(i + 1, w)); t.setFrozenRows(1);
  }
  if (!P.getProperty('CHIAVE')) P.setProperty('CHIAVE', Utilities.base64Encode(caso()));
  ScriptApp.getProjectTriggers().forEach(g => { if (g.getHandlerFunction() === 'spunta') ScriptApp.deleteTrigger(g); });
  ScriptApp.newTrigger('spunta').forSpreadsheet(ss).onEdit().create();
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
function doGet() { return ContentService.createTextOutput('Supplyville'); }
function doPost(e) {
  let d = {}, r = { ok: false };
  try { d = JSON.parse(e.postData.contents) || {}; r = d.a === 'iscrivi' ? iscrivi(d) : d.a === 'entra' ? entra(d) : r; }
  catch (x) { console.error(x); r = { ok: false, errore: 'server' }; }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}
const foglio = () => SpreadsheetApp.getActive().getSheetByName(FOGLIO);
const colonna = (sh, c) => sh.getLastRow() < 2 ? [] : sh.getRange(2, c, sh.getLastRow() - 1, 1).getValues().map(r => r[0]);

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
    avvisa(P, nome, sh.getLastRow() - 1);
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
  const r = i + 2, stato = sh.getRange(r, C.stato).getValue(); if (stato === 'Bloccato') return { ok: false, errore: 'password' };
  sh.getRange(r, C.ultimo, 1, 2).setValues([[new Date(), (+sh.getRange(r, C.accessi).getValue() || 0) + 1]]);
  if (stato !== 'Gioca') sh.getRange(r, C.stato).setValue('Gioca');
  return { ok: true, k: PropertiesService.getScriptProperties().getProperty('CHIAVE') };
}

// ---------- la spunta "Invita" (e le righe scritte a mano: basta nome ed email) ----------
function spunta(e) {
  const g = e.range, sh = g.getSheet(); if (sh.getName() !== FOGLIO) return;
  const da = Math.max(2, g.getRow()), a = g.getLastRow(), c1 = g.getColumn(), c2 = g.getLastColumn();
  for (let r = da; r <= a; r++) {
    if (c1 <= C.email && c2 >= C.email && sh.getRange(r, C.email).getValue() && !sh.getRange(r, C.stato).getValue()) {
      sistema(sh, r); sh.getRange(r, C.stato).setValue('Nuovo'); sh.getRange(r, C.iscritto).setValue(new Date());
      if (!sh.getRange(r, C.lingua).getValue()) sh.getRange(r, C.lingua).setValue('es');
    }
    if (c1 <= C.invita && sh.getRange(r, C.invita).getValue() === true) invita(sh, r);
  }
}
function invita(sh, r) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const v = sh.getRange(r, 1, 1, COL.length).getValues()[0], email = String(v[C.email - 1]).replace(/^'/, '').trim(), via = t => { sh.getRange(r, C.invita).setValue(false); SpreadsheetApp.getActive().toast(t, 'Supplyville', 10); };
    if (v[C.stato - 1] === 'Bloccato') return via('Questa persona è bloccata: cambia prima lo stato.');
    if (!EMAIL_OK.test(email)) return via('Controlla l\'email della riga ' + r + '.');
    if (MailApp.getRemainingDailyQuota() < 1) return via('Google permette 100 email al giorno: riprova domani.');
    const lingua = ['es', 'it', 'en'].includes(v[C.lingua - 1]) ? v[C.lingua - 1] : 'es', T = SpreadsheetApp.getActive().getSheetByName(TESTI), m = (T ? T.getDataRange().getValues() : INVITI).find(x => x[0] === lingua) || INVITI.find(x => x[0] === lingua);
    const pw = v[C.password - 1] || nuovaPassword(); sh.getRange(r, C.password).setValue(pw);
    const metti = s => String(s).replace(/\{nome\}/g, () => String(v[C.nome - 1]).replace(/^'/, '')).replace(/\{link\}/g, () => LINK + '?l=' + lingua).replace(/\{password\}/g, () => pw);
    try { MailApp.sendEmail(email, metti(m[1]), metti(m[2]), { name: 'Supplyville' }); }
    catch (x) { sh.getRange(r, C.stato).setValue('Errore'); return via('L\'email a ' + email + ' non è partita: ' + x.message); }
    if (v[C.stato - 1] !== 'Gioca') sh.getRange(r, C.stato).setValue('Invitato');
    sh.getRange(r, C.invitato).setValue(new Date());
  } finally { lock.releaseLock(); }
}
