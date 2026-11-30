/**
 * NOUVELLE DIMENSION — bibliothèque géométrique et temporelle.
 * Tout est fonction pure du temps absolu (frame) : aucun état, aucun minuteur → seek(t) exact.
 */
export const W = 1920;
export const H = 1080;
export const FPS = 60;
export const N = 256; // points par forme (morphing point à point)

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const sec = (s: number) => Math.round(s * FPS);

type Ease = (t: number) => number;
export const ease = {
  linear: ((t) => t) as Ease,
  outExpo: ((t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))) as Ease,
  inExpo: ((t) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10))) as Ease,
  inOutExpo: ((t) =>
    t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2) as Ease,
  outCubic: ((t) => 1 - Math.pow(1 - t, 3)) as Ease,
  inCubic: ((t) => t * t * t) as Ease,
  inOutCubic: ((t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)) as Ease,
  inOutSine: ((t) => -(Math.cos(Math.PI * t) - 1) / 2) as Ease,
  outQuint: ((t) => 1 - Math.pow(1 - t, 5)) as Ease,
};

/** Progression 0→1 entre les frames a et b avec courbe. */
export const prog = (f: number, a: number, b: number, e: Ease = ease.inOutCubic) => e(clamp((f - a) / (b - a)));

/** Ressort amorti à dépassement minimal (ζ = 0,72 → ≈ 4 %). */
export const spring = (f: number, start: number, dur: number) => {
  const t = clamp((f - start) / dur);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const w = 9.5, z = 0.72, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
};

/** Interpolation par images clés [frame, valeur] avec courbe par segment — continue par construction. */
export const keys = (f: number, k: Array<[number, number, Ease?]>) => {
  if (f <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (f <= k[i][0]) {
      const [f0, v0] = k[i - 1];
      const [f1, v1, e] = k[i];
      return lerp(v0, v1, (e ?? ease.inOutCubic)(clamp((f - f0) / (f1 - f0))));
    }
  }
  return k[k.length - 1][1];
};

// ---------------------------------------------------------------- formes
export type P = {x: number; y: number; z: number};

/** Ellipse (anneau 3D si tilt > 0 : z > 0 = moitié avant). Départ en haut, sens horaire. */
export const ellipse = (cx: number, cy: number, rx: number, ry: number, rot = 0, tilt = 0, a0 = -Math.PI / 2, n = N): P[] => {
  const c = Math.cos(rot), s = Math.sin(rot);
  return Array.from({length: n}, (_, i) => {
    const t = a0 + (i / n) * Math.PI * 2;
    const x = rx * Math.cos(t), y = ry * Math.sin(t);
    return {x: cx + x * c - y * s, y: cy + x * s + y * c, z: Math.sin(t) * tilt};
  });
};

/** Rectangle arrondi échantillonné à abscisse curviligne constante, départ au milieu du bord haut. */
export const roundRect = (x: number, y: number, w: number, h: number, r: number, n = N): P[] => {
  r = Math.min(r, w / 2, h / 2);
  const segs: Array<(u: number) => [number, number]> = [];
  const lens: number[] = [];
  const line = (x0: number, y0: number, x1: number, y1: number) => {
    segs.push((u) => [lerp(x0, x1, u), lerp(y0, y1, u)]);
    lens.push(Math.hypot(x1 - x0, y1 - y0));
  };
  const arc = (cx: number, cy: number, a0: number) => {
    segs.push((u) => [cx + r * Math.cos(a0 + u * (Math.PI / 2)), cy + r * Math.sin(a0 + u * (Math.PI / 2))]);
    lens.push((Math.PI / 2) * r);
  };
  const mx = x + w / 2;
  line(mx, y, x + w - r, y);
  arc(x + w - r, y + r, -Math.PI / 2);
  line(x + w, y + r, x + w, y + h - r);
  arc(x + w - r, y + h - r, 0);
  line(x + w - r, y + h, x + r, y + h);
  arc(x + r, y + h - r, Math.PI / 2);
  line(x, y + h - r, x, y + r);
  arc(x + r, y + r, Math.PI);
  line(x + r, y, mx, y);
  const total = lens.reduce((a, b) => a + b, 0);
  return Array.from({length: n}, (_, i) => {
    let d = (i / n) * total, k = 0;
    while (k < lens.length - 1 && d > lens[k]) d -= lens[k++];
    const [px, py] = segs[k](lens[k] ? d / lens[k] : 0);
    return {x: px, y: py, z: 0};
  });
};

/** Ré-échantillonne une polyligne ouverte à n points équidistants. */
export const resample = (pts: Array<[number, number]>, n: number): P[] => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = cum[cum.length - 1];
  const out: P[] = [];
  let k = 1;
  for (let i = 0; i < n; i++) {
    const d = (i / (n - 1)) * L;
    while (k < cum.length - 1 && cum[k] < d) k++;
    const u = (d - cum[k - 1]) / Math.max(1e-6, cum[k] - cum[k - 1]);
    out.push({x: lerp(pts[k - 1][0], pts[k][0], u), y: lerp(pts[k - 1][1], pts[k][1], u), z: 0});
  }
  return out;
};

