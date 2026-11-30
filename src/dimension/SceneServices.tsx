import React from 'react';
import {VelocityBlur} from '../components/MotionBlur';
import {DepthImage} from './DepthImage';
import {viewStrategie, BULLSEYE} from './SceneOpening';
import {C, SignalSpec} from './Signal';
import {CARD, PHONE, SIDE_L, SIDE_R, T} from './timeline';
import {View, clamp, ease, lerp, prog, roundRect, rrPath, spring, toScreen} from './lib';

/* =====================================================================================
   SCÈNE 03 — SERVICES CRÉATIFS (480–780) · SCÈNE 04 — COMMUNICATION DIGITALE (780–1140)
   Le Signal est devenu le cadre 16:9. Il porte successivement : la stratégie (cible),
   l'identité visuelle (boîte de sélection + tracés de construction), la création graphique
   (gabarit + traits de coupe), la vidéo (lecture + progression), le format vertical des
   réseaux sociaux, puis la fenêtre de navigateur qui se raccorde au site de l'illustration.
   ===================================================================================== */

const CX = 960;
const CY = CARD.y + CARD.h / 2;
const centerAt = (u: number, v: number, sx: number, sy: number, zoom: number) => ({cx: u - (sx - 960) / (1920 * zoom), cy: v - (sy - 540) / (1080 * zoom)});

// ---------------------------------------------------------------- vues
const viewIdentite = (f: number): View => {
  const z = lerp(1.12, 1.2, prog(f, 574, 690, ease.inOutSine));
  return {...centerAt(0.49, 0.36, CX, CY - 20, z), zoom: z, px: lerp(-0.012, 0.01, prog(f, 574, 690)), dolly: 0.08, focus: 0.17};
};
const viewCampagnes = (f: number): View => {
  const z = lerp(1.1, 1.2, prog(f, 650, 790, ease.inOutSine));
  return {...centerAt(0.508, 0.38, CX, CY, z), zoom: z, px: lerp(0.014, -0.012, prog(f, 650, 790)), dolly: 0.1, focus: 0.42};
};
const viewVideo = (f: number): View => {
  const z = lerp(1.12, 1.28, prog(f, 752, 896, ease.inOutSine));
  return {...centerAt(0.47, 0.44, CX, CY, z), zoom: z, px: lerp(0.03, -0.03, prog(f, 752, 896, ease.inOutSine)), py: 0.004, dolly: 0.16, focus: 0.3};
};
const PHONE_U = {u: 0.481, v: 0.402};
const viewContenus = (f: number): View => {
  const z = lerp(1.5, 1.44, prog(f, 866, 962, ease.inOutSine));
  return {...centerAt(PHONE_U.u, PHONE_U.v, CX, PHONE.y + PHONE.h / 2, z), zoom: z, px: lerp(0.008, -0.008, prog(f, 866, 962)), dolly: 0.06, focus: 0.28};
};
/** Site de l'illustration « Interface futuriste » — la fenêtre vectorielle se raccorde à son navigateur. */
export const viewLanding = (f: number): View => {
  const z = lerp(1.04, 1.13, prog(f, 1000, 1110, ease.inOutSine));
  const t = prog(f, 1000, 1110, ease.inOutSine);
  return {cx: lerp(0.5, 0.47, t), cy: lerp(0.46, 0.45, t), zoom: z, px: lerp(0, 0.022, t), py: lerp(0, -0.006, t), dolly: lerp(0, 0.1, t), focus: 0.6};
};
const BROWSER_UV = {u0: 0.211, v0: 0.02, u1: 0.828, v1: 0.897};
const browserRect = () => {
  const v = viewLanding(962);
  const a = toScreen(v, BROWSER_UV.u0, BROWSER_UV.v0), b = toScreen(v, BROWSER_UV.u1, BROWSER_UV.v1);
  return {x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y, r: 24};
};
const FULL = {x: -90, y: -90, w: 2100, h: 1260, r: 0};

type R = {x: number; y: number; w: number; h: number; r: number};
const lerpR = (a: R, b: R, t: number): R => ({x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t), r: lerp(a.r, b.r, t)});
const rr = (r: R) => roundRect(r.x, r.y, r.w, r.h, r.r);

