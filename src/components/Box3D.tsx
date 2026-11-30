import React from 'react';

/**
 * Volume CSS 3D extrudé depuis un plan (z = 0 → z = depth).
 * depth = 0 : simple carte 2D. depth > 0 : la carte devient un bloc — base de la transition 2D → 3D.
 * Tous les parents doivent conserver transform-style: preserve-3d (pas de filter / overflow).
 */
export const Box3D: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  depth: number;
  lift?: number;
  radius?: number;
  sides: {south: string; north: string; east: string; west: string};
  children: React.ReactNode;
  frontStyle?: React.CSSProperties;
}> = ({x, y, w, h, depth, lift = 0, radius = 0, sides, children, frontStyle}) => {
  const d = Math.max(0, depth);
  const face: React.CSSProperties = {position: 'absolute', backfaceVisibility: 'visible'};
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transformStyle: 'preserve-3d', transform: `translateZ(${lift}px)`}}>
      {d > 0.5 && (
        <>
          <div style={{...face, left: 0, top: 0, width: w, height: d, background: sides.north, transformOrigin: '50% 0', transform: 'rotateX(90deg)'}} />
          <div style={{...face, left: 0, top: h, width: w, height: d, background: sides.south, transformOrigin: '50% 0', transform: 'rotateX(90deg)'}} />
          <div style={{...face, left: 0, top: 0, width: d, height: h, background: sides.west, transformOrigin: '0 50%', transform: 'rotateY(-90deg)'}} />
          <div style={{...face, left: w, top: 0, width: d, height: h, background: sides.east, transformOrigin: '0 50%', transform: 'rotateY(-90deg)'}} />
        </>
      )}
      <div style={{...face, left: 0, top: 0, width: w, height: h, borderRadius: radius, overflow: 'hidden', transform: `translateZ(${d}px)`, ...frontStyle}}>
        {children}
      </div>
    </div>
  );
};
