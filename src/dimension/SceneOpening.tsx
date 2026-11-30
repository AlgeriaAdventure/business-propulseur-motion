import React from 'react';
import {VelocityBlur} from '../components/MotionBlur';
import {DepthImage} from './DepthImage';
import {C, SignalSpec} from './Signal';
import {DISPLAY, MaskRise, gradientText, useTextWidths} from './Typo';
import {CARD, T} from './timeline';
import {P, View, clamp, ease, ellipse, lerp, lerpPts, pointAt, polygon, prog, resample, roundRect, spring} from './lib';

/* =====================================================================================
   SCÈNE 01 — L'ACCROCHE (0–240) · SCÈNE 02 — LA PROMESSE (240–480)
   Le Signal entre en trombe, traverse la composition typographique et l'« écrit »,
   puis s'enroule autour de « vue. » : la boucle devient un anneau 3D qui ouvre un portail
   sur l'illustration « Transformation de marque vers l'harmonie ».
   ===================================================================================== */

const X0 = 330;
const L1 = {text: 'Votre entreprise', size: 166, top: 128};
const L2 = {text: "mérite d'être", size: 166, top: 304};
const L3 = {text: 'vue.', size: 350, top: 452};
const MID = (l: {size: number; top: number}) => l.top + 0.59 * l.size; // milieu de la hauteur d'x (Inter Display)

export type OpeningGeo = ReturnType<typeof buildGeo>;

const cubic = (a: number[], b: number[], c: number[], d: number[], n = 60) =>
  Array.from({length: n + 1}, (_, i) => {
    const t = i / n, u = 1 - t;
    return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]] as [number, number];
  });

