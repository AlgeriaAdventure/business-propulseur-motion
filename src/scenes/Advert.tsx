import React from 'react';
import {EASE} from '../lib/easing';
import {ClipLayer, lerp, lerpRect, ramp, rectToInset} from '../showreel/kit';
import {AD_CROP, POST_IMG} from '../showreel/layout';
import {coralChipOnScreen} from './HookIdentity';
import {AdArt} from './AdArt';

/** S03 — la pastille corail s'étend en affiche (f222→246), puis l'affiche se recadre dans le post (f330→362). */
export const Advert: React.FC<{f: number}> = ({f}) => {
  if (f < 222 || f > 362) return null;
  const grow = ramp(f, 222, 246, EASE.snap);
  const chip = coralChipOnScreen(222);
  const r = lerpRect(chip, {x: 0, y: 0, w: 1920, h: 1080}, grow);
  const p = ramp(f, 330, 362, EASE.snap);
  const s = lerp(1, AD_CROP.scale, p);
  const tx = lerp(0, POST_IMG.x - AD_CROP.x * AD_CROP.scale, p);
  const ty = lerp(0, POST_IMG.y, p);
  const cropL = lerp(0, AD_CROP.x, p);
  const cropR = lerp(0, 1920 - AD_CROP.x - AD_CROP.w, p);
  return (
    <ClipLayer inset={rectToInset(r)} radius={lerp(20, 0, grow)}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: '0 0'}}>
        <div style={{position: 'absolute', inset: 0, clipPath: `inset(0px ${cropR}px 0px ${cropL}px round 0px)`}}>
          <AdArt f={f} />
        </div>
      </div>
    </ClipLayer>
  );
};
