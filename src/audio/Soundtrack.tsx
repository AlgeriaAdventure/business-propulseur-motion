import React from 'react';
import {Audio, getStaticFiles, staticFile} from 'remotion';

/**
 * Piste maîtresse mixée par FFmpeg (scripts/build-audio.mjs → public/audio/generated/<id>.wav).
 * Mixage, ducking et normalisation loudness (-14 LUFS) se font hors React → rendu plus rapide.
 */
export const Soundtrack: React.FC<{compositionId: string}> = ({compositionId}) => {
  const path = `audio/generated/${compositionId}.wav`;
  const exists = getStaticFiles().some((f) => f.name === path);
  if (!exists) {
    console.warn(`[Soundtrack] ${path} absent — lancer "npm run audio".`);
    return null;
  }
  return <Audio src={staticFile(path)} />;
};
