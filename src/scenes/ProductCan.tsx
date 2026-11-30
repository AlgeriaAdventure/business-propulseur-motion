import React from 'react';
import {COLORS, FONTS} from '../brand/tokens';

/**
 * Produit de la campagne fictive « ÉLAN » (canette 33 cl), dessin vectoriel.
 * La rotation est simulée par le défilement de l'étiquette sous un ombrage cylindrique.
 */
export const ProductCan: React.FC<{f: number; width?: number}> = ({f, width = 236}) => {
  const W = 236, H = 470;
  const scroll = (f * 2.4) % 300;
  const label = Array.from({length: 4}, (_, i) => i * 300 - scroll);
  return (
    <svg width={width} height={(width / W) * H} viewBox={`0 0 ${W} ${H}`} style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="can-body" x1="0" x2="1">
          <stop offset="0" stopColor="#08162A" />
          <stop offset="0.16" stopColor="#1C3A63" />
          <stop offset="0.3" stopColor="#3A5F93" />
          <stop offset="0.44" stopColor="#173356" />
          <stop offset="0.8" stopColor="#0C1C33" />
          <stop offset="1" stopColor="#050E1B" />
        </linearGradient>
        <linearGradient id="can-shade" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="0.22" stopColor="#000" stopOpacity="0.05" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.4" stopColor="#000" stopOpacity="0" />
          <stop offset="0.78" stopColor="#000" stopOpacity="0.25" />
          <stop offset="1" stopColor="#000" stopOpacity="0.65" />
        </linearGradient>
        <linearGradient id="can-metal" x1="0" x2="1">
          <stop offset="0" stopColor="#7E8A99" />
          <stop offset="0.3" stopColor="#F5F7FA" />
          <stop offset="0.55" stopColor="#B9C3CF" />
          <stop offset="1" stopColor="#5E6977" />
        </linearGradient>
        <clipPath id="can-label">
          <rect x="0" y="170" width={W} height="150" />
        </clipPath>
      </defs>
      {/* corps */}
      <path d={`M0 40 L0 ${H - 30} Q0 ${H} ${W / 2} ${H} Q${W} ${H} ${W} ${H - 30} L${W} 40 Z`} fill="url(#can-body)" />
      {/* étiquette défilante */}
      <g clipPath="url(#can-label)">
        <rect x="0" y="170" width={W} height="150" fill={COLORS.turquoise} />
        {label.map((x, i) => (
          <text key={i} x={x} y="276" fontFamily={FONTS.display} fontWeight={900} fontSize="96" letterSpacing="-3" fill={COLORS.deep}>
            ÉLAN
          </text>
        ))}
        <rect x="0" y="300" width={W} height="6" fill={COLORS.coral} />
      </g>
      <text x={W / 2} y="360" textAnchor="middle" fontFamily={FONTS.text} fontWeight={600} fontSize="15" letterSpacing="4" fill={COLORS.offwhite} opacity="0.85">
        PÉTILLANT · 33 CL
      </text>
      <path d={`M0 40 L0 ${H - 30} Q0 ${H} ${W / 2} ${H} Q${W} ${H} ${W} ${H - 30} L${W} 40 Z`} fill="url(#can-shade)" />
      {/* épaule + couvercle */}
      <path d={`M0 40 Q0 16 ${W / 2} 14 Q${W} 16 ${W} 40 Z`} fill="url(#can-metal)" />
      <ellipse cx={W / 2} cy="16" rx={W / 2 - 14} ry="12" fill="url(#can-metal)" stroke="#5E6977" strokeWidth="1.5" />
      <ellipse cx={W / 2} cy="16" rx={W / 2 - 30} ry="7" fill="#AEB8C4" />
    </svg>
  );
};
