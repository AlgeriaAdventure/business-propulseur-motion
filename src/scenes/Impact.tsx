import React from 'react';
import {COLORS, FONTS} from '../brand/tokens';
import {EASE} from '../lib/easing';
import {MaskText, lerp, ramp} from '../showreel/kit';
import {AdArt} from './AdArt';
import {PostScreen, SearchCard} from './ui/Cards';

type Tile = {id: string; x: number; y: number; w: number; h: number; bg: string; from: [number, number, number]; at: number};
const TILES: Tile[] = [
  {id: 'identity', x: 96, y: 96, w: 440, h: 424, bg: COLORS.offwhite, from: [-520, -240, 34], at: 604},
  {id: 'post', x: 1384, y: 96, w: 440, h: 560, bg: COLORS.offwhite, from: [520, -240, -34], at: 610},
  {id: 'ad', x: 96, y: 560, w: 440, h: 424, bg: COLORS.coral, from: [-520, 260, 30], at: 618},
  {id: 'search', x: 1384, y: 696, w: 440, h: 288, bg: COLORS.offwhite, from: [520, 260, -30], at: 624},
];

const TileContent: React.FC<{id: string; f: number}> = ({id, f}) => {
  if (id === 'identity') {
    return (
      <>
        <div style={{position: 'absolute', left: 120, top: 92, width: 200, height: 200, borderRadius: 34, background: COLORS.electric}} />
        <div style={{position: 'absolute', left: 145, top: 238 - 0.9633 * 136, fontFamily: FONTS.display, fontWeight: 900, fontSize: 136, lineHeight: 1.2, color: COLORS.offwhite}}>M</div>
        <div style={{position: 'absolute', left: 276, top: 238 - 23, width: 23, height: 23, borderRadius: 4, background: COLORS.coral}} />
        <div style={{position: 'absolute', left: 127, top: 336, display: 'flex', gap: 14}}>
          {[COLORS.electric, COLORS.turquoise, COLORS.coral, COLORS.deep].map((c) => (
            <div key={c} style={{width: 36, height: 36, borderRadius: 18, background: c}} />
          ))}
        </div>
      </>
    );
  }
  if (id === 'ad') {
    const s = 0.424;
    return (
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${-741 * s}px, ${-40 * s}px) scale(${s})`, transformOrigin: '0 0'}}>
        <AdArt f={Math.max(f, 330)} mode="product" />
      </div>
    );
  }
  if (id === 'post') {
    const s = 0.82;
    return (
      <div style={{position: 'absolute', left: (440 - 402 * s) / 2, top: -40 * s, width: 402, height: 842, transform: `scale(${s})`, transformOrigin: '0 0'}}>
        <PostScreen f={Math.max(f, 440)} />
      </div>
    );
  }
  const s = 440 / 420;
  return (
    <div style={{position: 'absolute', left: 0, top: (288 - 180 * s) / 2, width: 420, height: 180, transform: `scale(${s})`, transformOrigin: '0 0'}}>
      <SearchCard f={Math.max(f, 460)} />
    </div>
  );
};

/** S06 — convergence : les vignettes de chaque scène arrivent de la profondeur et se verrouillent autour du message. */
export const Impact: React.FC<{f: number}> = ({f}) => {
  if (f < 600 || f > 709) return null;
  const cam = lerp(1, 1.035, ramp(f, 646, 692, EASE.glide));
  const pull = (d: number) => ramp(f, 686 + d, 708, EASE.launch);
  const textPull = pull(4);
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${cam})`, transformOrigin: '960px 540px'}}>
      <div style={{position: 'absolute', inset: 0, perspective: 1600}}>
        {TILES.map((t, i) => {
          const k = ramp(f, t.at, t.at + 40, EASE.propel);
          const z = lerp(-1600, 0, k);
          const a = pull(i * 2);
          const cx = t.x + t.w / 2;
          const cy = t.y + t.h / 2;
          const blur = Math.min(12, Math.abs(z) / 120);
          return (
            <div
              key={t.id}
              style={{
                position: 'absolute', left: t.x, top: t.y, width: t.w, height: t.h, borderRadius: 28, overflow: 'hidden', background: t.bg,
                boxShadow: '0 30px 70px rgba(3,9,20,0.45)',
                transform: `translate3d(${lerp(t.from[0], 0, k) + (960 - cx) * a}px, ${lerp(t.from[1], 0, k) + (540 - cy) * a}px, ${z}px) rotateY(${lerp(t.from[2], 0, k)}deg) scale(${1 - a})`,
                filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined,
              }}
            >
              <TileContent id={t.id} f={f} />
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 - textPull})`, transformOrigin: '960px 540px'}}>
        <MaskText f={f} text="ATTIREZ" x={960} baseline={430} size={150} align="center" tracking={-0.04} trackFrom={0.1} inAt={626} inDur={24} />
        <MaskText f={f} text="PLUS DE" x={960} baseline={590} size={150} align="center" tracking={-0.04} trackFrom={0.1} inAt={640} inDur={24} />
        <MaskText f={f} text="CLIENTS." x={960} baseline={750} size={150} align="center" tracking={-0.04} trackFrom={0.1} color={COLORS.turquoise} inAt={654} inDur={24} />
      </div>
    </div>
  );
};
