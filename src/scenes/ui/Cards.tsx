import React from 'react';
import {COLORS, FONTS} from '../../brand/tokens';
import {EASE} from '../../lib/easing';
import {lerp, ramp} from '../../showreel/kit';
import {AD_CROP, CAL, POST_IMG, SCREEN, SEARCH, TOAST} from '../../showreel/layout';
import {AdArt} from '../AdArt';
import {IconBookmark, IconChat, IconChevron, IconComment, IconHeart, IconSearch, IconSend} from './icons';

const navyA = (a: number) => `rgba(16,35,61,${a})`;
const txt = (size: number, weight: number, color: string, extra?: React.CSSProperties): React.CSSProperties => ({
  fontFamily: FONTS.text, fontSize: size, fontWeight: weight, color, lineHeight: 1.2, whiteSpace: 'nowrap', ...extra,
});
/** Apparition glissée (translation) — pas de fondu. */
const slide = (f: number, at: number, dy = 24, dur = 18) => ({transform: `translateY(${lerp(dy, 0, ramp(f, at, at + dur, EASE.propel))}px)`, visibility: (f >= at ? 'visible' : 'hidden') as 'visible' | 'hidden'});

/** Écran du téléphone : post sponsorisé contenant l'affiche (coordonnées locales à l'écran 402×842). */
export const PostScreen: React.FC<{f: number; t0?: number}> = ({f, t0 = 356}) => {
  const ix = POST_IMG.x - SCREEN.x;
  const iy = POST_IMG.y - SCREEN.y;
  const heart = ramp(f, 420, 432, EASE.propel);
  return (
    <div style={{position: 'absolute', inset: 0, background: COLORS.offwhite}}>
      <div style={{position: 'absolute', left: 151, top: 14, width: 100, height: 26, borderRadius: 13, background: COLORS.deep}} />
      <div style={{position: 'absolute', left: 16, top: 66, display: 'flex', alignItems: 'center', gap: 12, ...slide(f, t0)}}>
        <div style={{width: 44, height: 44, borderRadius: 22, background: COLORS.electric}} />
        <div>
          <div style={txt(19, 600, COLORS.deep)}>votremarque</div>
          <div style={txt(15, 500, navyA(0.55))}>Sponsorisé</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: ix, top: iy, width: POST_IMG.w, height: POST_IMG.h, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateX(${-AD_CROP.x * AD_CROP.scale}px) scale(${AD_CROP.scale})`, transformOrigin: '0 0'}}>
          <AdArt f={f} mode="product" />
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, top: iy + POST_IMG.h, width: 402, height: 48, background: COLORS.electric, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', boxSizing: 'border-box', transformOrigin: '0 0', transform: `scaleY(${ramp(f, t0 + 6, t0 + 20, EASE.propel)})`}}>
        <span style={txt(18, 600, COLORS.offwhite)}>En savoir plus</span>
        <IconChevron color={COLORS.offwhite} size={22} />
      </div>
      <div style={{position: 'absolute', left: 16, top: iy + POST_IMG.h + 66, width: 370, display: 'flex', alignItems: 'center', gap: 18, ...slide(f, t0 + 10)}}>
        <div style={{transform: `scale(${1 + 0.25 * Math.sin(Math.PI * heart)})`}}>
          <IconHeart color={heart > 0.5 ? COLORS.coral : COLORS.deep} fill={heart > 0.5 ? COLORS.coral : 'none'} />
        </div>
        <IconComment color={COLORS.deep} />
        <IconSend color={COLORS.deep} />
        <div style={{flex: 1}} />
        <IconBookmark color={COLORS.deep} />
      </div>
      <div style={{position: 'absolute', left: 16, top: iy + POST_IMG.h + 116, ...slide(f, t0 + 14)}}>
        <div style={{width: 300, height: 12, borderRadius: 6, background: navyA(0.14)}} />
        <div style={{width: 210, height: 12, borderRadius: 6, background: navyA(0.1), marginTop: 12}} />
      </div>
    </div>
  );
};

/** Carte recherche : « votre marque » tapé lettre à lettre, puis résultat surligné. */
export const SearchCard: React.FC<{f: number; typeAt?: number}> = ({f, typeAt = 384}) => {
  const q = 'votre marque';
  const n = Math.max(0, Math.min(q.length, Math.floor((f - typeAt) / 3)));
  const caret = Math.floor(f / 15) % 2 === 0;
  const res = ramp(f, 420, 440, EASE.propel);
  return (
    <div style={{position: 'absolute', inset: 0, background: COLORS.offwhite, padding: 20, boxSizing: 'border-box'}}>
      <div style={{height: 56, borderRadius: 28, background: navyA(0.07), display: 'flex', alignItems: 'center', padding: '0 18px', gap: 12}}>
        <IconSearch color={COLORS.deep} size={24} />
        <span style={txt(21, 500, COLORS.deep)}>{q.slice(0, n)}</span>
        <span style={{width: 2, height: 26, background: COLORS.electric, marginLeft: -10, visibility: caret && f < 440 ? 'visible' : 'hidden'}} />
      </div>
      <div style={{position: 'relative', marginTop: 18, height: 64, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 4, height: 64 * res, background: COLORS.turquoise, borderRadius: 2}} />
        <div style={{position: 'absolute', left: 18, top: 0, transform: `translateY(${lerp(70, 0, res)}px)`}}>
          <div style={txt(22, 600, COLORS.electric)}>Votre Marque — Site officiel</div>
          <div style={txt(17, 500, '#0E8F84', {marginTop: 6})}>votremarque.fr</div>
        </div>
      </div>
    </div>
  );
};

/** Calendrier éditorial : publications posées sur les temps. */
const CHIPS = [
  {at: 390, r: 0, c: 1, color: COLORS.electric},
  {at: 405, r: 1, c: 0, color: COLORS.turquoise},
  {at: 420, r: 0, c: 3, color: COLORS.coral},
  {at: 435, r: 1, c: 4, color: COLORS.electric},
  {at: 450, r: 0, c: 5, color: COLORS.turquoise},
];
export const CalendarCard: React.FC<{f: number}> = ({f}) => (
  <div style={{position: 'absolute', inset: 0, background: COLORS.offwhite, padding: '22px 24px', boxSizing: 'border-box'}}>
    <div style={txt(20, 600, COLORS.deep)}>Calendrier éditorial</div>
    <div style={{display: 'flex', gap: 5, marginTop: 16}}>
      {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
        <div key={i} style={{width: 48, textAlign: 'center', ...txt(15, 600, navyA(0.5))}}>{d}</div>
      ))}
    </div>
    {[0, 1].map((r) => (
      <div key={r} style={{display: 'flex', gap: 5, marginTop: 10}}>
        {Array.from({length: 7}, (_, c) => {
          const chip = CHIPS.find((k) => k.r === r && k.c === c);
          const k = chip ? ramp(f, chip.at, chip.at + 14, EASE.propel) : 0;
          return (
            <div key={c} style={{width: 48, height: 60, borderRadius: 10, background: navyA(0.06), position: 'relative', overflow: 'hidden'}}>
              {chip && k > 0 && <div style={{position: 'absolute', left: 6, right: 6, bottom: 6, height: 48 * k, borderRadius: 7, background: chip.color}} />}
            </div>
          );
        })}
      </div>
    ))}
  </div>
);

/** Notification : demande entrante (aucun chiffre inventé). */
export const ToastCard: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: COLORS.offwhite, display: 'flex', alignItems: 'center', gap: 16, padding: '0 20px', boxSizing: 'border-box'}}>
    <div style={{width: 48, height: 48, borderRadius: 24, background: COLORS.turquoise, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <IconChat color={COLORS.deep} size={24} />
    </div>
    <div>
      <div style={txt(20, 600, COLORS.deep)}>Nouveau message</div>
      <div style={txt(17, 500, navyA(0.62), {marginTop: 3})}>Demande de devis</div>
    </div>
  </div>
);

export const CARD_RECTS = {SEARCH, CAL, TOAST};