/** Tracé d'écriture du Signal, construit sur les largeurs RÉELLES des lignes de texte. */
const buildGeo = (w1: number, w2: number, w3: number) => {
  const yA = MID(L1), yC = MID(L2);
  const xr = X0 + Math.max(w1, w2) + 70;
  const ring = {cx: X0 + w3 / 2 + 6, cy: L3.top + 0.863 * L3.size - 0.272 * L3.size, rx: w3 / 2 + 130, ry: 165, rot: -0.05};
  const segA: Array<[number, number]> = [[-320, yA + 10], [xr, yA - 4]];
  const segB: Array<[number, number]> = Array.from({length: 41}, (_, i) => {
    const a = -Math.PI / 2 + (i / 40) * Math.PI, r = (yC - yA + 4) / 2;
    return [xr + r * Math.cos(a), (yA - 4 + yC) / 2 + r * Math.sin(a)];
  });
  const segC: Array<[number, number]> = [[xr, yC], [X0 - 30, yC + 6]];
  const left = [ring.cx - ring.rx * Math.cos(ring.rot), ring.cy - ring.rx * Math.sin(ring.rot)];
  const segD = cubic([X0 - 30, yC + 6], [X0 - 170, yC + 14], [left[0] - 10, ring.cy - 150], left);
  const loop = ellipse(ring.cx, ring.cy, ring.rx, ring.ry, ring.rot, 0, Math.PI, 300).map((p) => [p.x, p.y] as [number, number]);
  const segE = [...loop.reverse(), loop[0]]; // sens descendant, une boucle complète
  const all = [...segA, ...segB.slice(1), ...segC.slice(1), ...segD.slice(1), ...segE.slice(1)];
  const pts = resample(all, 900);
  // abscisses curvilignes des jonctions
  const len = (s: Array<[number, number]>) => s.reduce((acc, p, i) => (i ? acc + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0);
  const la = len(segA), lb = len(segB), lc = len(segC), ld = len(segD), le = len(segE);
  const L = la + lb + lc + ld + le;
  return {pts, ring, fA: la / L, fB: (la + lb) / L, fC: (la + lb + lc) / L, fE: (la + lb + lc + ld) / L, xr};
};

const headCurve = (f: number) => {
  const t = clamp(f / T.s1Head);
  return 0.14 + 0.86 * (0.3 * t + 0.7 * ease.outCubic(t));
};

const R2 = {cx: 1400, cy: 562, rx: 600, ry: 150, rot: -0.15};
const WIN2 = {cx: 1400, cy: 540, rx: 440, ry: 410};

const ringParams = (g: OpeningGeo, f: number) => {
  const t = prog(f, T.s1Ring[0], T.s1Ring[1], ease.inOutExpo);
  const breathe = Math.sin((f - 262) / 70) * 0.025 * prog(f, 262, 300);
  return {
    cx: lerp(g.ring.cx, R2.cx, t),
    cy: lerp(g.ring.cy, R2.cy, t),
    rx: lerp(g.ring.rx, R2.rx, t),
    ry: lerp(g.ring.ry, R2.ry, t),
    rot: lerp(g.ring.rot, R2.rot + breathe, t),
    tilt: t,
  };
};

const cardPts = () => roundRect(CARD.x, CARD.y, CARD.w, CARD.h, CARD.r);

/** Fenêtre de la scène 02 (ellipse) → cadre 16:9 de la scène 03. */
export const window2 = (g: OpeningGeo, f: number): P[] | null => {
  const t = prog(f, 252, 300, ease.inOutExpo);
  if (t <= 0) return null;
  const tr = prog(f, T.s1Ring[0], T.s1Ring[1], ease.inOutExpo);
  const cx = lerp(g.ring.cx, WIN2.cx, tr), cy = lerp(g.ring.cy, WIN2.cy, tr);
  const el = ellipse(cx, cy, WIN2.rx * t, WIN2.ry * t, 0, 0, -Math.PI / 2);
  const m = prog(f, T.s2Morph[0], T.s2Morph[1], ease.inOutExpo);
  return m > 0 ? lerpPts(el, cardPts(), m) : el;
};

/** Signal créatif, scènes 01-02. */
export const signalOpening = (g: OpeningGeo, f: number): SignalSpec | null => {
  const h = headCurve(f);
  const tail = f < 22 ? 0 : Math.min(g.fE, headCurve(f - 22));
  if (f < T.s1Head + 30 && tail < g.fE - 1e-4) return {pts: g.pts, closed: false, from: tail, to: h, width: 22};
  const r = ringParams(g, f);
  let pts = ellipse(r.cx, r.cy, r.rx, r.ry, r.rot, r.tilt, -Math.PI / 2);
  const m = prog(f, T.s2Morph[0], T.s2Morph[1], ease.inOutExpo);
  if (m > 0) pts = lerpPts(pts, cardPts(), m);
  const width = lerp(22, 14, prog(f, 200, 262)) * (1 - 0.35 * m);
  return {pts, closed: true, from: 0, to: 1, width, spark: (f - 170) * 0.0045, sparkLen: 0.07 * (1 - m)};
};

// ---------------------------------------------------------------- vues des illustrations
const centerAt = (u: number, v: number, sx: number, sy: number, zoom: number) => ({cx: u - (sx - 960) / (1920 * zoom), cy: v - (sy - 540) / (1080 * zoom)});

export const viewTransformation = (f: number): View => {
  const z = lerp(1.08, 1.26, prog(f, 212, 470, ease.inOutSine));
  return {...centerAt(0.6, 0.47, WIN2.cx, WIN2.cy, z), zoom: z, px: lerp(0.004, -0.024, prog(f, 212, 480, ease.inOutSine)), py: 0, dolly: lerp(0.04, 0.14, prog(f, 212, 480)), focus: 0.15};
};

/** Vue d'arrivée de l'illustration « stratégie » (cible au centre du cadre) — partagée avec la scène 03. */
export const BULLSEYE = {u: 0.531, v: 0.404};
export const viewStrategie = (f: number): View => {
  const zIris = prog(f, T.iris[0], T.iris[1], ease.inExpo);
  const z = lerp(1.1, 1.2, prog(f, 470, 574, ease.inOutSine)) * (1 + 0.9 * zIris);
  const cardMid = CARD.y + CARD.h / 2;
  return {...centerAt(BULLSEYE.u, BULLSEYE.v, 960, cardMid, z), zoom: z, px: lerp(0.012, -0.01, prog(f, 470, 604)), dolly: 0.1 + 0.25 * zIris, focus: 0.21};
};

// ---------------------------------------------------------------- composants
export const useOpeningGeo = () => {
  const [w1, w2, w3] = useTextWidths([
    [L1.text, L1.size, 800],
    [L2.text, L2.size, 800],
    [L3.text, L3.size, 800],
  ], -0.03);
  return {geo: buildGeo(w1, w2, w3), w: [w1, w2, w3]};
};

const lineStyle = (size: number): React.CSSProperties => ({
  position: 'absolute',
  fontFamily: DISPLAY,
  fontWeight: 800,
  fontSize: size,
  lineHeight: 1,
  letterSpacing: '-0.03em',
  whiteSpace: 'nowrap',
  color: C.offwhite,
});

/** Typographie des scènes 01-02 (calque écran, au-dessus du Signal). */
export const OpeningType: React.FC<{f: number; geo: OpeningGeo; w: number[]}> = ({f, geo, w}) => {
  if (f > T.s2Morph[0]) return null;
  const h = headCurve(f);
  const head = pointAt(geo.pts, h, false);
  // Ligne 1 : révélée dans le sillage du Signal (gauche → droite)
  const r1 = h >= geo.fA ? 1e4 : head.x - X0 + 16;
  // Ligne 2 : révélée de droite à gauche pendant le retour du trait
  const l2 = h < geo.fB ? 1e4 : h >= geo.fC ? -50 : head.x - X0 - 14;
  // « vue. » : monte dans son masque quand le trait entre dans la boucle
  let fE = 0;
  while (fE < 240 && headCurve(fE) < geo.fE + 0.02) fE++;
  const out1 = prog(f, T.s1Out, T.s1Out + 20, ease.inCubic);
  const out2 = prog(f, T.s1Out + 5, T.s1Out + 25, ease.inCubic);
  return (
    <>
      {f < T.s1Out + 26 && (
        <>
          <div style={{...lineStyle(L1.size), left: X0, top: L1.top, overflow: 'hidden', clipPath: `inset(-20px ${Math.max(0, w[0] + 40 - r1).toFixed(1)}px -40px -20px)`}}>
            <div style={{transform: `translateY(${(-out1 * 115).toFixed(2)}%)`}}>{L1.text}</div>
          </div>
          <div style={{...lineStyle(L2.size), left: X0, top: L2.top, overflow: 'hidden', clipPath: `inset(-20px -20px -40px ${clamp(l2, -20, w[1] + 40).toFixed(1)}px)`}}>
            <div style={{transform: `translateY(${(-out2 * 115).toFixed(2)}%)`}}>{L2.text}</div>
          </div>
        </>
      )}
      <div style={{...lineStyle(L3.size), left: X0, top: L3.top}}>
        <MaskRise f={f} inAt={fE} inDur={34} outAt={204} outDur={20} outDir={1}>
          <span style={gradientText}>{L3.text}</span>
        </MaskRise>
      </div>
      {/* Scène 02 — la promesse, calée sur « nouvelle dimension » dans la voix */}
      <div style={{...lineStyle(112), left: 140, top: 372, fontWeight: 700, letterSpacing: '-0.02em'}}>
        <MaskRise f={f} inAt={T.s2Line1} inDur={34} outAt={T.s2Out} outDur={20} outDir={1}>
          Une nouvelle
        </MaskRise>
      </div>
      <div style={{...lineStyle(150), left: 134, top: 490}}>
        <MaskRise f={f} inAt={T.s2Line2} inDur={36} outAt={T.s2Out + 4} outDur={20} outDir={1}>
          <span style={gradientText}>dimension</span>
          <span style={{color: C.coral}}>.</span>
        </MaskRise>
      </div>
    </>
  );
};

/** Portail elliptique de la scène 02 → cadre de la scène 03 (avec filé horizontal vers « stratégie »). */
export const OpeningWindow: React.FC<{f: number; geo: OpeningGeo}> = ({f, geo}) => {
  const win = window2(geo, f);
  if (!win || f >= T.s2Morph[1] + 1) return null;
  const outX = (fr: number) => -1500 * prog(fr, 446, 478, ease.inExpo);
  const inX = (fr: number) => 1500 * (1 - prog(fr, 456, 488, ease.outExpo));
  return (
    <div style={{position: 'absolute', inset: 0, clipPath: polygon(win)}}>
      {f < 478 && (
        <VelocityBlur vx={outX(f) - outX(f - 1)} maxBlur={40} style={{position: 'absolute', inset: 0, transform: `translateX(${outX(f).toFixed(1)}px)`}}>
          <DepthImage slug="transformation" view={viewTransformation(f)} />
        </VelocityBlur>
      )}
      {f >= 456 && (
        <VelocityBlur vx={inX(f) - inX(f - 1)} maxBlur={40} style={{position: 'absolute', inset: 0, transform: `translateX(${inX(f).toFixed(1)}px)`}}>
          <DepthImage slug="strategie" view={viewStrategie(f)} />
        </VelocityBlur>
      )}
    </div>
  );
};

export const s1Spring = spring;
