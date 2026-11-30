/** Grille musicale : 120 BPM → 1 temps = 0,5 s = 30 frames à 60 FPS. 30 temps = 900 frames. */
export const BPM = 120;
export const FPB = 30;
/** Frame du temps n (1 → 30). */
export const beat = (n: number) => (n - 1) * FPB;

export const SCENES = {
  hook: [beat(1), beat(5)],
  identity: [beat(5), beat(9)],
  advert: [beat(9), beat(13)],
  digital: [beat(13), beat(17)],
  dimension: [beat(17), beat(21)],
  impact: [beat(21), beat(25)],
  reveal: [beat(25), beat(29)],
  loop: [beat(29), 900],
} as const;