/** Fenêtre principale (forme du Signal) 488–1100. */
export const mainRect = (f: number): R => {
  if (f < T.toPhone[0]) return CARD;
  if (f < T.merge[0]) return lerpR(CARD, PHONE, prog(f, T.toPhone[0], T.toPhone[1], ease.inOutExpo));
  if (f < T.expand[0]) return lerpR(PHONE, browserRect(), prog(f, T.merge[0], T.match[1], ease.inOutExpo));
  return lerpR(browserRect(), FULL, prog(f, T.expand[0], T.expand[1], ease.inOutExpo));
};

/** Cadres latéraux du format vertical (sortent de derrière le cadre central puis y rentrent). */
const sides = (f: number) => {
  const o = spring(f, T.sides[0], 40) * (1 - prog(f, T.merge[0], T.merge[0] + 26, ease.inCubic));
  if (o <= 0.001) return null;
  const from = {...PHONE, x: PHONE.x + 20, y: SIDE_L.y, h: SIDE_L.h, w: SIDE_L.w};
  return [lerpR(from, SIDE_L, o), lerpR({...from, x: PHONE.x + PHONE.w - SIDE_R.w - 20}, SIDE_R, o)];
};

// ---------------------------------------------------------------- bascule 3D (07 → 10)
const FLIP_D = 2200;
const flipAngle = (f: number) => 180 * prog(f, T.flip[0], T.flip[1], ease.inOutCubic);

/** Signal = bordure du cadre (scènes 03-04). */
export const signalServices = (f: number): SignalSpec | null => {
  if (f >= T.expand[1]) return null;
  if (f > T.flip[0] && f < T.flip[1]) return null; // pendant la bascule, la bordure est dessinée dans le volume 3D (FlipBorder)
  const pts = rr(mainRect(f));
  const fade = 1 - prog(f, T.expand[0], T.expand[1], ease.inCubic);
  return {pts, closed: true, from: 0, to: 1, width: 9 + 5 * prog(f, T.expand[0], T.expand[1]), spark: 0.25 + (f - 488) * 0.0042, sparkLen: 0.06, opacity: fade > 0 ? 1 : 0};
};

// ---------------------------------------------------------------- calques vectoriels
const Draw: React.FC<{d: string; len: number; t: number; stroke: string; w?: number; dash?: string}> = ({d, len, t, stroke, w = 2, dash}) =>
  t <= 0 ? null : <path d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ?? `${len} ${len}`} strokeDashoffset={dash ? undefined : len * (1 - t)} />;

const circleD = (x: number, y: number, r: number) => `M${x + r},${y}A${r},${r} 0 1 1 ${x - r},${y}A${r},${r} 0 1 1 ${x + r},${y}`;

/** Stratégie : la cible de l'illustration reçoit ses cercles de visée et son réticule. */
const StrategyOverlay: React.FC<{f: number}> = ({f}) => {
  const v = viewStrategie(f);
  const c = toScreen(v, BULLSEYE.u, BULLSEYE.v);
  const R0 = 0.08 * 1920 * v.zoom;
  const out = prog(f, T.iris[0] - 6, T.iris[0] + 10, ease.inCubic);
  const radii = [1.24, 1.55, 1.95];
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}} opacity={1 - out}>
      {radii.map((k, i) => (
        <Draw key={i} d={circleD(c.x, c.y, R0 * k)} len={2 * Math.PI * R0 * k} t={prog(f, 506 + i * 7, 546 + i * 7, ease.outCubic)} stroke={i === 1 ? C.turquoise : 'rgba(245,247,250,0.75)'} w={i === 1 ? 3 : 1.6} />
      ))}
      {[-1, 1].map((sgn) => (
        <React.Fragment key={sgn}>
          <Draw d={`M${c.x + sgn * R0 * 1.05},${c.y}L${c.x + sgn * 700},${c.y}`} len={700} t={prog(f, 516, 556, ease.outExpo)} stroke="rgba(245,247,250,0.45)" w={1.4} />
          <Draw d={`M${c.x},${c.y + sgn * R0 * 1.05}L${c.x},${c.y + sgn * 420}`} len={420} t={prog(f, 520, 560, ease.outExpo)} stroke="rgba(245,247,250,0.45)" w={1.4} />
        </React.Fragment>
      ))}
      <circle cx={c.x} cy={c.y} r={7 * spring(f, 540, 24)} fill={C.coral} />
    </svg>
  );
};

