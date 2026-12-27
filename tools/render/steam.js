// Immagini di Steam per il sito (copertina, ¿Qué es?, immagine dei link condivisi): usa gli stessi disegni delle copertine
// di Steam del gioco (city-builder/tools/steam: diorama.js, capsules-draw.js, logo-draw.js), ma a strati separati.
//   export NODE_PATH=/opt/npm-tools/node_modules
//   node ../city-builder/tools/steam/diorama.js /tmp/st/dio farmland,coast,plane 6 && node ../city-builder/tools/steam/diorama.js /tmp/st/dio town 12
//   node tools/render/steam.js /tmp/st/dio /tmp/st/web && python3 tools/render/steam_post.py /tmp/st/web
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const SRC = process.argv[2] || '/tmp/st/dio', OUT = process.argv[3] || '/tmp/st/web', G = path.resolve(__dirname, '../../../city-builder/tools/steam');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('about:blank');
  await p.evaluate(fs.readFileSync(path.join(G, 'logo-draw.js'), 'utf8'));
  const src = fs.readFileSync(path.join(G, 'capsules-draw.js'), 'utf8'), mark = '  window.renderFormat = ';
  if (src.split(mark).length !== 2) throw new Error('capsules-draw.js è cambiato');
  await p.evaluate(src.replace(mark, '  window.S = { IMG, sky, cloud, dio, plane, logoW, LO };\n' + mark));
  for (const k of ['town', 'farmland', 'coast', 'plane']) await p.evaluate(([k, u]) => addImage(k, u), [k, 'data:image/png;base64,' + fs.readFileSync(path.join(SRC, k + '.png')).toString('base64')]);
  const out = await p.evaluate(() => {
    const O = {}, mk = (n, w, h, f) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; f(c, w, h); O[n] = cv.toDataURL('image/png'); };
    const { IMG, sky, cloud, dio, plane, logoW, LO } = S;
    // isole con la luce e il contorno delle copertine, sfondo trasparente
    const isle = (n, k, w, e) => { const h = Math.ceil(w * IMG[k].height / IMG[k].width), m = 8; mk(n, w + m * 2, h + m * 2, c => dio(c, k, m + w * 0.5016, m, w, { edge: e })); };
    isle('town', 'town', 5200, 8); isle('farmland', 'farmland', 1200, 2.4); isle('coast', 'coast', 1200, 2.4);
    // cieli con il sole dietro la città (la metà basta: sono sfumature)
    mk('sky', 1600, 1000, (c, W, H) => sky(c, W, H, { sun: [W * 0.7, H * 0.36, W * 0.5] }));
    mk('sky-m', 600, 1300, (c, W, H) => sky(c, W, H, { sun: [W * 0.5, H * 0.56, H * 0.42] }));
    [[13, 3.4], [14, 4.4], [17, 4.4], [9, 2.4]].forEach(([w, h], k) => mk('cloud' + k, w * 16, Math.ceil(h * 16), c => cloud(c, 0, 0, 16, [0, 1, 2, 3][k])));
    mk('plane', 760, 170, c => plane(c, 520, 14, 190));
    const L = { halo: 0.32 }, bx = logoBox(L); mk('logo', 1200, Math.ceil(1200 * bx.h / bx.w), c => logoW(c, 0, 0, 1200, L));
    // immagine dei link condivisi (WhatsApp, X, Discord...): come la copertina principale di Steam, 1200x630
    mk('share', 1200, 630, (c, W, H) => { sky(c, W, H, { sun: [840, 220, 600] }); cloud(c, 40, 440, 12, 2, .95); cloud(c, 450, 30, 9, 1, .9); cloud(c, 40, 36, 8, 0, .85); cloud(c, 1070, 230, 9, 3, .9); plane(c, 1010, 26, 130); dio(c, 'town', 826, 16, 980, { edge: 2 }); cloud(c, -50, 556, 18, 2, 1); logoW(c, 38, 120, 570, LO); });
    return O;
  });
  for (const k in out) fs.writeFileSync(path.join(OUT, k + '.png'), Buffer.from(out[k].split(',')[1], 'base64'));
  await b.close(); console.log(Object.keys(out).join(' '));
})();
