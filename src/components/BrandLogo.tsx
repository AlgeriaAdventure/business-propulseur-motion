import React from 'react';
import {Img, staticFile} from 'remotion';
import {OFFICIAL_LOGO} from '../brand/assets';

/** Affiche le logo officiel s'il est fourni — sinon ne rend rien (jamais de logo inventé). */
export const BrandLogo: React.FC<{height: number; style?: React.CSSProperties}> = ({height, style}) => {
  if (!OFFICIAL_LOGO) return null;
  return (
    <Img
      src={staticFile(`assets/${OFFICIAL_LOGO.file}`)}
      style={{height, width: height * OFFICIAL_LOGO.ratio, objectFit: 'contain', ...style}}
    />
  );
};
export const hasOfficialLogo = OFFICIAL_LOGO !== null;
