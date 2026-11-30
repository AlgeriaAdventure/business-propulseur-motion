/** Business Propulseur — design tokens (source unique de vérité). */
export const COLORS = {
  electric: '#246BFD', // Bleu électrique
  turquoise: '#18C8B8', // Turquoise
  coral: '#FF685D', // Corail
  deep: '#10233D', // Bleu profond
  offwhite: '#F5F7FA', // Blanc cassé
} as const;
export type BrandColor = keyof typeof COLORS;

/** Teintes dérivées (profondeur, lumière) — toujours issues de la palette. */
export const SHADES = {
  deepest: '#081426',
  deepLift: '#173356',
  electricGlow: 'rgba(36,107,253,0.55)',
  turquoiseGlow: 'rgba(24,200,184,0.5)',
  coralGlow: 'rgba(255,104,93,0.5)',
  hairline: 'rgba(245,247,250,0.14)',
} as const;

export const GRADIENTS = {
  propulsion: `linear-gradient(115deg, ${COLORS.electric} 0%, ${COLORS.turquoise} 100%)`,
  ignition: `linear-gradient(115deg, ${COLORS.electric} 0%, ${COLORS.coral} 100%)`,
  night: `radial-gradient(120% 120% at 50% 40%, ${SHADES.deepLift} 0%, ${COLORS.deep} 45%, ${SHADES.deepest} 100%)`,
} as const;

export const FONTS = {
  display: 'BP Display', // Inter Display (titres)
  text: 'BP Text', // Inter (texte, mentions)
} as const;

/** Échelle typographique pour 1920×1080 (px). */
export const TYPE = {
  hero: 220,
  h1: 148,
  h2: 96,
  h3: 64,
  body: 40,
  caption: 28,
  micro: 20,
} as const;

/** Zones de sécurité broadcast (title safe 90 %, action safe 93 %). */
export const SAFE = {
  title: {x: 96, y: 54},
  action: {x: 67, y: 38},
} as const;

export const BRAND = {
  name: 'Business Propulseur',
  concept: 'MAKE YOUR BRAND MOVE',
  tagline: 'Boostez votre visibilité. Gagnez des clients.',
  domain: 'businesspropulseur.com',
} as const;
