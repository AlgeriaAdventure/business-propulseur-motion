import React from 'react';
import {Img, staticFile} from 'remotion';
import {DepthImage} from './DepthImage';
import {viewLanding} from './SceneServices';
import {C, SignalSpec} from './Signal';
import {DISPLAY, MaskRise} from './Typo';
import {T} from './timeline';
import {P, View, clamp, ease, ellipse, lerp, lerpPts, lerpView, prog, roundRect, rrPath, spring, toScreen} from './lib';

/* =====================================================================================
   SCÈNE 05 — L'ÉCOSYSTÈME (1140–1500) · SCÈNE 06 — LOGO + CTA (1500–1800)
   La page web se replie en carte ; toutes les réalisations se déploient sur l'orbite du Signal
   (anneau 3D), convergent, et donnent naissance à l'écosystème complet. Le Signal entoure
   l'hélice centrale, devient l'anneau de la scène finale, puis le cercle doré du logo officiel.
   ===================================================================================== */

type R = {x: number; y: number; w: number; h: number; r: number};
const lerpR = (a: R, b: R, t: number): R => ({x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t), r: lerp(a.r, b.r, t)});
const FULL: R = {x: -90, y: -90, w: 2100, h: 1260, r: 0};
const NEUTRAL: View = {cx: 0.5, cy: 0.5, zoom: 1, px: 0, py: 0, dolly: 0, focus: 0.5, dim: 0};

// ---------------------------------------------------------------- orbite
const ORB = {cx: 960, cy: 560, rx: 790, ry: 282};
const CW = 400, CH = 225;
const SLUGS = ['landing', 'strategie', 'identite', 'campagnes', 'studio-video', 'contenus', 'web-devices', 'studio-montage'];

const orbit = (f: number) => {
  const conv = prog(f, T.converge[0], T.converge[1], ease.inCubic);
  const spread = spring(f, T.orbit[0] + 8, 70);
  const rot = 0.0032 * Math.max(0, f - T.shrink[1]) + 2.4 * conv * conv;
  const k = 1 - conv;
  return {conv, spread, rot, rx: ORB.rx * k, ry: ORB.ry * k};
};

const cardAt = (i: number, f: number) => {
  const o = orbit(f);
  const th = Math.PI / 2 + o.rot + (i * 2 * Math.PI * o.spread) / SLUGS.length;
  const z = Math.sin(th);
  const sc = (0.6 + 0.4 * (z + 1) / 2) * (1 - 0.45 * o.conv);
  return {x: ORB.cx + o.rx * Math.cos(th), y: ORB.cy + o.ry * Math.sin(th), z, sc};
};
const frontRect = (): R => ({x: ORB.cx - CW / 2, y: ORB.cy + ORB.ry - CH / 2, w: CW, h: CH, r: 18});

/** Fenêtre de la page web qui se replie en carte (1100–1150). */
const shrinkRect = (f: number) => lerpR(FULL, frontRect(), prog(f, T.shrink[0], T.shrink[1], ease.inOutExpo));

/** Carte de l'écosystème qui naît du centre et remplit le cadre. */
const growRect = (f: number) => {
  const c = {x: ORB.cx - (CW * 0.55) / 2, y: ORB.cy - (CH * 0.55) / 2, w: CW * 0.55, h: CH * 0.55, r: 14};
  return lerpR(c, FULL, prog(f, T.grow[0], T.grow[1], ease.inOutExpo));
};

const viewEco = (f: number): View => {
  const z = lerp(1.04, 1.16, prog(f, T.grow[1] - 10, T.s6Zoom[0], ease.inOutSine)) * (1 + 0.9 * prog(f, T.s6Zoom[0], T.s6Zoom[1], ease.inExpo));
  const t = prog(f, T.grow[0], T.s6Zoom[1]);
  return {cx: 0.5, cy: lerp(0.5, 0.49, t), zoom: z, px: lerp(-0.012, 0.014, t), py: 0.004, dolly: 0.12 + 0.3 * prog(f, T.s6Zoom[0], T.s6Zoom[1], ease.inExpo), focus: 0.4};
};
const HELIX = {u: 0.5, v: 0.49};

