import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {BRAND, COLORS, FONTS, TYPE} from '../../brand/tokens';
import {BrandSweep, GradientField, Grain, KineticText, SafeGuides} from '../../components';
import {Soundtrack} from '../../audio/Soundtrack';
import {s, timecode} from '../../lib/video';
import {tween} from '../../lib/motion';
import {ThreeProbe} from './ThreeProbe';

/**
 * Validation technique de la chaîne complète (pas une publicité) :
 * polices locales, typo cinétique + motion blur, transitions, Three.js, audio AAC, 900 frames.
 */
export const PipelineCheck: React.FC<{guides?: boolean}> = ({guides = false}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: COLORS.deep}}>
      <GradientField />
      <Sequence durationInFrames={s(5)}>
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: 120}}>
          <KineticText text={BRAND.concept} start={12} size={TYPE.h1} exitAt={s(4.3)} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={s(5)} durationInFrames={s(5)}>
        <ThreeProbe />
      </Sequence>
      <Sequence from={s(10)}>
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', gap: 36, flexDirection: 'column'}}>
          <KineticText text={BRAND.name} start={14} size={TYPE.h2} split="char" step={2} />
          <KineticText text={BRAND.tagline} start={40} size={TYPE.body} weight={500} family={FONTS.text} tracking={0} color={COLORS.turquoise} />
        </AbsoluteFill>
      </Sequence>
      <BrandSweep at={s(5)} />
      <BrandSweep at={s(10)} colors={[COLORS.turquoise, COLORS.electric, COLORS.offwhite]} angle={12} />
      <Grain />
      {guides && <SafeGuides />}
      <div style={{position: 'absolute', right: 40, bottom: 30, fontFamily: FONTS.text, fontSize: 22, color: COLORS.offwhite, opacity: 0.6 * tween(frame, 0, 10)}}>
        PIPELINE CHECK · F{frame} · {timecode(frame)}
      </div>
      <Soundtrack compositionId="PipelineCheck" />
    </AbsoluteFill>
  );
};
