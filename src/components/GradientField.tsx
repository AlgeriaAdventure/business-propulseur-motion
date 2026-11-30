import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {COLORS, GRADIENTS} from '../brand/tokens';

/**
 * Fond organique : halos de couleur en dérive (bruit de Perlin), sur base bleu profond.
 * Gradients radiaux purs — aucun filtre blur → rendu CPU rapide.
 */
export const GradientField: React.FC<{
  palette?: string[];
  intensity?: number;
  speed?: number;
  seed?: string;
}> = ({palette = [COLORS.electric, COLORS.turquoise, COLORS.coral], intensity = 0.55, speed = 1, seed = 'bp'}) => {
  const frame = useCurrentFrame();
  const t = (frame / 600) * speed;
  const blobs = palette.map((c, i) => {
    const x = 50 + noise2D(`${seed}x${i}`, t, i) * 38;
    const y = 50 + noise2D(`${seed}y${i}`, t, i + 10) * 30;
    const r = 55 + noise2D(`${seed}r${i}`, t, i + 20) * 12;
    const hex = Math.round(intensity * 255).toString(16).padStart(2, '0');
    return `radial-gradient(${r}% ${r * 1.2}% at ${x}% ${y}%, ${c}${hex} 0%, ${c}00 70%)`;
  });
  return <AbsoluteFill style={{background: `${blobs.join(',')}, ${GRADIENTS.night}`}} />;
};
