# Dà volume alle icone piatte delle merci: ogni pezzo di colore ha il bordo in luce in alto a sinistra e in ombra in basso a
# destra, una sfumatura generale e il contorno scuro dello stile del sito → img/v5/g/<merce>.webp (240) e img/v5/g/s/ (84)
import glob, os
import cv2, numpy as np
OUT = os.path.dirname(os.path.abspath(__file__)) + '/../../img/v5/g/'
os.makedirs(OUT + 's', exist_ok=True)
def shift(m, d): return cv2.warpAffine(m, np.float32([[1, 0, d], [0, 1, d]]), (m.shape[1], m.shape[0]))
def one(f):
    k = os.path.basename(f)[:-4]; im = cv2.imread(f, cv2.IMREAD_UNCHANGED); H, W = im.shape[:2]
    a = im[..., 3]; rgb = im[..., :3].astype(np.float32); solid = (a > 200).astype(np.uint8) * 255
    q = (im[..., 0].astype(np.int32) << 16) | (im[..., 1].astype(np.int32) << 8) | im[..., 2]; q[a < 250] = -1
    cols, n = np.unique(q, return_counts=True)
    hl = np.zeros((H, W), np.float32); sh = np.zeros((H, W), np.float32)
    for c, cnt in zip(cols, n):
        if c < 0 or cnt < W * H * 0.0012: continue   # (i colori dei bordi sfumati non contano)
        m = cv2.morphologyEx((q == c).astype(np.uint8) * 255, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
        d = 26 if cnt > W * H * 0.03 else 13
        hl = np.maximum(hl, cv2.subtract(m, shift(m, d)).astype(np.float32)); sh = np.maximum(sh, cv2.subtract(m, shift(m, -d)).astype(np.float32))
    hl = cv2.GaussianBlur(hl, (0, 0), 3) / 255 * (solid / 255); sh = cv2.GaussianBlur(sh, (0, 0), 3) / 255 * (solid / 255)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); g = (xx + yy * 1.5) / (W + H * 1.5)      # luce generale dall'alto a sinistra
    L = 1.09 - 0.24 * g; rgb = rgb * L[..., None]
    rgb = rgb + (255 - rgb) * (hl * 0.42)[..., None]; rgb = rgb * (1 - (sh * 0.24)[..., None])
    # contorno scuro tondo tutto intorno
    r = 34; ker = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r * 2 + 1, r * 2 + 1)); big = cv2.GaussianBlur(cv2.dilate(solid, ker), (0, 0), 2).astype(np.float32) / 255
    al = a.astype(np.float32) / 255; ink = np.array([28, 20, 20], np.float32)
    out = np.dstack([np.clip(rgb * al[..., None] + ink * (1 - al[..., None]), 0, 255), big * 255]).astype(np.uint8)
    ys, xs = np.where(out[..., 3] > 8); out = out[max(0, ys.min() - 2):ys.max() + 3, max(0, xs.min() - 2):xs.max() + 3]
    # quadrato: appoggiato in basso (sta sullo scaffale), centrato di lato
    h, w = out.shape[:2]; S = max(h, w); sq = np.zeros((S, S, 4), np.uint8); sq[S - h:, (S - w) // 2:(S - w) // 2 + w] = out
    pm = sq.astype(np.float32); pm[..., :3] *= pm[..., 3:] / 255
    for size, d, qv in ((240, '', 84), (84, 's/', 86)):
        t = cv2.resize(pm, (size, size), interpolation=cv2.INTER_AREA); al2 = np.maximum(t[..., 3:], 1e-3) / 255; t[..., :3] = np.clip(t[..., :3] / al2, 0, 255)
        cv2.imwrite(OUT + d + k + '.webp', t.round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, qv])
fs = sorted(glob.glob('/tmp/goods/*.png'))
for f in fs: one(f)
print(len(fs), sum(os.path.getsize(f) for f in glob.glob(OUT + '*.webp')) // 1024, 'KB', sum(os.path.getsize(f) for f in glob.glob(OUT + 's/*.webp')) // 1024, 'KB')
