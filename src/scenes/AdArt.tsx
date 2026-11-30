import React from 'react';
import {COLORS, FONTS} from '../brand/tokens';
import {EASE} from '../lib/easing';
import {VelocityBlur} from '../components/MotionBlur';
import {Fill, MaskText, lerp, ramp} from '../showreel/kit';
import {ProductCan} from './ProductCan';

/**
 * L'affiche publicitaire (repère 1920×1080). `mode="product"` : visuel seul (sans titres),
 * pour ses réutilisations dans le post (S04) et la composition finale (S06).
 */
export const AdArt: React.FC<{f: number; mode?: 'full' | 'product'}> = ({f, mode = 'full'}) => {
  const cam = lerp(1, 1.045, ramp(f, 240, 340, EASE.glide));
  const discY = lerp(560, 0, ramp(f, 234, 270, EASE.propel));
  const canY = (fr: number) => lerp(-860, 0, ramp(fr, 244, 282, EASE.propel));
  const tilt = lerp(-9, 0, ramp(f, 244, 290, EASE.propel));
  const land = ramp(f, 262, 282, EASE.propel);
  const sticker = ramp(f, 298, 316, EASE.propel);
  const crop = ramp(f, 250, 278, EASE.propel);
  const full = mode === 'full';
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, overflow: 'hidden'}}>
      <Fill color={COLORS.coral} />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${lerp(1, 1.02, ramp(f, 240, 340, EASE.glide))})`, transformOrigin: '1260px 540px'}}>
        <div style={{position: 'absolute', left: 1260 - 330, top: 500 - 330 + discY, width: 660, height: 660, borderRadius: '50%', background: COLORS.offwhite}} />
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${cam})`, transformOrigin: '1260px 540px'}}>
        {/* ombre portée */}
        <div style={{position: 'absolute', left: 1260 - 150, top: 772, width: 300, height: 44, borderRadius: '50%', background: 'rgba(16,35,61,0.32)', transform: `scaleX(${land})`, visibility: land > 0 ? "visible" : "hidden"}} />
        <VelocityBlur vy={canY(f) - canY(f - 1)} style={{position: 'absolute', left: 1260 - 118, top: 312 + canY(f), transform: `rotate(${tilt}deg)`, transformOrigin: '50% 100%'}}>
          <ProductCan f={f} />
        </VelocityBlur>
        {/* pastille NOUVEAU */}
        {sticker > 0 && (
          <div
            style={{
              position: 'absolute', left: 1470 - 88, top: 300 - 88, width: 176, height: 176, borderRadius: '50%', background: COLORS.turquoise,
              transform: `scale(${sticker}) rotate(${lerp(-30, 0, sticker) + (f - 300) * 0.15}deg)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: COLORS.deep,
            }}
          >
            <div style={{fontFamily: FONTS.display, fontWeight: 900, fontSize: 34, letterSpacing: '-0.02em', lineHeight: 1}}>NOUVEAU</div>
            <div style={{fontFamily: FONTS.text, fontWeight: 600, fontSize: 15, letterSpacing: '0.16em', marginTop: 8}}>GOÛT CITRON</div>
          </div>
        )}
      </div>
      {full && (
        <>
          {/* repères de cadrage photographique */}
          <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
            {[
              [140, 100, 1, 1], [1780, 100, -1, 1], [140, 980, 1, -1], [1780, 980, -1, -1],
            ].map(([x, y, sx, sy], i) => (
              <path key={i} d={`M${x} ${y + sy * 56 * crop} L${x} ${y} L${x + sx * 56 * crop} ${y}`} fill="none" stroke={COLORS.deep} strokeWidth={3} />
            ))}
          </svg>
          <MaskText f={f} text="CAMPAGNE PRINTEMPS — ÉDITION LIMITÉE" x={200} baseline={164} size={19} weight={600} family={FONTS.text} tracking={0.18} color={COLORS.deep} inAt={256} inDur={20} outAt={322} outDur={12} />
          <MaskText f={f} text="ÉLAN — BOISSON PÉTILLANTE" x={1290} baseline={940} size={19} weight={600} family={FONTS.text} tracking={0.18} color={COLORS.deep} inAt={262} inDur={20} outAt={322} outDur={12} outDir={1} />
          <MaskText f={f} text="VOTRE" x={200} baseline={470} size={150} color={COLORS.deep} inAt={264} inDur={26} outAt={318} outDur={16} trackFrom={0.05} />
          <MaskText f={f} text="PUBLICITÉ." x={200} baseline={620} size={150} color={COLORS.deep} inAt={272} inDur={26} outAt={320} outDur={16} trackFrom={0.05} />
          <MaskText f={f} text="Des campagnes qui donnent envie." x={204} baseline={704} size={34} weight={500} family={FONTS.text} tracking={-0.005} color={COLORS.deep} inAt={292} inDur={22} outAt={322} outDur={12} />
        </>
      )}
    </div>
  );
};
