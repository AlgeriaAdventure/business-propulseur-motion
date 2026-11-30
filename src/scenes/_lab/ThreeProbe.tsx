import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {COLORS} from '../../brand/tokens';

/** Sonde Three.js : valide le rendu WebGL logiciel (pas de GPU) et son coût. */
export const ThreeProbe: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const r = frame / 60;
  return (
    <ThreeCanvas width={width} height={height} camera={{position: [0, 0, 6], fov: 40}} gl={{antialias: true}}>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 5, 6]} intensity={2.2} color={COLORS.offwhite} />
      <pointLight position={[-4, -2, 3]} intensity={30} color={COLORS.coral} />
      <pointLight position={[4, -3, 2]} intensity={30} color={COLORS.turquoise} />
      <mesh rotation={[r * 0.6, r * 0.9, 0]}>
        <torusKnotGeometry args={[1.15, 0.36, 220, 32]} />
        <meshStandardMaterial color={COLORS.electric} metalness={0.55} roughness={0.25} />
      </mesh>
    </ThreeCanvas>
  );
};
