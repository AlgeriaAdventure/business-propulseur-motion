import {ease, keys, sec} from './lib';

/**
 * TIMELINE — 30 s · 60 FPS · 1800 frames · 120 BPM (1 temps = 30 frames).
 * Les repères de scène sont sur la grille musicale ; les repères internes suivent la voix off
 * (horodatage des mots : src/dimension/vo-timing.json).
 */
export const DURATION = 1800;
export const SCENES = {
  s1: [0, 240], // 00:00–00:04 L'accroche
  s2: [240, 480], // 00:04–00:08 La promesse
  s3: [480, 780], // 00:08–00:13 Services créatifs
  s4: [780, 1140], // 00:13–00:19 Communication digitale
  s5: [1140, 1500], // 00:19–00:25 L'écosystème
  s6: [1500, 1800], // 00:25–00:30 Logo + CTA
} as const;

export const T = {
  // S1 — le Signal écrit la phrase
  s1Head: 168, // le trait a fini sa boucle autour de « vue. »
  s1Out: 176,
  s1Ring: [198, 262] as const, // boucle → anneau 3D + ouverture du portail
  // S2 — « Une nouvelle dimension. » (voix : « nouvelle » 5,76 s · « dimension » 5,94 s)
  s2Line1: 302,
  s2Line2: 326,
  s2Out: 424,
  s2Morph: [436, 488] as const, // ellipse → cadre 16:9 ; anneau → bordure ; filé horizontal
  // S3 — voix : stratégie 8,32 · identité 9,90 · création 11,14
  s3Words: [sec(8.32), sec(9.86), sec(11.1)],
  iris: [574, 604] as const, // 01 → 09 : cible → iris
  wipe: [650, 678] as const, // 09 → 07 : volet ruban diagonal
  flip: [752, 794] as const, // 07 → 10 : bascule 3D du cadre
  // S4 — voix : vidéo ≈ 13,15 · réseaux 14,68 · sites 15,78 · acquisition 16,86 · clients 17,44
  s4Words: [sec(13.15), sec(14.62), sec(15.72)],
  play: [796, 822] as const,
  toPhone: [852, 896] as const, // cadre 16:9 → format vertical 9:16 + défilement du fil
  sides: [892, 934] as const,
  merge: [928, 962] as const, // cadres → fenêtre de navigateur
  load: [944, 976] as const,
  match: [962, 992] as const,
  expand: [990, 1024] as const,
  cursor: [1004, 1040] as const,
  click: sec(17.42),
  shrink: [1100, 1150] as const, // pleine page → carte de l'orbite
  // S5 — voix : créativité 19,68 · stratégie 20,82 · expertise 21,42
  orbit: [1140, 1196] as const,
  s5Words: [sec(19.62), sec(20.76), sec(21.36)],
  s5Out: 1350,
  converge: [1336, 1384] as const,
  grow: [1376, 1420] as const,
  helixRing: [1440, 1480] as const,
  // S6 — voix : « Business Propulseur » 25,06 · « donnez » 26,60
  s6Zoom: [1466, 1514] as const,
  ovalHold: 1520,
  logoRing: [1522, 1552] as const,
  logo: [1538, 1574] as const,
  ringOff: [1576, 1604] as const,
  panel: [1500, 1548] as const,
  cta: [1588, 1612] as const,
};

/** Fenêtres/cadres principaux (px). */
export const CARD = {x: 240, y: 58, w: 1440, h: 810, r: 34};
export const PHONE = {x: 725, y: 62, w: 470, h: 836, r: 46};
export const SIDE_L = {x: 245, y: 100, w: 430, h: 764, r: 40};
export const SIDE_R = {x: 1245, y: 100, w: 430, h: 764, r: 40};

/**
 * CAMÉRA GLOBALE — continue d'une scène à l'autre (chaque scène démarre à la position finale de la précédente).
 * Amplitude 1,00 → 1,04 par scène, jamais statique.
 */
export const camera = (f: number) => ({
  s: keys(f, [
    [0, 1.1],
    [84, 1.0, ease.outExpo],
    [240, 1.032, ease.linear],
    [480, 1.0, ease.inOutSine],
    [780, 1.035, ease.inOutSine],
    [1140, 1.0, ease.inOutSine],
    [1500, 1.04, ease.inOutSine],
    [1540, 1.0, ease.outCubic],
    [1800, 1.03, ease.outCubic],
  ]),
  rot: keys(f, [
    [0, -1.4],
    [84, 0, ease.outExpo],
    [1800, 0],
  ]),
  x: keys(f, [
    [0, -30],
    [84, 0, ease.outExpo],
    [480, 10, ease.inOutSine],
    [780, -10, ease.inOutSine],
    [1140, 8, ease.inOutSine],
    [1500, 0, ease.inOutSine],
    [1800, 0],
  ]),
  y: keys(f, [
    [0, 18],
    [84, 0, ease.outExpo],
    [480, -6, ease.inOutSine],
    [780, 4, ease.inOutSine],
    [1140, 0, ease.inOutSine],
    [1800, -8, ease.inOutSine],
  ]),
});

export const camTransform = (f: number, amount = 1) => {
  const c = camera(f);
  const s = 1 + (c.s - 1) * amount;
  return `translate(${(c.x * amount).toFixed(2)}px, ${(c.y * amount).toFixed(2)}px) rotate(${(c.rot * amount).toFixed(3)}deg) scale(${s.toFixed(5)})`;
};