/** Identité : boîte de sélection du logotype + tracés de construction (cercles au nombre d'or). */
const IdentityOverlay: React.FC<{f: number}> = ({f}) => {
  const v = viewIdentite(f);
  const a = toScreen(v, 0.372, 0.168), b = toScreen(v, 0.606, 0.424);
  const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, h = b.y - a.y, w = b.x - a.x;
  const t = prog(f, 606, 636, ease.outExpo);
  const handles = [[a.x, a.y], [cx, a.y], [b.x, a.y], [b.x, cy], [b.x, b.y], [cx, b.y], [a.x, b.y], [a.x, cy]];
  const per = 2 * (w + h);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <Draw d={circleD(cx, cy, h * 0.5)} len={Math.PI * h} t={prog(f, 612, 652, ease.outCubic)} stroke="rgba(245,247,250,0.55)" w={1.4} />
      <Draw d={circleD(cx, cy, h * 0.5 * 1.618)} len={Math.PI * h * 1.618} t={prog(f, 618, 660, ease.outCubic)} stroke="rgba(245,247,250,0.4)" w={1.2} />
      <Draw d={`M${a.x - 160},${cy}L${b.x + 160},${cy}`} len={w + 320} t={prog(f, 614, 644, ease.outExpo)} stroke="rgba(245,247,250,0.35)" w={1.2} />
      <Draw d={`M${a.x},${a.y}H${b.x}V${b.y}H${a.x}Z`} len={per} t={t} stroke={C.turquoise} w={2.4} />
      {handles.map(([x, y], i) => {
        const s = spring(f, 620 + i * 2, 22) * 14;
        return s > 0.3 ? <rect key={i} x={x - s / 2} y={y - s / 2} width={s} height={s} fill={C.offwhite} stroke={C.electric} strokeWidth={2} /> : null;
      })}
    </svg>
  );
};

/** Création graphique : gabarit de mise en page + traits de coupe sur l'affiche centrale. */
const CreationOverlay: React.FC<{f: number}> = ({f}) => {
  const v = viewCampagnes(f);
  const a = toScreen(v, 0.394, 0.079), b = toScreen(v, 0.622, 0.651);
  const L = 46, g = 14;
  const marks = [
    [a.x, a.y, -1, -1],
    [b.x, a.y, 1, -1],
    [b.x, b.y, 1, 1],
    [a.x, b.y, -1, 1],
  ];
  const cols = 6;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: cols + 1}, (_, i) => {
        const x = CARD.x + 60 + (i * (CARD.w - 120)) / cols;
        return <Draw key={i} d={`M${x},${CARD.y + 40}L${x},${CARD.y + CARD.h - 40}`} len={CARD.h - 80} t={prog(f, 682 + i * 3, 716 + i * 3, ease.outExpo)} stroke="rgba(245,247,250,0.22)" w={1.2} />;
      })}
      {marks.map(([x, y, sx, sy], i) => {
        const t = prog(f, 690 + i * 4, 714 + i * 4, ease.outExpo);
        return (
          <g key={i}>
            <Draw d={`M${x + sx * g},${y}L${x + sx * (g + L)},${y}`} len={L} t={t} stroke={C.coral} w={3} />
            <Draw d={`M${x},${y + sy * g}L${x},${y + sy * (g + L)}`} len={L} t={t} stroke={C.coral} w={3} />
          </g>
        );
      })}
    </svg>
  );
};

/** Vidéo : bouton lecture + barre de progression (signes génériques du format vidéo). */
const VideoOverlay: React.FC<{f: number}> = ({f}) => {
  const s = spring(f, T.play[0], 30) * (1 - prog(f, 836, 852, ease.inCubic));
  const prog01 = prog(f, 800, T.toPhone[0] + 4, ease.linear);
  const barY = CARD.y + CARD.h - 34, x0 = CARD.x + 44, x1 = CARD.x + CARD.w - 44;
  const barO = prog(f, 794, 806) * (1 - prog(f, T.toPhone[0], T.toPhone[0] + 8));
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {s > 0.01 && (
        <g transform={`translate(${CX} ${CY}) scale(${s})`}>
          <circle r={64} fill="rgba(8,20,38,0.72)" stroke="rgba(245,247,250,0.9)" strokeWidth={3} />
          <path d="M-18,-26L28,0L-18,26Z" fill={C.offwhite} />
        </g>
      )}
      {barO > 0 && (
        <g opacity={barO}>
          <line x1={x0} y1={barY} x2={x1} y2={barY} stroke="rgba(245,247,250,0.3)" strokeWidth={5} strokeLinecap="round" />
          <line x1={x0} y1={barY} x2={lerp(x0, x1, prog01)} y2={barY} stroke="url(#vbar)" strokeWidth={5} strokeLinecap="round" />
          <circle cx={lerp(x0, x1, prog01)} cy={barY} r={9} fill={C.coral} />
          <defs>
            <linearGradient id="vbar" gradientUnits="userSpaceOnUse" x1={x0} x2={x1} y1="0" y2="0">
              <stop offset="0" stopColor={C.electric} />
              <stop offset="1" stopColor={C.emerald} />
            </linearGradient>
          </defs>
        </g>
      )}
    </svg>
  );
};