// ---------------------------------------------------------------- scène finale
const OVAL = {cx: 949, cy: 352, rx: 628, ry: 350, rot: -0.03}; // anneau de l'illustration « Donnez une nouvelle dimension »
const LOGO = {size: 600, ringU: 0.5024, ringV: 0.4588, ringR: 0.4175}; // cercle doré mesuré sur le logo officiel
const LOGO_C = {x: 960, y: 372, r: LOGO.ringR * LOGO.size};
const viewStage = (f: number): View => ({...NEUTRAL, zoom: lerp(1.0, 1.035, prog(f, 1500, 1800, ease.outCubic)), cy: 0.5, dolly: 0.05 * prog(f, 1500, 1800), focus: 0.15});

const helixCircle = (f: number) => {
  const v = viewEco(f);
  const c = toScreen(v, HELIX.u, HELIX.v);
  return {cx: c.x, cy: c.y, r: 0.15 * 1920 * v.zoom};
};

/** Anneau commun : hélice → anneau de scène → cercle du logo. */
const finaleRing = (f: number) => {
  const h = helixCircle(Math.min(f, T.s6Zoom[0] + 14));
  const a = prog(f, T.s6Zoom[0] + 8, T.s6Zoom[1], ease.inOutExpo);
  const b = prog(f, T.logoRing[0], T.logoRing[1], ease.inOutExpo);
  const k = {
    cx: lerp(lerp(h.cx, OVAL.cx, a), LOGO_C.x, b),
    cy: lerp(lerp(h.cy, OVAL.cy, a), LOGO_C.y, b),
    rx: lerp(lerp(h.r, OVAL.rx, a), LOGO_C.r, b),
    ry: lerp(lerp(h.r * 0.42, OVAL.ry, a), LOGO_C.r, b),
    rot: lerp(lerp(-0.08, OVAL.rot, a), 0, b),
  };
  return k;
};

/** Signal créatif, scènes 05-06. */
export const signalFinale = (f: number): SignalSpec | null => {
  if (f < T.shrink[0]) return null;
  if (f < T.orbit[1] + 4) {
    const rect = f < T.shrink[1] ? shrinkRect(f) : frontRect();
    const rp = roundRect(rect.x, rect.y, rect.w, rect.h, rect.r);
    const m = prog(f, T.shrink[1] - 6, T.orbit[1], ease.inOutExpo);
    const pts = m > 0 ? lerpPts(rp, ellipse(ORB.cx, ORB.cy, ORB.rx, ORB.ry, 0, 1, -Math.PI / 2), m) : rp;
    return {pts, closed: true, from: 0, to: 1, width: lerp(14, 12, m), spark: 0.1 + f * 0.004, sparkLen: 0.05};
  }
  if (f < T.grow[0] + 2) {
    const o = orbit(f);
    return {pts: ellipse(ORB.cx, ORB.cy, Math.max(o.rx, 120), Math.max(o.ry, 60), 0, 1, -Math.PI / 2 - o.rot), closed: true, from: 0, to: 1, width: 12, spark: f * 0.004, sparkLen: 0.06, opacity: 1 - prog(f, T.converge[1] - 10, T.grow[0], ease.inCubic)};
  }
  if (f < T.helixRing[0]) return null;
  const k = finaleRing(f);
  const pts = ellipse(k.cx, k.cy, k.rx, k.ry, k.rot, f < T.s6Zoom[1] ? 1 - prog(f, T.s6Zoom[0], T.s6Zoom[1]) : 0, -Math.PI / 2);
  const draw = prog(f, T.helixRing[0], T.helixRing[1], ease.inOutCubic);
  const off = prog(f, T.ringOff[0], T.ringOff[1], ease.inOutCubic);
  if (off >= 1) return null;
  return {pts, closed: true, from: off, to: draw, width: lerp(16, 12, prog(f, T.logoRing[0], T.logoRing[1])), spark: draw < 1 ? undefined : 0.75 + (f - T.helixRing[1]) * 0.005, sparkLen: 0.05};
};

// ---------------------------------------------------------------- composants
/** Illustration réduite dans un cadre (échelle réelle, pas de recadrage). */
const ScaledFrame: React.FC<{rect: R; children: React.ReactNode}> = ({rect, children}) => {
  const s = rect.w / 1920;
  const h = 1080 * s;
  const y = rect.y + (rect.h - h) / 2;
  return (
    <div style={{position: 'absolute', left: rect.x, top: y, width: 1920, height: 1080, transformOrigin: '0 0', transform: `scale(${s})`, clipPath: `path('${rrPath(0, (rect.y - y) / s, 1920, rect.h / s, rect.r / s)}')`}}>
      {children}
    </div>
  );
};

