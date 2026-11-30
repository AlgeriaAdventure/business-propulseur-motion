import React, {useId} from 'react';

/**
 * MOTION BLUR SÉLECTIF — 1 seul rendu par frame.
 *
 * Stratégie : flou directionnel proportionnel à la vitesse réelle de l'élément
 * (px/frame), simulant un obturateur de cinéma (180° par défaut).
 * - Sous le seuil de perception (< 0.25 px) : aucun filtre → coût nul.
 * - Axe X / Y indépendants (feGaussianBlur anisotrope).
 * Pour un plan exceptionnel nécessitant un vrai multi-échantillonnage,
 * utiliser <SampledMotionBlur> localement — jamais sur toute la vidéo.
 */
export const VelocityBlur: React.FC<{
  vx?: number;
  vy?: number;
  /** Angle d'obturateur normalisé (0.5 = 180°). */
  shutter?: number;
  maxBlur?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({vx = 0, vy = 0, shutter = 0.5, maxBlur = 60, style, children}) => {
  const id = useId().replace(/:/g, '');
  const sx = Math.min(Math.abs(vx) * shutter * 0.5, maxBlur);
  const sy = Math.min(Math.abs(vy) * shutter * 0.5, maxBlur);
  if (sx < 0.25 && sy < 0.25) return <div style={style}>{children}</div>;
  return (
    <>
      <svg width="0" height="0" style={{position: 'absolute'}} aria-hidden>
        <filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${sx.toFixed(2)} ${sy.toFixed(2)}`} />
        </filter>
      </svg>
      <div style={{...style, filter: `url(#${id})`}}>{children}</div>
    </>
  );
};

/** Multi-échantillonnage réel — réservé aux plans qui le justifient (coût × samples). */
export {CameraMotionBlur as SampledMotionBlur, Trail} from '@remotion/motion-blur';
