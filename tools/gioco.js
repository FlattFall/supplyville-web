// Aggiorna il gioco che sta su www.supplyville.com. Dal 30/12/2026 city-builder diventa PRIVATO (richiesta dell'utente: il gioco completo
// non deve più essere gratis per tutti), quindi GitHub non può più leggerlo da solo: lo si costruisce qui e si pubblica con un commit.
//   node tools/gioco.js demo      jugar/  = la demo, dal ramo `sito` di city-builder (SOLO quando lo dice l'utente)
//   node tools/gioco.js test      test/   = il gioco completo cifrato, dal ramo `main`: il link di prova dell'utente, si apre con la password
//   node tools/gioco.js chiave    password nuova (la scrive qui, una volta sola: NON va messa in nessun file) e poi `test`
//   node tools/gioco.js beta      fa aprire il gioco anche alle password personali dei beta tester. Servono PW= (password dell'utente) e
//                                 BETA= (la CHIAVE che scrive mostraChiave() nel programma della tabella, tools/beta-tester.gs). Una volta sola:
//                                 si rifà dopo `chiave`, o se la tabella cambia CHIAVE (così si buttano fuori tutti i dispositivi)
// city-builder si cerca in ../city-builder (o CB=cartella). Poi: git add -A && git commit && git push (vedi CLAUDE.md, "GIOCO SUL SITO").
//
// Come è protetto test/: ogni pubblicazione ha una chiave a caso (AES-256-GCM) che cifra la pagina intera del gioco; la chiave è chiusa con la
// chiave pubblica RSA di test/chiave.json; la chiave privata sta nello stesso file, chiusa a sua volta con la password (PBKDF2, 600.000 giri).
// Così per pubblicare NON serve la password, e chi scarica i file senza password non ci fa niente.
const fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib'), { execFileSync } = require('child_process'), { webcrypto: wc } = require('crypto');
const R = path.join(__dirname, '..'), CB = path.resolve(process.env.CB || path.join(R, '../city-builder')), T = path.join(R, 'test'), S = wc.subtle;
const b64 = b => Buffer.from(b).toString('base64'), rnd = n => wc.getRandomValues(new Uint8Array(n)), git = (...a) => execFileSync('git', ['-C', CB, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 }).trim();
const ITER = 600000;
let esbuild; try { esbuild = require('esbuild'); } catch (e) { esbuild = require('/opt/npm-tools/node_modules/esbuild'); }

// i file di un ramo di city-builder come sono su GitHub (mai le modifiche non ancora pubblicate)
function estrai(ramo) {
  git('fetch', '-q', 'origin', `+refs/heads/${ramo}:refs/remotes/origin/${ramo}`);
  const c = git('rev-parse', 'origin/' + ramo), d = fs.mkdtempSync(path.join(os.tmpdir(), 'sv-gioco-')), tar = path.join(d, 'g.tar');
  git('archive', '-o', tar, c); fs.mkdirSync(path.join(d, 'g')); execFileSync('tar', ['-xf', tar, '-C', path.join(d, 'g')]); fs.rmSync(tar);
  return { c, dir: path.join(d, 'g'), via: () => fs.rmSync(d, { recursive: true, force: true }) };
}

function demo() {
  const g = estrai('sito'), out = path.join(g.dir, '..', 'demo');
  execFileSync('node', [path.join(g.dir, 'tools/build-demo.js'), out], { stdio: 'inherit', env: { ...process.env, NODE_PATH: [process.env.NODE_PATH, '/opt/npm-tools/node_modules'].filter(Boolean).join(':') } });
  if (!fs.readFileSync(path.join(out, 'index.html'), 'utf8').includes('SUPPLY_DEMO = true')) throw new Error('non è la demo: sul sito il gioco completo NON deve andare');
  // dal 01/01/2027 nei file della demo il codice del gioco completo non c'è (city-builder/tools/demo-cut.js): se ricompare ci si ferma
  const js = fs.readdirSync(path.join(out, 'js')).map(f => fs.readFileSync(path.join(out, 'js', f), 'utf8')).join('\n'), left = ['serializeGame', 'cheatUnlockAll', 'makemoney', 'airCruisePath', 'buildMetroNet', 'drawOfficeTower3', 'drawNuclearPlant1', 'drawCollider6', 'drawApCoaster', 'openParkEditor'].filter(x => js.includes(x));
  if (left.length || fs.readFileSync(path.join(out, 'index.html'), 'utf8').includes('DEMO INTERA')) throw new Error('la demo ha dentro pezzi del gioco completo: ' + left.join(', '));
  fs.rmSync(path.join(R, 'jugar'), { recursive: true, force: true }); fs.cpSync(out, path.join(R, 'jugar'), { recursive: true }); fs.writeFileSync(path.join(R, 'jugar/commit.txt'), g.c + '\n');
  g.via(); console.log('jugar/ = demo dal commit', g.c.slice(0, 8));
}

