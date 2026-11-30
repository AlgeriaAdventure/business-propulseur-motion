import React, {useEffect, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import {FONTS} from '../brand/tokens';
import {C, SIGNAL_GRADIENT} from './Signal';
import {clamp, ease, prog, spring} from './lib';

export const DISPLAY = FONTS.display;

/** Remplissage dégradé du Signal pour un mot entier (net : pas de mise à l'échelle). */
export const gradientText: React.CSSProperties = {
  background: SIGNAL_GRADIENT,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

// ---------------------------------------------------------------- mesure réelle des textes (après chargement des polices)
const widths = new Map<string, number>();
let fontsReady = false;
const key = (t: string, size: number, weight: number) => `${weight}|${size}|${t}`;
const measureNow = (t: string, size: number, weight: number) => {
  const ctx = document.createElement('canvas').getContext('2d')!;
  ctx.font = `${weight} ${size}px "${DISPLAY}"`;
  return ctx.measureText(t).width;
};

/**
 * Largeurs réelles (px) des textes, mesurées dans le navigateur une fois les polices chargées.
 * Sert à construire les tracés du Signal et les raccords sur la géométrie exacte de la typo.
 */
let fontPromise: Promise<void> | null = null;
export const useTextWidths = (items: Array<[string, number, number]>, letterSpacingEm = 0) => {
  const [, setReady] = useState(fontsReady);
  const [handle] = useState(() => (fontsReady ? null : delayRender('Mesure typographique')));
  useEffect(() => {
    if (!handle) return;
    fontPromise ??= document.fonts.ready
      .then(() => Promise.all(items.map(([, s, w]) => document.fonts.load(`${w} ${s}px "${DISPLAY}"`))))
      .then(() => {
        fontsReady = true;
      });
    fontPromise.then(() => {
      setReady(true);
      continueRender(handle);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handle]);
  return items.map(([t, s, w]) => {
    const k = key(t, s, w);
    if (fontsReady && !widths.has(k)) widths.set(k, measureNow(t, s, w) + letterSpacingEm * s * (t.length - 1));
    return widths.get(k) ?? t.length * s * 0.56; // estimation avant chargement (jamais rendue)
  });
};

// ---------------------------------------------------------------- révélations masquées
/** Mot / ligne qui monte dans son masque (entrée) puis sort par le haut ou le bas. */
export const MaskRise: React.FC<{
  f: number;
  inAt: number;
  inDur?: number;
  outAt?: number;
  outDur?: number;
  outDir?: 1 | -1;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({f, inAt, inDur = 30, outAt, outDur = 22, outDir = -1, children, style}) => {
  const a = spring(f, inAt, inDur);
  const b = outAt === undefined ? 0 : prog(f, outAt, outAt + outDur, ease.inCubic);
  const y = (1 - a) * 112 + b * 112 * outDir;
  if (a <= 0 || b >= 1) return <span style={{display: 'inline-block', overflow: 'hidden', ...style}}><span style={{visibility: 'hidden'}}>{children}</span></span>;
  return (
    <span style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', padding: '0.08em 0.04em 0.14em', margin: '-0.08em -0.04em -0.14em', ...style}}>
      <span style={{display: 'inline-block', transform: `translateY(${y.toFixed(3)}%)`}}>{children}</span>
    </span>
  );
};

// ---------------------------------------------------------------- bandeau de légende (scènes 03-04)
/**
 * Légende « Stratégie • Identité • Création » : bandeau bleu profond déplié depuis son centre,
 * mots révélés au rythme de la voix, puce corail, mot actif en dégradé Signal.
 */
export const CaptionBar: React.FC<{
  f: number;
  open: [number, number];
  close: [number, number];
  groups: Array<{words: string[]; at: number[]; outAt: number}>;
}> = ({f, open, close, groups}) => {
  const o = prog(f, open[0], open[1], ease.outExpo) * (1 - prog(f, close[0], close[1], ease.inOutExpo));
  if (o <= 0) return null;
  const Wd = 1120, Hd = 88;
  const inset = ((1 - o) * Wd) / 2;
  return (
    <div
      style={{
        position: 'absolute',
        left: 960 - Wd / 2,
        top: 918,
        width: Wd,
        height: Hd,
        clipPath: `inset(0 ${inset.toFixed(1)}px round ${Hd / 2}px)`,
        background: 'rgba(8,20,38,0.9)',
        boxShadow: `inset 0 0 0 1.5px rgba(24,200,184,0.38)`,
        borderRadius: Hd / 2,
      }}
    >
      {groups.map((g, gi) => (
        <div
          key={gi}
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 26,
            fontFamily: DISPLAY,
            fontWeight: 700,
            fontSize: 46,
            letterSpacing: '-0.01em',
            color: C.offwhite,
            whiteSpace: 'nowrap',
          }}
        >
          {g.words.map((w, i) => {
            const active = f >= g.at[i] && (i === g.words.length - 1 || f < g.at[i + 1]);
            return (
              <React.Fragment key={i}>
                {i > 0 && (
                  <MaskRise f={f} inAt={g.at[i] - 4} inDur={24} outAt={g.outAt} outDur={16}>
                    <span style={{color: C.coral}}>•</span>
                  </MaskRise>
                )}
                <MaskRise f={f} inAt={g.at[i]} inDur={30} outAt={g.outAt + i * 2} outDur={16}>
                  <span style={active ? gradientText : undefined}>{w}</span>
                </MaskRise>
              </React.Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const lineReveal = (f: number, a: number, b: number) => clamp((f - a) / (b - a));
