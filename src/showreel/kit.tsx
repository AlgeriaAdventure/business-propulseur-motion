import React from 'react';
import {COLORS, FONTS} from '../brand/tokens';
import {EASE} from '../lib/easing';
import {VelocityBlur} from '../components/MotionBlur';

export type Ease = (t: number) => number;
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Progression 0→1 entre les frames a et b, avec easing. */
export const ramp = (f: number, a: number, b: number, ease: Ease = EASE.propel) => ease(clamp01((f - a) / (b - a)));

/** Ligne de base Inter pour une boîte de line-height L (métriques Inter : ascent 0.96875, content 1.2109). */
export const LH = 1.2;
export const baselineOffset = (size: number) => ((LH - 1.2109) / 2 + 0.96875) * size;

/**
 * Texte révélé par masque (montée) et retiré par masque (sortie haut/bas),
 * avec motion blur vertical calculé sur la vitesse réelle.
 */
export const MaskText: React.FC<{
  f: number;
  text: string;
  x: number;
  baseline: number;
  size: number;
  inAt: number;
  inDur?: number;
  outAt?: number;
  outDur?: number;
  outDir?: 1 | -1;
  weight?: number;
  color?: string;
  tracking?: number;
  family?: string;
  align?: 'left' | 'center';
  perChar?: boolean;
  stagger?: number;
  outStagger?: number;
  trackFrom?: number;
  style?: React.CSSProperties;
}> = ({
  f, text, x, baseline, size, inAt, inDur = 26, outAt, outDur = 18, outDir = -1,
  weight = 900, color = COLORS.offwhite, tracking = -0.035, family = FONTS.display,
  align = 'left', perChar = false, stagger = 2, outStagger, trackFrom, style,
}) => {
  const units = perChar ? Array.from(text) : [text];
  const travel = LH * size * 1.02;
  const trackT = trackFrom === undefined ? tracking : lerp(trackFrom, tracking, ramp(f, inAt, inAt + inDur * 1.6, EASE.propel));
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: baseline - baselineOffset(size),
        transform: align === 'center' ? 'translateX(-50%)' : undefined,
        display: 'flex',
        fontFamily: family,
        fontWeight: weight,
        fontSize: size,
        lineHeight: LH,
        color,
        whiteSpace: 'pre',
        ...style,
      }}
    >
      {units.map((u, i) => {
        const d = perChar ? i * stagger : 0;
        const od = perChar ? i * (outStagger ?? stagger) : 0;
        const y = (fr: number) =>
          lerp(travel, 0, ramp(fr, inAt + d, inAt + d + inDur, EASE.propel)) +
          (outAt === undefined ? 0 : lerp(0, travel * outDir, ramp(fr, outAt + od, outAt + od + outDur, EASE.launch)));
        const yNow = y(f);
        if (Math.abs(yNow) >= travel * 0.999) return <span key={i} style={{display: 'inline-block', height: LH * size, letterSpacing: `${trackT}em`, visibility: 'hidden'}}>{u}</span>;
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', height: LH * size}}>
            <VelocityBlur vy={y(f) - y(f - 1)} style={{transform: `translateY(${yNow}px)`, letterSpacing: `${trackT}em`}}>
              {u}
            </VelocityBlur>
          </span>
        );
      })}
    </div>
  );
};

/** Calque plein cadre découpé par un rectangle (clip-path) — base des volets et des recadrages. */
export const ClipLayer: React.FC<{
  inset: [number, number, number, number];
  radius?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({inset, radius = 0, children, style}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      clipPath: `inset(${inset[0]}px ${inset[1]}px ${inset[2]}px ${inset[3]}px round ${radius}px)`,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Interpolation de rectangle {x,y,w,h}. */
export type Rect = {x: number; y: number; w: number; h: number};
export const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  w: lerp(a.w, b.w, t),
  h: lerp(a.h, b.h, t),
});
export const rectToInset = (r: Rect): [number, number, number, number] => [r.y, 1920 - r.x - r.w, 1080 - r.y - r.h, r.x];

export const Fill: React.FC<{color: string; style?: React.CSSProperties; children?: React.ReactNode}> = ({color, style, children}) => (
  <div style={{position: 'absolute', inset: 0, background: color, ...style}}>{children}</div>
);
