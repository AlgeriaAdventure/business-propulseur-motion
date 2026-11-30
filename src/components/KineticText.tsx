import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS, FONTS} from '../brand/tokens';
import {EASE} from '../lib/easing';
import {tween, velocity} from '../lib/motion';
import {VelocityBlur} from './MotionBlur';

/**
 * Typographie cinétique : révélation masquée mot par mot (ou lettre par lettre),
 * avec motion blur vertical automatique pendant le déplacement.
 */
export const KineticText: React.FC<{
  text: string;
  start: number;
  split?: 'word' | 'char';
  step?: number;
  duration?: number;
  exitAt?: number;
  exitDuration?: number;
  size: number;
  weight?: number;
  color?: string;
  tracking?: number;
  lineHeight?: number;
  family?: string;
  align?: React.CSSProperties['justifyContent'];
  style?: React.CSSProperties;
}> = ({
  text,
  start,
  split = 'word',
  step = 4,
  duration = 34,
  exitAt,
  exitDuration = 22,
  size,
  weight = 800,
  color = COLORS.offwhite,
  tracking = -0.035,
  lineHeight = 0.96,
  family = FONTS.display,
  align = 'center',
  style,
}) => {
  const frame = useCurrentFrame();
  const units = split === 'word' ? text.split(' ') : Array.from(text);
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: align,
        columnGap: split === 'word' ? size * 0.24 : 0,
        fontFamily: family,
        fontWeight: weight,
        fontSize: size,
        letterSpacing: `${tracking}em`,
        lineHeight,
        color,
        ...style,
      }}
    >
      {units.map((u, i) => {
        const y = (f: number) => {
          const inY = tween(f, start + i * step, duration, 115, 0, EASE.propel);
          const outY = exitAt === undefined ? 0 : tween(f, exitAt + i * (step / 2), exitDuration, 0, -115, EASE.launch);
          return inY + outY; // en % de la hauteur de ligne
        };
        const vy = (velocity(y, frame) / 100) * size * lineHeight;
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', padding: '0.06em 0.02em', margin: '-0.06em -0.02em'}}>
            <VelocityBlur vy={vy} style={{transform: `translateY(${y(frame)}%)`, whiteSpace: 'pre'}}>
              {u}
            </VelocityBlur>
          </span>
        );
      })}
    </div>
  );
};
