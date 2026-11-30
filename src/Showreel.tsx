import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS} from './brand/tokens';
import {Soundtrack} from './audio/Soundtrack';
import {HookIdentity} from './scenes/HookIdentity';
import {Advert} from './scenes/Advert';
import {DigitalWorld} from './scenes/DigitalWorld';
import {Impact} from './scenes/Impact';
import {Finale} from './scenes/Finale';
import {SafeGuides} from './components/SafeGuides';

/**
 * BUSINESS PROPULSEUR — « MAKE YOUR BRAND MOVE » · 15 s · 120 BPM.
 * Chaque propriété est une fonction pure de la frame absolue (équivalent de seek(t)) : rendu déterministe.
 */
export const Showreel: React.FC<{guides?: boolean}> = ({guides = false}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: COLORS.deep, overflow: 'hidden'}}>
      <HookIdentity f={f} />
      <Impact f={f} />
      <DigitalWorld f={f} />
      <Advert f={f} />
      <Finale f={f} />
      {guides && <SafeGuides />}
      <Soundtrack compositionId="Showreel" />
    </AbsoluteFill>
  );
};
