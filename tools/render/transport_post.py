# Dopo transport.js: schiarisce scena e veicoli come le altre immagini del sito e ricava i due strati dei fili
# (tram e ferrovia elettrificata) dalla differenza con la scena senza fili. Uscita in img/v3/.
import glob, os
import numpy as np
from PIL import Image, ImageEnhance
TMP = '/tmp/tr/'; OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'img', 'v3') + '/'

def bright(im):
    a = im.getchannel('A') if im.mode == 'RGBA' else None
    rgb = im.convert('RGB')
    rgb = ImageEnhance.Brightness(rgb).enhance(1.07); rgb = ImageEnhance.Contrast(rgb).enhance(1.04); rgb = ImageEnhance.Color(rgb).enhance(1.05)
    if a: rgb.putalpha(a)
    return rgb

for f in glob.glob(OUT + 'tr-*'): os.remove(f)
bright(Image.open(TMP + 'scene.png').convert('RGB')).save(OUT + 'tr-scene.jpg', quality=84, progressive=True)
base = np.asarray(Image.open(TMP + 'nowire.png').convert('RGB')).astype(int)
ims = {n: Image.open(TMP + n + '.png').convert('RGB') for n in ['tramwire', 'railwire']}
masks = {n: np.abs(np.asarray(im).astype(int) - base).sum(axis=2) > 10 for n, im in ims.items()}
# i fili stanno tutti davanti alla strada: quello che cambia più su (un dettaglio animato di una casa) non c'entra
import json
L = json.load(open(os.path.join(os.path.dirname(__file__), '..', '..', 'prueba', 'transport.json')))['lanes']['road']
Y, X = np.mgrid[0:base.shape[0], 0:base.shape[1]]
front = Y > L['a'][1] + (X - L['a'][0]) * L['d'][1] / L['d'][0] - 110
for name, im in ims.items():
    mask = masks[name] & front
    rgb = np.asarray(bright(im)).copy(); rgb[~mask] = 0
    Image.fromarray(np.dstack([rgb, (mask * 255).astype(np.uint8)]), 'RGBA').save(OUT + 'tr-' + name + '.webp', lossless=True, method=6)
    print(name, int(mask.sum()), 'pixel,', int((masks[name] & ~front).sum()), 'scartati')
for f in sorted(glob.glob(TMP + 'tr-*.png')):
    bright(Image.open(f).convert('RGBA')).save(OUT + os.path.basename(f)[:-4] + '.webp', quality=92, method=6)
print(sum(os.path.getsize(f) for f in glob.glob(OUT + 'tr-*')) // 1024, 'KB in tutto')
