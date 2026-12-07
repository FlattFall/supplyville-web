# scontorno con due sfondi (magenta e verde): alpha = 1 - differenza / differenza delle chiavi; poi taglio al contenuto
import sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
b = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float)
k1 = np.array([255, 0, 255.]); k2 = np.array([0, 255, 0.])
kd = k1 - k2
alpha = 1 - ((a - b) @ kd) / (kd @ kd)
alpha = np.clip(alpha, 0, 1)
alpha[alpha < 0.06] = 0
alpha[alpha > 0.94] = 1
col = np.where(alpha[..., None] > 0, (a - (1 - alpha[..., None]) * k1) / np.maximum(alpha[..., None], 1e-3), 0)
col = np.clip(col, 0, 255)
out = np.dstack([col, alpha * 255]).astype(np.uint8)
im = Image.fromarray(out, 'RGBA')
bb = im.getbbox()
if bb: im = im.crop((max(0, bb[0] - 4), max(0, bb[1] - 4), min(im.width, bb[2] + 4), min(im.height, bb[3] + 4)))
im.save(sys.argv[3], optimize=True)
