# Dalle PNG di steam.js alle immagini del sito: img/v6/*.webp e img/share-3.jpg
import sys, pathlib
from PIL import Image, ImageChops, ImageFilter
S = pathlib.Path(sys.argv[1]); R = pathlib.Path(__file__).resolve().parents[2]; O = R / 'img/v6'; O.mkdir(exist_ok=True)
def save(src, name, w=None, q=86, **k):
    i = Image.open(S / (src + '.png')); i = i.convert('RGB' if i.mode == 'RGB' or i.getextrema()[-1][0] == 255 else 'RGBA')
    if w and w < i.width: i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS)
    f = O / (name + '.webp'); i.save(f, 'WEBP', quality=q, method=6, **k); print(name, i.size, f.stat().st_size // 1024, 'KB')
# la città in tre grandezze (il browser prende quella giusta: srcset) e il pezzo di mezzo molto più definito, che entra
# quando ci si avvicina (NEAR = quale pezzo: uguale in look.css .t-near); bordi sfumati, così non si vede dove finisce
NEAR = (.20, .10, .82, .84)
t = Image.open(S / 'town.png').convert('RGBA'); W, H = t.size
def out(i, name, w, q):
    i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS); i = Image.merge('RGBA', (*i.convert('RGB').filter(ImageFilter.UnsharpMask(.7, 45, 1)).split(), i.getchannel('A')))
    f = O / (name + '.webp'); i.save(f, 'WEBP', quality=q, method=6, use_sharp_yuv=True); g = O / (name + '.avif')
    i.save(g, 'AVIF', quality=62 if name[0] == 't' else 52, subsampling='4:4:4', speed=3)   # metà peso e più fedele del webp (che resta per i telefoni vecchi)
    print(name, i.size, f.stat().st_size // 1024, 'KB webp', g.stat().st_size // 1024, 'KB avif')
for w, q in ((1300, 88), (1900, 86), (2600, 84)): out(t, f'town-{w}', w, q)
n = t.crop((round(W * NEAR[0]), round(H * NEAR[1]), round(W * NEAR[2]), round(H * NEAR[3]))); m = Image.new('L', n.size, 0); e = round(n.width * .035)
m.paste(255, (e, e, n.width - e, n.height - e)); m = m.resize((n.width // 8, n.height // 8)).filter(ImageFilter.GaussianBlur(e / 24)).resize(n.size)
n.putalpha(ImageChops.multiply(n.getchannel('A'), m))
for w, q in ((2000, 80), (2900, 78)): out(n, f'near-{w}', w, q)
save('farmland', 'farmland', 1000, 86); save('coast', 'coast', 1000, 86)
save('sky', 'sky', None, 92); save('sky-m', 'sky-m', None, 92)
for k in range(4): save(f'cloud{k}', f'cloud{k}', None, 100, lossless=True)
save('plane', 'plane', 570, 90); save('logo', 'logo', 1200, 100, lossless=True)
Image.open(S / 'share.png').convert('RGB').save(R / 'img/share-3.jpg', quality=90, optimize=True, progressive=True); print('share', (R / 'img/share-3.jpg').stat().st_size // 1024, 'KB')
