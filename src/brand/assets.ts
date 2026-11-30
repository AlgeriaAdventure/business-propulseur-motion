/**
 * Registre des ressources officielles.
 * RÈGLE : le logo officiel n'est utilisé QUE s'il est fourni dans public/assets.
 * Aucun logo n'est jamais dessiné ou inventé.
 * Source fournie : public/assets/source/logo-business-propulseur-original.webp (fond blanc)
 * Version de travail : fond blanc retiré par scripts/tools/key-logo.py — dessin inchangé, jamais déformé.
 */
export const OFFICIAL_LOGO: {file: string; ratio: number} | null = {
  file: 'logo-business-propulseur.webp',
  ratio: 1,
};