const HEART = 'M0,9 C-14,-2 -22,-8 -22,-17 C-22,-25 -16,-30 -10,-30 C-5,-30 -2,-27 0,-23 C2,-27 5,-30 10,-30 C16,-30 22,-25 22,-17 C22,-8 14,-2 0,9Z';
/** Réseaux sociaux : indicateur de stories + « j'aime ». */
const SocialOverlay: React.FC<{f: number}> = ({f}) => {
  const r = mainRect(f);
  const o = 1 - prog(f, T.merge[0], T.merge[0] + 12, ease.inCubic);
  if (o <= 0 || f < T.toPhone[1] - 6) return null;
  const segW = (r.w - 60 - 16) / 3;
  const fill = prog(f, T.toPhone[1] - 4, T.merge[0] + 6, ease.linear);
  const hs = spring(f, 904, 26) * o;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}} opacity={o}>
      {[0, 1, 2].map((i) => {
        const x = r.x + 30 + i * (segW + 8);
        return (
          <g key={i}>
            <line x1={x} y1={r.y + 26} x2={x + segW} y2={r.y + 26} stroke="rgba(245,247,250,0.4)" strokeWidth={5} strokeLinecap="round" />
            {i === 0 && <line x1={x} y1={r.y + 26} x2={x + segW * fill} y2={r.y + 26} stroke={C.offwhite} strokeWidth={5} strokeLinecap="round" />}
          </g>
        );
      })}
      {hs > 0.01 && (
        <g transform={`translate(${r.x + r.w - 66} ${r.y + r.h - 70}) scale(${hs * 1.5})`}>
          <path d={HEART} fill={C.coral} />
        </g>
      )}
    </svg>
  );
};

