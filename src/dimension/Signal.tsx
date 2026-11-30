import React from 'react';
import {H, P, W, pointAt, runs} from './lib';

/** Palette « Nouvelle Dimension » — couleurs de marque + émeraude / magenta en accents sélectifs. */
export const C = {
  electric: '#246BFD',
  turquoise: '#18C8B8',
  emerald: '#16C784',
  coral: '#FF685D',
  magenta: '#E0358F',
  deep: '#10233D',
  deepest: '#081426',
  stage: '#0A1830',
  offwhite: '#F5F7FA',
  mist: '#BFD3EA',
};
export const SIGNAL_GRADIENT = `linear-gradient(100deg, ${C.electric} 0%, ${C.turquoise} 52%, ${C.emerald} 100%)`;

/**
 * LE SIGNAL CRÉATIF — l'objet fil rouge du film.
 * Un trait de design (ruban dégradé bleu électrique → turquoise → émeraude, filet de lumière intérieur)
 * dont la forme est un tableau de points morphables : trait, boucle, anneau 3D, cadre, cercle du logo.
 */
export type SignalSpec = {
  pts: P[];
  closed: boolean;
  from: number;
  to: number;
  width: number;
  /** Position (abscisse 0..1) de l'étincelle corail ; undefined = pas d'étincelle. */
  spark?: number;
  /** Longueur de l'étincelle (abscisse). */
  sparkLen?: number;
  opacity?: number;
};

export const SignalLayer: React.FC<{spec: SignalSpec | null; side: 'back' | 'front' | 'all'}> = ({spec, side}) => {
  if (!spec || spec.to - spec.from < 0.001 || (spec.opacity ?? 1) <= 0) return null;
  const {pts, closed, from, to, width} = spec;
  const main = runs(pts, from, to, closed, side);
  const sp = spec.spark;
  const sparkRuns = sp === undefined ? [] : runs(pts, sp - (spec.sparkLen ?? 0.05), sp, closed, side);
  // Le plan arrière est légèrement plus fin et plus sombre (profondeur).
  const back = side === 'back';
  const w = width * (back ? 0.8 : 1);
  const head = !closed && to < 0.999 ? pointAt(pts, to, closed) : null;
  const showHead = head && (side === 'all' || (side === 'front' ? head.z >= -0.02 : head.z < -0.02));
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0, opacity: spec.opacity ?? 1, overflow: 'visible'}}>
      <defs>
        <linearGradient id={`sg-${side}`} gradientUnits="userSpaceOnUse" x1="0" y1="200" x2="1920" y2="880">
          <stop offset="0" stopColor={C.electric} />
          <stop offset="0.52" stopColor={C.turquoise} />
          <stop offset="1" stopColor={C.emerald} />
        </linearGradient>
      </defs>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={back ? 0.72 : 1}>
        {/* ombre portée douce (pas de halo lumineux) */}
        {main.map((d, i) => (
          <path key={'s' + i} d={d} stroke="rgba(3,10,24,0.45)" strokeWidth={w * 1.9} transform="translate(0 6)" />
        ))}
        {main.map((d, i) => (
          <path key={'m' + i} d={d} stroke={`url(#sg-${side})`} strokeWidth={w} />
        ))}
        {main.map((d, i) => (
          <path key={'h' + i} d={d} stroke="rgba(214,255,248,0.75)" strokeWidth={Math.max(1.2, w * 0.16)} transform={`translate(0 ${-w * 0.22})`} />
        ))}
        {sparkRuns.map((d, i) => (
          <path key={'c' + i} d={d} stroke={C.coral} strokeWidth={w * 0.62} />
        ))}
        {showHead && <circle cx={head!.x} cy={head!.y} r={w * 0.62} fill={C.coral} />}
      </g>
    </svg>
  );
};
