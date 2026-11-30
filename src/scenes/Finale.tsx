import React from 'react';
import {Img, staticFile} from 'remotion';
import {COLORS, FONTS} from '../brand/tokens';
import {OFFICIAL_LOGO} from '../brand/assets';
import {EASE} from '../lib/easing';
import {VelocityBlur} from '../components/MotionBlur';
import {MaskText, lerp, ramp} from '../showreel/kit';
import {LOGO, SEED} from '../showreel/layout';

/** Le noyau électrique : carré (S06) → disque → onde (S07) … disque → carré d'origine (S08). */
const core = (f: number) => {
  const C0 = {x: 960, y: 540};
  const C1 = {x: LOGO.cx, y: LOGO.cy};
  const D1 = LOGO.ring * 2;
  if (f < 720) {
    const D = SEED.size * ramp(f, 707, 719, EASE.propel);
    return {x: C0.x, y: C0.y, D, round: 0, border: D / 2};
  }
  if (f < 744) {
    const t = ramp(f, 720, 744, EASE.propel);
    const D = lerp(SEED.size, D1, t);
    return {x: lerp(C0.x, C1.x, t), y: lerp(C0.y, C1.y, t), D, round: lerp(0, 0.5, t), border: D / 2};
  }
  if (f < 840) {
    const u = ramp(f, 744, 778, EASE.propel);
    return {x: C1.x, y: C1.y, D: lerp(D1, 720, u), round: 0.5, border: lerp(D1 / 2, 0, u)};
  }
  const g = ramp(f, 840, 852, EASE.propel);
  const v = ramp(f, 860, 878, EASE.snap);
  const D = lerp(D1 * g, SEED.size, v);
  return {x: lerp(C1.x, C0.x, v), y: lerp(C1.y, C0.y, v), D, round: lerp(0.5, 0, v), border: D / 2};
};

const Core: React.FC<{f: number}> = ({f}) => {
  const c = core(f);
  if (c.D < 0.5 || c.border < 0.2) return null;
  const p = core(f - 1);
  return (
    <VelocityBlur vx={c.x - p.x} vy={c.y - p.y} style={{position: 'absolute', left: c.x - c.D / 2, top: c.y - c.D / 2}}>
      <div style={{width: c.D, height: c.D, boxSizing: 'border-box', borderRadius: `${c.round * 100}%`, border: `${c.border}px solid ${COLORS.electric}`}} />
    </VelocityBlur>
  );
};

/** S07 — révélation du logo officiel (jamais redessiné) + signature ; S08 — retour au bloc d'origine. */
export const Finale: React.FC<{f: number}> = ({f}) => {
  if (f < 700) return null;
  const R = lerp(0, 760, ramp(f, 736, 772, EASE.propel)) * (1 - ramp(f, 846, 866, EASE.snap));
  const scale = lerp(0.94, 1, ramp(f, 736, 782, EASE.propel)) * lerp(1, 1.02, ramp(f, 782, 846, EASE.linear));
  const ox = LOGO.cx - LOGO.left;
  const oy = LOGO.cy - LOGO.top;
  const drift = lerp(0, -14, ramp(f, 760, 846, EASE.linear));
  const rule = ramp(f, 780, 800, EASE.propel) * (1 - ramp(f, 842, 854, EASE.launch));
  return (
    <>
      {f < 852 && <Core f={f} />}
      {OFFICIAL_LOGO && R > 0.5 && (
        <div
          style={{
            position: 'absolute', left: LOGO.left, top: LOGO.top, width: LOGO.size, height: LOGO.size,
            clipPath: `circle(${R}px at ${ox}px ${oy}px)`, transform: `scale(${scale})`, transformOrigin: `${ox}px ${oy}px`,
          }}
        >
          <Img src={staticFile(`assets/${OFFICIAL_LOGO.file}`)} style={{width: LOGO.size, height: LOGO.size}} />
        </div>
      )}
      {f >= 852 && <Core f={f} />}
      {f >= 740 && (
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${drift}px)`}}>
          <MaskText f={f} text="BUSINESS" x={990} baseline={440} size={118} perChar stagger={2} outStagger={1} inAt={748} inDur={24} outAt={834} outDur={14} outDir={1} />
          <MaskText f={f} text="PROPULSEUR" x={990} baseline={570} size={118} perChar stagger={2} outStagger={1} color={COLORS.turquoise} inAt={758} inDur={24} outAt={836} outDur={14} outDir={1} />
          <div style={{position: 'absolute', left: 994, top: 610, width: 120, height: 5, background: COLORS.coral, transform: `scaleX(${rule})`, transformOrigin: f > 840 ? '100% 50%' : '0 50%'}} />
          <MaskText f={f} text="Boostez votre visibilité. Gagnez des clients." x={992} baseline={684} size={38} weight={500} family={FONTS.text} tracking={-0.01} inAt={786} inDur={24} outAt={844} outDur={12} outDir={1} />
          <MaskText f={f} text="businesspropulseur.com" x={992} baseline={742} size={26} weight={600} family={FONTS.text} tracking={0.01} color={COLORS.turquoise} inAt={806} inDur={22} outAt={846} outDur={12} outDir={1} />
        </div>
      )}
    </>
  );
};
