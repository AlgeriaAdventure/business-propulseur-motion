import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

/** Grain argentique subtil — calculé en demi-résolution, renouvelé toutes les 2 frames. */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.07}) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2) % 97;
  return (
    <AbsoluteFill style={{opacity, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
      <svg width={960} height={540} style={{width: '100%', height: '100%'}} viewBox="0 0 960 540" preserveAspectRatio="none">
        <filter id="bp-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#bp-grain)" />
      </svg>
    </AbsoluteFill>
  );
};