export const lerpPts = (a: P[], b: P[], t: number): P[] =>
  a.map((p, i) => ({x: lerp(p.x, b[i].x, t), y: lerp(p.y, b[i].y, t), z: lerp(p.z, b[i].z, t)}));

export const transformPts = (pts: P[], cx: number, cy: number, s: number, dx = 0, dy = 0): P[] =>
  pts.map((p) => ({x: cx + (p.x - cx) * s + dx, y: cy + (p.y - cy) * s + dy, z: p.z}));

/** Polygone CSS (clip-path) à partir de points. */
export const polygon = (pts: P[]) => `polygon(${pts.map((p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(',')})`;

/** Chemin SVG d'un rectangle arrondi (plusieurs sous-chemins possibles dans un clip-path: path()). */
export const rrPath = (x: number, y: number, w: number, h: number, r: number) => {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  return `M${x + r},${y}H${x + w - r}A${r},${r} 0 0 1 ${x + w},${y + r}V${y + h - r}A${r},${r} 0 0 1 ${x + w - r},${y + h}H${x + r}A${r},${r} 0 0 1 ${x},${y + h - r}V${y + r}A${r},${r} 0 0 1 ${x + r},${y}Z`;
};

/** Point à l'abscisse curviligne u (0..1) — chemin ouvert ou fermé. */
export const pointAt = (pts: P[], u: number, closed: boolean): P => {
  const n = closed ? pts.length : pts.length - 1;
  let x = ((u % 1) + 1) % 1;
  if (!closed) x = clamp(u);
  const fi = x * n;
  const i = Math.min(Math.floor(fi), n - (closed ? 0 : 1));
  const j = closed ? (i + 1) % pts.length : Math.min(i + 1, pts.length - 1);
  const t = fi - i;
  const a = pts[i % pts.length], b = pts[j];
  return {x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t)};
};

/**
 * Portion [from, to] d'une forme (abscisses normalisées, points équidistants),
 * découpée en séquences selon la profondeur (z < 0 : arrière, z ≥ 0 : avant).
 */
export const runs = (pts: P[], from: number, to: number, closed: boolean, side: 'back' | 'front' | 'all') => {
  if (to - from <= 0.0005) return [] as string[];
  const n = closed ? pts.length : pts.length - 1;
  const steps = Math.max(2, Math.ceil((to - from) * n));
  const out: string[] = [];
  let cur: string[] = [];
  for (let k = 0; k <= steps; k++) {
    const p = pointAt(pts, from + ((to - from) * k) / steps, closed);
    const keep = side === 'all' || (side === 'front' ? p.z >= -0.02 : p.z < -0.02);
    if (keep) cur.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
    else if (cur.length) {
      if (cur.length > 1) out.push('M' + cur.join('L'));
      cur = [];
    }
  }
  if (cur.length > 1) out.push('M' + cur.join('L'));
  return out;
};

// ---------------------------------------------------------------- vues d'image (2.5D)
/** Cadrage d'une illustration 16:9 plein cadre : centre (uv), zoom (1 = remplit 1920×1080), parallaxe. */
export type View = {
  cx: number;
  cy: number;
  zoom: number;
  /** Décalage de parallaxe (uv) appliqué aux plans proches. */
  px?: number;
  py?: number;
  /** Travelling avant différentiel (plans proches grossissent plus vite). */
  dolly?: number;
  /** Profondeur du plan de netteté (0 = fond, 1 = premier plan) : ce plan ne bouge pas. */
  focus?: number;
  /** Assombrissement vers le bleu profond (0..1) pour la lisibilité. */
  dim?: number;
};

/** Projection d'un point de l'illustration (uv) vers l'écran, sur le plan de netteté. */
export const toScreen = (v: View, u: number, w: number) => ({
  x: W * (0.5 + (u - v.cx) * v.zoom),
  y: H * (0.5 + (w - v.cy) * v.zoom),
});

export const lerpView = (a: View, b: View, t: number): View => ({
  cx: lerp(a.cx, b.cx, t),
  cy: lerp(a.cy, b.cy, t),
  zoom: lerp(a.zoom, b.zoom, t),
  px: lerp(a.px ?? 0, b.px ?? 0, t),
  py: lerp(a.py ?? 0, b.py ?? 0, t),
  dolly: lerp(a.dolly ?? 0, b.dolly ?? 0, t),
  focus: lerp(a.focus ?? 0.5, b.focus ?? 0.5, t),
  dim: lerp(a.dim ?? 0, b.dim ?? 0, t),
});
