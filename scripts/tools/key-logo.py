import sys, numpy as np
from PIL import Image
from scipy import ndimage
src, dst = sys.argv[1], sys.argv[2]
a = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
minc = a.min(axis=2)
maxc = a.max(axis=2)
near_white = (minc >= 140) & ((maxc - minc) <= 34)
lab, _ = ndimage.label(near_white)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(border))
# Bande de transition : 4 px autour du fond → alpha progressif (dé-mélange du blanc).
dist = ndimage.distance_transform_edt(~bg)
band = (dist > 0) & (dist <= 5)
alpha = np.ones_like(minc)
alpha[bg] = 0
soft = np.clip((200 - minc) / 110.0, 0, 1)
alpha[band] = np.maximum(soft[band], np.clip((dist[band] - 1) / 4.0, 0, 1))
rgb = a.copy()
m = band & (alpha > 0.02)
for c in range(3):
    ch = rgb[..., c]
    ch[m] = np.clip((a[..., c][m] - (1 - alpha[m]) * 255) / alpha[m], 0, 255)
out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
Image.fromarray(out, 'RGBA').save(dst, 'WEBP', quality=92, alpha_quality=100, method=6)
ys, xs = np.where(alpha > 0.05)
print('bbox', xs.min(), ys.min(), xs.max(), ys.max(), 'bg%', round(bg.mean() * 100, 1))
