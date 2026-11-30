import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS} from '../brand/tokens';
import {EASE} from '../lib/easing';
import {tween, velocity} from '../lib/motion';
import {VelocityBlur} from './MotionBlur';

/**
 * Transition signature : panneaux de couleur marque qui balaient l'écran
 * (entrée puis sortie), avec motion blur horizontal. Centre de la transition = `at`.
 */
export const BrandSweep: React.FC<{
  at: number;
  duration?: number;
  colors?: string[];
  angle?: number;
}> = ({at, duration = 36, colors = [COLORS.coral, COLORS.turquoise, COLORS.electric], angle = -12}) => {
  const frame = useCurrentFrame();
  const start = at - duration / 2;
  if (frame < start - 2 || frame > start + duration + 12) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      {colors.map((c, i) => {
        const delay = i * 4;
        const x = (f: number) => {
          const a = tween(f, start + delay, duration / 2, -130, 0, EASE.snap);
          const b = tween(f, start + duration / 2 + delay, duration / 2, 0, 130, EASE.snap);
          return a + b; // % largeur
        };
        const vx = (velocity(x, frame) / 100) * 1920;
        return (
          <VelocityBlur
            key={i}
            vx={vx}
            shutter={0.35}
            style={{
              position: 'absolute',
              inset: '-20% -10%',
              background: c,
              transform: `translateX(${x(frame)}%) skewX(${angle}deg)`,
            }}
          >
            {null}
          </VelocityBlur>
        );
      })}
    </AbsoluteFill>
  );
};
