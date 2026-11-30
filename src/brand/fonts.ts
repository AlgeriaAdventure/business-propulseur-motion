import {continueRender, delayRender, staticFile} from 'remotion';
import {FONTS} from './tokens';

const FACES: Array<{family: string; file: string; weight: string}> = [
  {family: FONTS.display, file: 'InterDisplay-Medium.woff2', weight: '500'},
  {family: FONTS.display, file: 'InterDisplay-SemiBold.woff2', weight: '600'},
  {family: FONTS.display, file: 'InterDisplay-Bold.woff2', weight: '700'},
  {family: FONTS.display, file: 'InterDisplay-ExtraBold.woff2', weight: '800'},
  {family: FONTS.display, file: 'InterDisplay-Black.woff2', weight: '900'},
  {family: FONTS.text, file: 'Inter-Regular.woff2', weight: '400'},
  {family: FONTS.text, file: 'Inter-Medium.woff2', weight: '500'},
  {family: FONTS.text, file: 'Inter-SemiBold.woff2', weight: '600'},
];

let loaded = false;
/** Charge les polices locales (public/fonts) avant tout rendu — aucune dépendance réseau. */
export const loadBrandFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const handle = delayRender('Chargement polices Business Propulseur');
  Promise.all(
    FACES.map(async ({family, file, weight}) => {
      const face = new FontFace(family, `url(${staticFile(`fonts/${file}`)}) format('woff2')`, {weight});
      await face.load();
      document.fonts.add(face);
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
};
