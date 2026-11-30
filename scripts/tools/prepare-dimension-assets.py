#!/usr/bin/env python3
"""Prépare les illustrations fournies pour la composition « NouvelleDimension ».

Usage : python3 scripts/tools/prepare-dimension-assets.py <dossier_images_fournies> <depth_anything_v2_small.onnx>
Pour chaque illustration :
  · texture 2560×1440 (Lanczos + accentuation légère)   → public/assets/dimension/img/<slug>.jpg
  · carte de profondeur (Depth Anything V2 small, ONNX) → public/assets/dimension/depth/<slug>.png
    (disparité normalisée : blanc = proche ; lissée en préservant les contours → parallaxe 2.5D sans déchirure)
Le dessin des illustrations n'est jamais modifié (hors plaque propre de la scène 06, voir clean_plate).
Logo : fond blanc retiré (scripts/tools/key-logo.py), dessin intact → public/assets/dimension/logo-official.webp
"""
import os, sys, subprocess, unicodedata
import numpy as np, cv2, onnxruntime as ort

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC, MODEL = sys.argv[1], sys.argv[2]
OUT = os.path.join(ROOT, 'public/assets/dimension')
for d in ('img', 'depth', 'source'): os.makedirs(f'{OUT}/{d}', exist_ok=True)

SLUGS = {
    'Atelier stratégique marketing holographique': 'strategie',
    'Création de contenu multimédia néon': 'contenus',
    'Donnez une nouvelle dimension à votre communication': 'cta-stage',
    'Espace tech avec interfaces web immersives': 'web-devices',
    'Interface futuriste d’aventure désertique': 'landing',
    'Studio créatif futuriste aux campagnes colorées': 'campagnes',
    'Studio créatif futuriste aux écrans lumineux': 'studio-montage',
    'Studio de marque aux accents néon': 'identite',
    'Studio vidéo futuriste aux écrans cinématographiques': 'studio-video',
    'Transformation de marque vers l’harmonie': 'transformation',
    'Écosystème créatif en studio futuriste': 'ecosysteme',
}
norm = lambda s: unicodedata.normalize('NFC', s)
SLUGS = {norm(k): v for k, v in SLUGS.items()}
sess = ort.InferenceSession(MODEL, providers=['CPUExecutionProvider'])
inp = sess.get_inputs()[0].name

def depth(img_bgr):
    W, H = 518, 294  # multiples de 14, ratio 16:9
    x = cv2.resize(cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB), (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    d = sess.run(None, {inp: x.transpose(2, 0, 1)[None].astype(np.float32)})[0].squeeze()
    lo, hi = np.percentile(d, 1), np.percentile(d, 99.5)
    d = np.clip((d - lo) / (hi - lo), 0, 1).astype(np.float32)
    d = cv2.resize(d, (960, 540), interpolation=cv2.INTER_CUBIC)
    guide = cv2.resize(img_bgr, (960, 540), interpolation=cv2.INTER_AREA)
    d = cv2.ximgproc.guidedFilter(guide, d, 8, 1e-3) if hasattr(cv2, 'ximgproc') else cv2.bilateralFilter(d, 9, 0.1, 6)
    d = cv2.GaussianBlur(d, (0, 0), 3)  # adoucit les discontinuités (pas de déchirure en parallaxe)
    return (np.clip(d, 0, 1) * 255).astype(np.uint8)

for f in sorted(os.listdir(SRC)):
    name, ext = os.path.splitext(norm(f))
    if ext.lower() != '.png' or name == 'Logo': continue
    slug = SLUGS[name]
    img = cv2.imread(os.path.join(SRC, f), cv2.IMREAD_COLOR)
    big = cv2.resize(img, (2560, 1440), interpolation=cv2.INTER_LANCZOS4)
    blur = cv2.GaussianBlur(big, (0, 0), 1.2)
    big = cv2.addWeighted(big, 1.35, blur, -0.35, 0)  # accentuation douce (unsharp mask)
    cv2.imwrite(f'{OUT}/img/{slug}.jpg', big, [cv2.IMWRITE_JPEG_QUALITY, 92])
    cv2.imwrite(f'{OUT}/depth/{slug}.png', depth(img))
    cv2.imwrite(f'{OUT}/source/{slug}.png', img, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    print('✓', slug)

# Plaque propre de la scène 06 : le bandeau CTA intégré à l'illustration « Donnez une nouvelle dimension… »
# est remplacé par un bandeau vectoriel animé (texte net, révélation cinétique). On retouche la zone du bandeau
# (inpainting) pour qu'aucun texte figé ne double le texte animé ; le reste de l'illustration est intact.
BANNER = np.array([[255, 680], [1478, 680], [1452, 900], [160, 900]], np.int32)  # px source 1672×941
src = cv2.imread(f'{OUT}/source/cta-stage.png')
mask = np.zeros(src.shape[:2], np.uint8); cv2.fillPoly(mask, [BANNER], 255)
mask = cv2.dilate(mask, np.ones((9, 9), np.uint8))
small = cv2.resize(src, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
fill = cv2.inpaint(small, cv2.resize(mask, None, fx=0.25, fy=0.25), 9, cv2.INPAINT_TELEA)
fill = cv2.GaussianBlur(cv2.resize(fill, (src.shape[1], src.shape[0]), interpolation=cv2.INTER_CUBIC), (0, 0), 6)
soft = cv2.GaussianBlur(mask, (0, 0), 6).astype(np.float32)[..., None] / 255
clean = (src * (1 - soft) + fill * soft).astype(np.uint8)
big = cv2.resize(clean, (2560, 1440), interpolation=cv2.INTER_LANCZOS4)
big = cv2.addWeighted(big, 1.35, cv2.GaussianBlur(big, (0, 0), 1.2), -0.35, 0)
cv2.imwrite(f'{OUT}/img/cta-stage-clean.jpg', big, [cv2.IMWRITE_JPEG_QUALITY, 92])
d = cv2.imread(f'{OUT}/depth/cta-stage.png', cv2.IMREAD_GRAYSCALE)
dm = cv2.resize(mask, (d.shape[1], d.shape[0]))
cv2.imwrite(f'{OUT}/depth/cta-stage-clean.png', cv2.GaussianBlur(cv2.inpaint(d, dm, 15, cv2.INPAINT_TELEA), (0, 0), 3))
print('✓ cta-stage-clean (plaque propre)')

subprocess.run([sys.executable, os.path.join(ROOT, 'scripts/tools/key-logo.py'), os.path.join(SRC, 'Logo.png'), f'{OUT}/logo-official.webp'], check=True)
print('✓ logo')
