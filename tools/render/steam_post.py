# Dalle PNG di steam.js alle immagini del sito: img/v6/*.webp e img/share-2.jpg
import sys, pathlib
from PIL import Image
S = pathlib.Path(sys.argv[1]); R = pathlib.Path(__file__).resolve().parents[2]; O = R / 'img/v6'; O.mkdir(exist_ok=True)
def save(src, name, w=None, q=86, **k):
    i = Image.open(S / (src + '.png')); i = i.convert('RGB' if i.mode == 'RGB' or i.getextrema()[-1][0] == 255 else 'RGBA')
    if w and w < i.width: i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS)
    f = O / (name + '.webp'); i.save(f, 'WEBP', quality=q, method=6, **k); print(name, i.size, f.stat().st_size // 1024, 'KB')
save('town', 'town', 2200, 84); save('town', 'town-m', 1500, 82)
save('farmland', 'farmland', 1000, 86); save('coast', 'coast', 1000, 86)
save('sky', 'sky', None, 92); save('sky-m', 'sky-m', None, 92)
for k in range(4): save(f'cloud{k}', f'cloud{k}', None, 100, lossless=True)
save('plane', 'plane', 570, 90); save('logo', 'logo', 1200, 100, lossless=True)
Image.open(S / 'share.png').convert('RGB').save(R / 'img/share-2.jpg', quality=90, optimize=True, progressive=True); print('share', (R / 'img/share-2.jpg').stat().st_size // 1024, 'KB')