const OrbitCards: React.FC<{f: number; side: 'back' | 'front'}> = ({f, side}) => {
  if (f < T.shrink[1] || f >= T.grow[1]) return null;
  const items = SLUGS.map((slug, i) => ({slug, i, ...cardAt(i, f)}))
    .filter((c) => (side === 'back' ? c.z < 0 : c.z >= 0))
    .sort((a, b) => a.z - b.z);
  return (
    <>
      {items.map((c) => {
        if (c.i > 0 && orbit(f).spread < 0.02) return null;
        const w = CW * c.sc, h = CH * c.sc;
        const dim = 0.45 * (1 - (c.z + 1) / 2);
        return (
          <div key={c.slug} style={{position: 'absolute', left: c.x - w / 2, top: c.y - h / 2, width: w, height: h, borderRadius: 18 * c.sc, overflow: 'hidden', boxShadow: '0 18px 40px rgba(3,10,24,0.5)'}}>
            <Img src={staticFile(`assets/dimension/img/${c.slug}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            <div style={{position: 'absolute', inset: 0, background: C.deepest, opacity: dim}} />
            <div style={{position: 'absolute', inset: 0, borderRadius: 18 * c.sc, boxShadow: `inset 0 0 0 ${Math.max(1, 2 * c.sc)}px rgba(24,200,184,0.55)`}} />
          </div>
        );
      })}
    </>
  );
};

export const EcosystemBack: React.FC<{f: number}> = ({f}) => <OrbitCards f={f} side="back" />;

export const EcosystemScene: React.FC<{f: number}> = ({f}) => {
  if (f < T.shrink[0] || f >= T.s6Zoom[1] + 30) return null;
  const nodes: React.ReactNode[] = [];
  if (f < T.shrink[1]) {
    const t = prog(f, T.shrink[0], T.shrink[1], ease.inOutExpo);
    nodes.push(
      <ScaledFrame key="sh" rect={shrinkRect(f)}>
        <DepthImage slug="landing" view={lerpView(viewLanding(T.shrink[0]), NEUTRAL, t)} />
      </ScaledFrame>,
    );
  }
  nodes.push(<OrbitCards key="front" f={f} side="front" />);
  if (f >= T.grow[0]) {
    const r = growRect(f);
    const t = prog(f, T.grow[0], T.grow[1], ease.inOutExpo);
    nodes.push(
      <ScaledFrame key="eco" rect={r}>
        <DepthImage slug="ecosysteme" view={t < 1 ? lerpView(NEUTRAL, viewEco(T.grow[1]), t) : viewEco(f)} />
      </ScaledFrame>,
    );
  }
  return <>{nodes}</>;
};

/** Typographie scène 05 — « Créativité. Stratégie. Expertise. » (points corail). */
export const EcosystemType: React.FC<{f: number}> = ({f}) => {
  if (f < T.s5Words[0] - 2 || f > T.s5Out + 30) return null;
  const words = ['Créativité', 'Stratégie', 'Expertise'];
  return (
    <div style={{position: 'absolute', left: 0, width: 1920, top: 518, display: 'flex', justifyContent: 'center', gap: 28, fontFamily: DISPLAY, fontWeight: 800, fontSize: 66, letterSpacing: '-0.025em', color: C.offwhite, lineHeight: 1, whiteSpace: 'nowrap', textShadow: '0 6px 30px rgba(3,10,24,0.55)'}}>
      {words.map((w, i) => (
        <MaskRise key={w} f={f} inAt={T.s5Words[i]} inDur={32} outAt={T.s5Out + i * 3} outDur={20}>
          {w}
          <span style={{color: C.coral}}>.</span>
        </MaskRise>
      ))}
    </div>
  );
};

/** Scène 06 : plateau de l'illustration finale, iris, logo officiel, bandeau CTA. */
export const FinaleScene: React.FC<{f: number}> = ({f}) => {
  if (f < T.s6Zoom[0]) return null;
  const k = finaleRing(f);
  const a = prog(f, T.s6Zoom[0] + 8, T.s6Zoom[1], ease.inOutExpo);
  const grow = 1 + 1.9 * prog(f, T.s6Zoom[1] - 6, T.ovalHold + 14, ease.inExpo);
  const irisPts = ellipse(k.cx, k.cy, k.rx * (a > 0 ? 1 : 0) * grow, k.ry * grow, k.rot, 0);
  const inFull = f >= T.ovalHold + 14;
  const clip = inFull ? undefined : `polygon(${irisPts.map((p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(',')})`;
  // logo officiel : iris circulaire depuis le cercle du Signal + échelle uniforme (jamais déformé)
  const lt = prog(f, T.logo[0], T.logo[1], ease.outCubic);
  const ls = lerp(0.94, 1, spring(f, T.logo[0], 46));
  const logoLeft = LOGO_C.x - LOGO.ringU * LOGO.size, logoTop = LOGO_C.y - LOGO.ringV * LOGO.size;
  return (
    <>
      {a > 0 && (
        <div style={{position: 'absolute', inset: 0, clipPath: clip}}>
          <DepthImage slug="cta-stage-clean" view={viewStage(f)} />
        </div>
      )}
      {lt > 0 && (
        <div style={{position: 'absolute', left: logoLeft, top: logoTop, width: LOGO.size, height: LOGO.size, transformOrigin: `${LOGO.ringU * 100}% ${LOGO.ringV * 100}%`, transform: `scale(${ls.toFixed(5)})`, clipPath: `circle(${(lt * 760).toFixed(1)}px at ${LOGO.ringU * 100}% ${LOGO.ringV * 100}%)`}}>
          <Img src={staticFile('assets/dimension/logo-official.webp')} style={{width: LOGO.size, height: LOGO.size, display: 'block'}} />
        </div>
      )}
    </>
  );
};

/** Bandeau CTA vectoriel (remplace le bandeau figé de l'illustration : texte net et animé). */
export const CtaPanel: React.FC<{f: number}> = ({f}) => {
  const line = prog(f, T.panel[0], T.panel[0] + 24, ease.outExpo);
  const open = prog(f, T.panel[0] + 16, T.panel[1], ease.inOutExpo);
  if (line <= 0) return null;
  const P0 = {x: 300, y: 800, w: 1320, h: 212};
  const cy = P0.y + P0.h / 2;
  const hw = (P0.w / 2) * line, hh = (P0.h / 2) * Math.max(0.012, open);
  return (
    <>
      <div style={{position: 'absolute', left: 960 - hw, top: cy - hh, width: hw * 2, height: hh * 2, transform: 'skewX(-9deg)', borderRadius: 28 * open + 2, background: 'linear-gradient(180deg, rgba(14,34,62,0.94), rgba(8,20,38,0.96))', boxShadow: '0 24px 60px rgba(3,10,24,0.55)'}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 'inherit', padding: 3, background: `linear-gradient(100deg, ${C.electric}, ${C.turquoise} 55%, ${C.emerald})`, WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude'}} />
        <div style={{position: 'absolute', left: '8%', right: '8%', bottom: -2, height: 5, borderRadius: 3, background: C.coral, transform: `scaleX(${prog(f, T.cta[0] + 20, T.cta[0] + 50, ease.outExpo)})`}} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: P0.y + 34, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 800, fontSize: 66, lineHeight: 1.12, letterSpacing: '-0.02em', color: C.offwhite, whiteSpace: 'nowrap'}}>
        <div style={{display: 'flex', justifyContent: 'center', gap: 18}}>
          {['Donnez', 'une', 'nouvelle', 'dimension'].map((w, i) => (
            <MaskRise key={w} f={f} inAt={T.cta[0] + i * 4} inDur={30}>
              {w}
            </MaskRise>
          ))}
        </div>
        <div style={{display: 'flex', justifyContent: 'center', gap: 18, marginTop: 6}}>
          {['à', 'votre', 'communication', '!'].map((w, i) => (
            <MaskRise key={w} f={f} inAt={T.cta[1] + i * 4} inDur={30}>
              <span style={{color: w === '!' ? C.coral : C.turquoise}}>{w}</span>
            </MaskRise>
          ))}
        </div>
      </div>
    </>
  );
};

export const finaleClamp = clamp;
export type {P};