// la pagina del gioco in un file solo: ogni script resta uno script a parte (unirli in uno rompe il gioco, vedi pages.yml di city-builder)
function pagina(dir) {
  const min = (f, loader) => esbuild.transformSync(fs.readFileSync(path.join(dir, f), 'utf8'), { minify: true, loader, charset: 'utf8' }).code;
  let h = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), n = 0;
  h = h.replace(/<script src="(js\/[^"?]+\.js)"><\/script>/g, (m, f) => { n++; return '<script>' + min(f, 'js').replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--') + '</script>'; });
  h = h.replace('<link rel="stylesheet" href="style.css">', () => '<style>' + min('style.css', 'css') + '</style>').replace('href="manifest.json"', 'href="/test/manifest.json"').replace('href="icons/icon-180.png"', 'href="/jugar/icons/icon-180.png"').replace('<head>', '<head>\n<meta name="robots" content="noindex, nofollow">');
  const left = h.replace(/<script>[\s\S]*?<\/script>|<style>[\s\S]*?<\/style>/g, '').match(/(src|href)="(?!\/|data:|#|https?:)[^"]+"/g);
  if (left || n < 50 || h.includes('SUPPLY_DEMO = true;</script>')) throw new Error('index.html del gioco cambiato: ' + n + ' script, file rimasti fuori: ' + left);
  return h;
}

async function test(rifai) {
  const K = JSON.parse(fs.readFileSync(path.join(T, 'chiave.json'), 'utf8')), g = estrai('main'), h = pagina(g.dir), ver = JSON.parse(fs.readFileSync(path.join(g.dir, 'package.json'), 'utf8')).version; g.via();
  // stesso gioco (sono cambiate solo note o prove) = non si riscrive: il file cifrato cambierebbe comunque, 1 MB in più nella storia per niente
  const f = path.join(T, 'gioco.json'), sum = b64(await S.digest('SHA-256', Buffer.from(h))).slice(0, 22);
  if (!rifai && fs.existsSync(f) && JSON.parse(fs.readFileSync(f, 'utf8')).h === sum) return console.log('test/ ha già questo gioco (' + ver + ')');
  const pub = await S.importKey('spki', Buffer.from(K.pub, 'base64'), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']), raw = rnd(32), iv = rnd(12);
  const key = await S.importKey('raw', raw, 'AES-GCM', false, ['encrypt']), bin = Buffer.from(await S.encrypt({ name: 'AES-GCM', iv }, key, zlib.gzipSync(Buffer.from(h), { level: 9 })));
  fs.writeFileSync(path.join(T, 'gioco.bin'), bin); fs.writeFileSync(path.join(T, 'gioco.json'), JSON.stringify({ ver, commit: g.c, h: sum, iv: b64(iv), k: b64(await S.encrypt({ name: 'RSA-OAEP' }, pub, raw)) }) + '\n');
  console.log('test/ = gioco completo', ver, 'dal commit', g.c.slice(0, 8), '·', Math.round(bin.length / 1024), 'KB (cifrato)');
}

async function chiave() {
  const A = 'abcdefghjkmnpqrstuvwxyz23456789', pw = [0, 1, 2].map(() => { let s = ''; while (s.length < 4) { const x = rnd(1)[0]; if (x < A.length * 8) s += A[x % A.length]; } return s; }).join('-');
  const kp = await S.generateKey({ name: 'RSA-OAEP', modulusLength: 3072, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt']), salt = rnd(16), iv = rnd(12);
  const base = await S.importKey('raw', new TextEncoder().encode(pw.replace(/-/g, '')), 'PBKDF2', false, ['deriveKey']), wrap = await S.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITER }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  fs.writeFileSync(path.join(T, 'chiave.json'), JSON.stringify({ iter: ITER, salt: b64(salt), iv: b64(iv), priv: b64(await S.encrypt({ name: 'AES-GCM', iv }, wrap, await S.exportKey('pkcs8', kp.privateKey))), pub: b64(await S.exportKey('spki', kp.publicKey)) }) + '\n');
  console.log('password nuova (dirla SOLO all\'utente):', pw);
}
// seconda serratura: la stessa chiave privata chiusa anche con la CHIAVE della tabella, che la dà solo a chi ha una password personale buona
async function beta() {
  const f = path.join(T, 'chiave.json'), K = JSON.parse(fs.readFileSync(f, 'utf8')), B = Buffer.from(process.env.BETA || '', 'base64'), pw = (process.env.PW || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (B.length !== 32 || !pw) throw new Error('servono PW= e BETA= (32 byte in base64)');
  const base = await S.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']), un = await S.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: Buffer.from(K.salt, 'base64'), iterations: K.iter }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const p8 = await S.decrypt({ name: 'AES-GCM', iv: Buffer.from(K.iv, 'base64') }, un, Buffer.from(K.priv, 'base64')).catch(() => { throw new Error('password sbagliata'); }), iv = rnd(12);
  K.beta = { iv: b64(iv), priv: b64(await S.encrypt({ name: 'AES-GCM', iv }, await S.importKey('raw', B, 'AES-GCM', false, ['encrypt']), p8)) };
  fs.writeFileSync(f, JSON.stringify(K) + '\n'); console.log('chiave.json: ora aprono anche le password personali');
}
module.exports = { pagina };
if (require.main === module) (async () => { const c = process.argv[2]; if (c === 'demo') demo(); else if (c === 'test') await test(); else if (c === 'chiave') { await chiave(); await test(true); console.log('ATTENZIONE: le password dei beta tester non aprono più finché non si rifà `beta`'); } else if (c === 'beta') await beta(); else { console.log('uso: node tools/gioco.js demo | test | chiave | beta'); process.exit(1); } })().catch(e => { console.error('ERRORE:', e.message); process.exit(1); });
