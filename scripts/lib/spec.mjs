// Spécification de livraison — vérifiée sur le fichier réel, jamais supposée.
export const SPEC = {width: 1920, height: 1080, fps: 60, frames: 900, duration: 15, vcodec: 'h264', acodec: 'aac', pixFmt: 'yuv420p'};
export const ENTRY = 'src/index.ts';
/** Spécifications par composition (défaut : SPEC). */
export const SPECS = {NouvelleDimension: {...SPEC, frames: 1800, duration: 30}};
export const specFor = (id) => SPECS[id] ?? SPEC;
