import React from 'react';
import {AbsoluteFill, Audio, getStaticFiles, staticFile, useCurrentFrame} from 'remotion';
import {Grain} from '../components/Grain';
import {SafeGuides} from '../components/SafeGuides';
import {C, SignalLayer, SignalSpec} from './Signal';
import {OpeningType, OpeningWindow, signalOpening, useOpeningGeo} from './SceneOpening';
import {ServicesScene, signalServices} from './SceneServices';
import {CtaPanel, EcosystemBack, EcosystemScene, EcosystemType, FinaleScene, signalFinale} from './SceneFinale';
import {CaptionBar} from './Typo';
import {T, camTransform} from './timeline';

/**
 * BUSINESS PROPULSEUR — « DONNEZ UNE NOUVELLE DIMENSION À VOTRE COMMUNICATION »
 * Film publicitaire 30 s · 1920×1080 · 60 FPS · 1800 frames.
 * Tout est calculé depuis la frame absolue (équivalent window.seek(t)) : aucune animation CSS,
 * aucun minuteur, aucun état accumulé.
 */

/** Plateau : bleu profond, lumière douce et grille de construction (le langage du graphiste). */
const Stage: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{transform: camTransform(f, 0.6)}}>
    <AbsoluteFill style={{left: -120, top: -120, width: 2160, height: 1320, background: `radial-gradient(70% 70% at 50% 42%, #16325A 0%, ${C.stage} 55%, ${C.deepest} 100%)`}} />
    <AbsoluteFill
      style={{
        left: -120,
        top: -120,
        width: 2160,
        height: 1320,
        backgroundImage: 'linear-gradient(rgba(140,190,255,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(140,190,255,0.055) 1px, transparent 1px)',
        backgroundSize: '96px 96px',
        backgroundPosition: '24px 18px',
        WebkitMaskImage: 'radial-gradient(75% 75% at 50% 45%, #000 30%, transparent 100%)',
      }}
    />
  </AbsoluteFill>
);

const signalAt = (f: number, geo: ReturnType<typeof useOpeningGeo>['geo']): SignalSpec | null => {
  if (f < T.s2Morph[1]) return signalOpening(geo, f);
  if (f < T.shrink[0]) return signalServices(f);
  return signalFinale(f);
};

export const NouvelleDimension: React.FC<{guides?: boolean}> = ({guides = false}) => {
  const f = useCurrentFrame();
  const {geo, w} = useOpeningGeo();
  const sig = signalAt(f, geo);
  const hasMix = getStaticFiles().some((x) => x.name === 'audio/generated/NouvelleDimension.wav');
  return (
    <AbsoluteFill style={{background: C.deepest, overflow: 'hidden'}}>
      <Stage f={f} />
      <AbsoluteFill style={{transform: camTransform(f)}}>
        <SignalLayer spec={sig} side="back" />
        <EcosystemBack f={f} />
        <OpeningWindow f={f} geo={geo} />
        <ServicesScene f={f} />
        <EcosystemScene f={f} />
        <FinaleScene f={f} />
        <SignalLayer spec={sig} side="front" />
        <CtaPanel f={f} />
      </AbsoluteFill>
      {/* Typographie : calque écran, parallaxe caméra 50 % (net, jamais sur-agrandi) */}
      <AbsoluteFill style={{transform: camTransform(f, 0.5)}}>
        <OpeningType f={f} geo={geo} w={w} />
        <EcosystemType f={f} />
      </AbsoluteFill>
      <CaptionBar
        f={f}
        open={[T.s3Words[0] - 16, T.s3Words[0] + 10]}
        close={[T.shrink[0], T.shrink[0] + 22]}
        groups={[
          {words: ['Stratégie', 'Identité', 'Création'], at: T.s3Words, outAt: 762},
          {words: ['Vidéo', 'Réseaux sociaux', 'Web'], at: T.s4Words, outAt: T.shrink[0] - 14},
        ]}
      />
      <Grain opacity={0.045} />
      {guides && <SafeGuides />}
      {hasMix && <Audio src={staticFile('audio/generated/NouvelleDimension.wav')} />}
    </AbsoluteFill>
  );
};
