/** Contraintes de production — 1920×1080, 60 FPS, 15 s = 900 frames exactement. */
export const VIDEO = {
  width: 1920,
  height: 1080,
  fps: 60,
  durationInFrames: 900,
} as const;

/** Secondes → frames (arrondi à la frame la plus proche). */
export const s = (seconds: number) => Math.round(seconds * VIDEO.fps);

/** Frame → timecode SS:FF. */
export const timecode = (frame: number) => {
  const sec = Math.floor(frame / VIDEO.fps);
  const ff = frame % VIDEO.fps;
  return `${String(sec).padStart(2, '0')}s${String(ff).padStart(2, '0')}f`;
};