/** Web : barre de navigateur pendant la fusion, chargement de page, curseur et clic sur l'appel à l'action. */
const WebOverlay: React.FC<{f: number}> = ({f}) => {
  const r = mainRect(f);
  const chrome = prog(f, T.merge[0] + 4, T.merge[0] + 20, ease.outCubic) * (1 - prog(f, T.match[0] + 4, T.match[1] - 6, ease.inCubic));
  const loadT = prog(f, T.load[0], T.load[1], ease.inOutCubic);
  // curseur → bouton vert « → » de l'illustration (appel à l'action du site)
  const v = viewLanding(f);
  const btn = toScreen(v, 0.352, 0.414);
  const ct = prog(f, T.cursor[0], T.cursor[1], ease.outExpo);
  const cx = lerp(1560, btn.x + 34, ct), cy = lerp(940, btn.y + 10, ct);
  const press = 1 - 0.14 * Math.sin(Math.PI * prog(f, T.click - 4, T.click + 6, ease.linear));
  const ripple = prog(f, T.click, T.click + 32, ease.outCubic);
  const cursorO = prog(f, T.cursor[0], T.cursor[0] + 6) * (1 - prog(f, T.shrink[0], T.shrink[0] + 10));
  const ring = prog(f, T.click + 2, T.click + 24, ease.outExpo) * (1 - prog(f, T.shrink[0], T.shrink[0] + 10));
  const bw = 0.155 * 1920 * v.zoom, bh = 0.07 * 1080 * v.zoom;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {chrome > 0.01 && (
        <g opacity={chrome}>
          <rect x={r.x} y={r.y} width={r.w} height={46} rx={Math.min(r.r, 24)} fill="rgba(8,20,38,0.88)" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={r.x + 30 + i * 22} cy={r.y + 23} r={6} fill={[C.coral, C.turquoise, C.emerald][i]} />
          ))}
          <rect x={r.x + 110} y={r.y + 12} width={Math.max(0, r.w - 150)} height={22} rx={11} fill="rgba(245,247,250,0.16)" />
        </g>
      )}
      {loadT > 0 && loadT < 1 && <rect x={r.x} y={r.y + r.h * loadT - 3} width={r.w} height={6} fill="url(#load)" />}
      <defs>
        <linearGradient id="load" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={C.electric} />
          <stop offset="0.5" stopColor={C.turquoise} />
          <stop offset="1" stopColor={C.emerald} />
        </linearGradient>
      </defs>
      {ring > 0 && (
        <rect x={btn.x - bw / 2 - 10} y={btn.y - bh / 2 - 10} width={bw + 20} height={bh + 20} rx={(bh + 20) / 2} fill="none" stroke={C.coral} strokeWidth={3} strokeDasharray={`${(bw + bh) * 2.4} 9999`} strokeDashoffset={(bw + bh) * 2.4 * (1 - ring)} />
      )}
      {ripple > 0 && ripple < 1 && <circle cx={cx - 4} cy={cy - 6} r={12 + 80 * ripple} fill="none" stroke={C.turquoise} strokeWidth={6 * (1 - ripple)} />}
      {cursorO > 0 && (
        <g transform={`translate(${cx} ${cy}) scale(${1.6 * press})`} opacity={cursorO}>
          <path d="M0,0 L0,26 L7,20 L12,31 L17,29 L12,18 L21,18 Z" fill={C.offwhite} stroke={C.deepest} strokeWidth={2} strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
};

// ---------------------------------------------------------------- composant principal
const Layer: React.FC<{clip?: string; style?: React.CSSProperties; children: React.ReactNode}> = ({clip, style, children}) => (
  <div style={{position: 'absolute', inset: 0, clipPath: clip, ...style}}>{children}</div>
);

export const ServicesScene: React.FC<{f: number}> = ({f}) => {
  if (f < T.s2Morph[1] || f >= T.shrink[0]) return null;
  const r = mainRect(f);
  const sd = sides(f);
  const clip = `path('${rrPath(r.x, r.y, r.w, r.h, r.r)}${sd ? sd.map((s) => rrPath(s.x, s.y, s.w, s.h, s.r)).join('') : ''}')`;
  const cardClip = `path('${rrPath(CARD.x, CARD.y, CARD.w, CARD.h, CARD.r)}')`;
  const bull = toScreen(viewStrategie(f), BULLSEYE.u, BULLSEYE.v);
  const irisR = 60 + 900 * prog(f, T.iris[0], T.iris[1], ease.inExpo);
  // volet diagonal (09 → 07) : demi-plan dont le bord est un ruban du Signal
  const wt = prog(f, T.wipe[0], T.wipe[1], ease.inOutExpo);
  const edge = lerp(CARD.x - 520, CARD.x + CARD.w + 520, wt);
  const slope = 300;
  const wipePoly = `polygon(${edge + slope}px ${CARD.y - 10}px, -100px ${CARD.y - 10}px, -100px ${CARD.y + CARD.h + 10}px, ${edge - slope}px ${CARD.y + CARD.h + 10}px)`;
  const deg = flipAngle(f);
  const flipping = f >= T.flip[0] && f < T.flip[1];
  // défilement vertical du fil (vidéo → contenus)
  const upOut = (fr: number) => -1120 * prog(fr, T.toPhone[0] + 4, T.toPhone[0] + 32, ease.inExpo);
  const upIn = (fr: number) => 1120 * (1 - prog(fr, T.toPhone[0] + 12, T.toPhone[1], ease.outExpo));
  const loadT = prog(f, T.load[0], T.load[1], ease.inOutCubic);

  const imgs: React.ReactNode[] = [];
  // 01 stratégie + 09 identité (iris) + 07 création (volet)
  if (f < T.iris[1]) imgs.push(<Layer key="s"><DepthImage slug="strategie" view={viewStrategie(f)} /><StrategyOverlay f={f} /></Layer>);
  if (f >= T.iris[0] && f < T.wipe[1])
    imgs.push(
      <Layer key="i" clip={f < T.iris[1] ? `circle(${irisR.toFixed(1)}px at ${bull.x.toFixed(1)}px ${bull.y.toFixed(1)}px)` : undefined}>
        <DepthImage slug="identite" view={viewIdentite(f)} />
        <IdentityOverlay f={f} />
      </Layer>,
    );
  if (f >= T.wipe[0] && f < T.flip[1]) {
    const front = (
      <>
        <DepthImage slug="campagnes" view={viewCampagnes(f)} />
        <CreationOverlay f={f} />
      </>
    );
    if (!flipping) imgs.push(<Layer key="c" clip={f < T.wipe[1] ? wipePoly : undefined}>{front}</Layer>);
    else
      imgs.push(
        <div key="flip" style={{position: 'absolute', inset: 0, perspective: FLIP_D, perspectiveOrigin: `${CX}px ${CY}px`}}>
          <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transformOrigin: `${CX}px ${CY}px`, transform: `rotateY(${deg.toFixed(3)}deg)`}}>
            <div style={{position: 'absolute', inset: 0, clipPath: cardClip, backfaceVisibility: 'hidden'}}>{front}</div>
            <div style={{position: 'absolute', inset: 0, clipPath: cardClip, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', transformOrigin: `${CX}px ${CY}px`}}>
              <DepthImage slug="studio-video" view={viewVideo(f)} />
            </div>
            <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
              <defs>
                <linearGradient id="flipg" gradientUnits="userSpaceOnUse" x1="0" y1="200" x2="1920" y2="880">
                  <stop offset="0" stopColor={C.electric} />
                  <stop offset="0.52" stopColor={C.turquoise} />
                  <stop offset="1" stopColor={C.emerald} />
                </linearGradient>
              </defs>
              <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={CARD.r} fill="none" stroke="url(#flipg)" strokeWidth={9} />
              <rect x={CARD.x} y={CARD.y - 2} width={CARD.w} height={CARD.h} rx={CARD.r} fill="none" stroke="rgba(214,255,248,0.7)" strokeWidth={1.5} />
            </svg>
          </div>
        </div>,
      );
  }
  // 10 vidéo → 02 contenus (défilement vertical) → 05 site (chargement)
  if (f >= T.flip[1] && f < T.toPhone[0] + 33)
    imgs.push(
      <Layer key="v" clip={clip}>
        <VelocityBlur vy={upOut(f) - upOut(f - 1)} maxBlur={44} style={{position: 'absolute', inset: 0, transform: `translateY(${upOut(f).toFixed(1)}px)`}}>
          <DepthImage slug="studio-video" view={viewVideo(f)} />
        </VelocityBlur>
        <VideoOverlay f={f} />
      </Layer>,
    );
  if (f >= T.toPhone[0] + 12 && f < T.load[1])
    imgs.push(
      <Layer key="p" clip={clip}>
        <VelocityBlur vy={upIn(f) - upIn(f - 1)} maxBlur={44} style={{position: 'absolute', inset: 0, transform: `translateY(${upIn(f).toFixed(1)}px)`}}>
          <DepthImage slug="contenus" view={viewContenus(f)} />
        </VelocityBlur>
        <SocialOverlay f={f} />
      </Layer>,
    );
  if (f >= T.load[0])
    imgs.push(
      <Layer key="w" clip={f < T.expand[1] ? clip : undefined}>
        <div style={{position: 'absolute', inset: 0, clipPath: loadT < 1 ? `inset(0 0 ${((1 - loadT) * 1080).toFixed(1)}px 0)` : undefined}}>
          <DepthImage slug="landing" view={viewLanding(f)} />
        </div>
      </Layer>,
    );

  return (
    <>
      <Layer clip={f < T.expand[1] ? clip : undefined}>{imgs}</Layer>
      {/* bord d'iris = cercle de la cible qui s'ouvre (raccord) */}
      {f >= T.iris[0] && f < T.iris[1] && (
        <Layer clip={cardClip}>
          <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
            <circle cx={bull.x} cy={bull.y} r={irisR} fill="none" stroke="url(#irisg)" strokeWidth={14} />
            <defs>
              <linearGradient id="irisg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1920" y2="1080">
                <stop offset="0" stopColor={C.electric} />
                <stop offset="0.5" stopColor={C.turquoise} />
                <stop offset="1" stopColor={C.emerald} />
              </linearGradient>
            </defs>
          </svg>
        </Layer>
      )}
      {/* ruban du volet diagonal */}
      {f >= T.wipe[0] && f < T.wipe[1] && (
        <Layer clip={cardClip}>
          <div
            style={{
              position: 'absolute',
              left: edge - 60,
              top: CARD.y - 400,
              width: 120,
              height: CARD.h + 800,
              transform: `skewX(${(-Math.atan2(2 * slope, CARD.h + 20) * 180) / Math.PI}deg)`,
              transformOrigin: `60px ${400 + CARD.h / 2}px`,
              background: `linear-gradient(90deg, ${C.electric}, ${C.turquoise} 55%, ${C.emerald})`,
              boxShadow: 'inset 6px 0 0 rgba(214,255,248,0.65)',
            }}
          />
        </Layer>
      )}
      {f >= T.merge[0] && f < T.shrink[0] && <WebOverlay f={f} />}
    </>
  );
};

export const s34Clamp = clamp;
