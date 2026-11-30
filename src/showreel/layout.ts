/** Géométrie partagée entre scènes (px, repère 1920×1080) — garantit des passages de relais exacts. */
export const SEED = {x: 880, y: 460, size: 160}; // bloc d'origine = première ET dernière frame

export const HOOK = {x: 180, size: 260, base1: 480, base2: 760, mAdvance: 235, arqueWidth: 887};
export const HOOK_DOT = {x: 180 + 235 + 887 + 6, size: 42}; // point corail de « MARQUE. »

export const MARK = {cx: 560, cy: 540, side: 440, radius: 72, mSize: 300, mX: 389, mBase: 641, dotX: 682, dotSize: 50};

export const SWATCH = {x: 900, y: 600, size: 132, gap: 24};
export const CORAL_CHIP = {x: SWATCH.x + 2 * (SWATCH.size + SWATCH.gap), y: SWATCH.y, w: SWATCH.size, h: SWATCH.size};

/** Téléphone (S04) et emplacement du visuel publicitaire 4:5 dans le post. */
export const PHONE = {x: 1085, y: 105, w: 430, h: 870, radius: 60};
export const SCREEN = {x: 1099, y: 119, w: 402, h: 842, radius: 48};
export const POST_IMG = {x: 1099, y: 245, w: 402, h: 502};
/** Recadrage de l'affiche (coordonnées affiche) vers le post : x 828→1692, toute la hauteur. */
export const AD_CROP = {x: 828, w: 864, scale: 502 / 1080};

export const SEARCH = {x: 1420, y: 150, w: 420, h: 180};
export const CAL = {x: 1420, y: 640, w: 420, h: 260};
export const TOAST = {x: 760, y: 160, w: 380, h: 84};

/** Logo officiel (S07) : boîte 620 px, centre du cercle de l'emblème. */
export const LOGO = {size: 620, left: 288, top: 246, cx: 600, cy: 529, ring: 263};
