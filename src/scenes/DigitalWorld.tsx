import React from 'react';
import {COLORS, FONTS} from '../brand/tokens';
import {EASE} from '../lib/easing';
import {Box3D} from '../components/Box3D';
import {MaskText, lerp, ramp} from '../showreel/kit';
import {CAL, PHONE, POST_IMG, SCREEN, SEARCH, TOAST} from '../showreel/layout';
import {CalendarCard, PostScreen, SearchCard, ToastCard} from './ui/Cards';

/**
 * S04 (interface) + S05 (2D → 3D) dans un seul monde CSS 3D :
 * les cartes d'interface SONT les futurs volumes — le plan bascule, elles s'extrudent.
 */
const camera = (f: number) => {
  const tiltT = ramp(f, 452, 506, EASE.glide);
  return {
    rotY: lerp(0, -7, ramp(f, 362, 470, EASE.glide)) * (1 - ramp(f, 452, 494, EASE.glide)),
    tilt: lerp(0, 54, tiltT),
    spin: lerp(0, -24, ramp(f, 452, 608, EASE.glide)),
    zoom: lerp(1, 0.8, tiltT) * lerp(1, 1.07, ramp(f, 506, 596, EASE.linear)),
    tx: lerp(0, -120, tiltT),
    ty: lerp(0, 40, tiltT),
    tz: lerp(0, 1450, ramp(f, 588, 614, EASE.launch)),
  };
};

const SHADES = {
  card: {south: '#C3CDD9', north: '#E3E8EF', east: '#AAB6C5', west: '#B6C1CE'},
  phone: {south: '#22446E', north: '#1A3557', east: '#132B49', west: '#17324F'},
  electric: {south: '#1A55D6', north: '#13409F', east: '#1748B8', west: '#1B4FC4'},
  coral: {south: '#E3574D', north: '#B9433B', east: '#C94A41', west: '#D45047'},
  turquoise: {south: '#14AFA2', north: '#0D8378', east: '#0F8F84', west: '#119B8F'},
};

/** Volumes qui sortent du sol comme un ascenseur, sur les temps 18, 19, 20. */
const CUBES = [
  {x: 1560, y: 360, size: 200, depth: 420, at: 506, color: COLORS.electric, shade: 'electric' as const},
  {x: 860, y: 300, size: 180, depth: 240, at: 536, color: COLORS.coral, shade: 'coral' as const},
  {x: 420, y: 300, size: 220, depth: 320, at: 566, color: COLORS.turquoise, shade: 'turquoise' as const},
];

const shadow = (f: number) => `0 30px 70px rgba(3,9,20,${0.5 * (1 - ramp(f, 456, 484, EASE.linear))})`;

/** Texte extrudé couché au sol (couches successives en Z). */
const FloorText: React.FC<{f: number; text: string; x: number; baseline: number; size: number; at: number}> = ({f, text, x, baseline, size, at}) => {
  const wipe = ramp(f, at, at + 26, EASE.propel);
  const ext = ramp(f, at + 4, at + 34, EASE.propel);
  const layers = 12;
  return (
    <>
      {Array.from({length: layers + 1}, (_, i) => {
        const top = i === layers;
        return (
          <div
            key={i}
            style={{
              position: 'absolute', left: x, top: baseline - 0.9633 * size, fontFamily: FONTS.display, fontWeight: 900, fontSize: size,
              lineHeight: 1.2, letterSpacing: '-0.035em', whiteSpace: 'pre', color: top ? COLORS.offwhite : i > layers - 3 ? '#C9D2DE' : '#1A4FC4',
              transform: `translateZ(${i * 3.2 * ext}px)`, clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`,
            }}
          >
            {text}
          </div>
        );
      })}
    </>
  );
};

export const DigitalWorld: React.FC<{f: number}> = ({f}) => {
  if (f < 340 || f > 614) return null;
  const c = camera(f);
  const grow = ramp(f, 346, 374, EASE.propel);
  const bx = POST_IMG.x - PHONE.x;
  const by = POST_IMG.y - PHONE.y;
  const inset = [by, PHONE.w - bx - POST_IMG.w, PHONE.h - by - POST_IMG.h, bx].map((v) => lerp(v, 0, grow));
  const floor = ramp(f, 456, 500, EASE.linear);
  const searchIn = ramp(f, 372, 398, EASE.propel);
  const calIn = ramp(f, 380, 406, EASE.propel);
  const toastIn = ramp(f, 432, 452, EASE.propel);
  const settle = ramp(f, 458, 500, EASE.glide);
  const dep = (a: number, b: number, d: number) => lerp(0, d, ramp(f, a, b, EASE.propel));
  return (
    <>
      <div style={{position: 'absolute', inset: 0, perspective: 2200, perspectiveOrigin: '50% 46%'}}>
        <div
          style={{
            position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformStyle: 'preserve-3d', transformOrigin: '960px 540px',
            transform: `translateZ(${c.tz}px) translate(${c.tx}px, ${c.ty}px) rotateX(${c.tilt}deg) rotateZ(${c.spin}deg) rotateY(${c.rotY}deg) scale(${c.zoom})`,
          }}
        >
          {/* sol : apparaît avec la bascule */}
          <div
            style={{
              position: 'absolute', left: -1400, top: -1300, width: 4720, height: 3680, transform: 'translateZ(-1px)',
              backgroundColor: COLORS.deep,
              backgroundImage: `linear-gradient(rgba(245,247,250,${0.075 * floor}) 2px, transparent 2px), linear-gradient(90deg, rgba(245,247,250,${0.075 * floor}) 2px, transparent 2px)`,
              backgroundSize: '120px 120px', backgroundPosition: '-20px -20px',
            }}
          />
          {f >= 496 && (
            <>
              <FloorText f={f} text="VOTRE" x={120} baseline={800} size={150} at={500} />
              <FloorText f={f} text="CROISSANCE." x={120} baseline={960} size={150} at={510} />
            </>
          )}
          {/* volumes géométriques qui s'élèvent sur les temps 18, 19, 20 */}
          {CUBES.map((k) => {
            if (f < k.at - 1) return null;
            const t = ramp(f, k.at, k.at + 28, EASE.propel);
            return (
              <Box3D key={k.color} x={k.x} y={k.y} w={k.size} h={k.size} depth={k.depth} lift={lerp(-k.depth - 4, 0, t)} sides={SHADES[k.shade]}>
                <div style={{position: 'absolute', inset: 0, background: k.color}} />
              </Box3D>
            );
          })}
          {/* téléphone */}
          <Box3D x={PHONE.x} y={PHONE.y} w={PHONE.w} h={PHONE.h} depth={dep(466, 500, 150)} radius={PHONE.radius * grow} sides={SHADES.phone}
            frontStyle={{clipPath: `inset(${inset[0]}px ${inset[1]}px ${inset[2]}px ${inset[3]}px round ${lerp(0, PHONE.radius, grow)}px)`, boxShadow: shadow(f)}}>
            <div style={{position: 'absolute', inset: 0, background: COLORS.deep, boxShadow: 'inset 0 0 0 3px #2A4C78'}} />
            <div style={{position: 'absolute', left: SCREEN.x - PHONE.x, top: SCREEN.y - PHONE.y, width: SCREEN.w, height: SCREEN.h, borderRadius: SCREEN.radius * grow, overflow: 'hidden'}}>
              <PostScreen f={f} />
            </div>
          </Box3D>
          {/* cartes flottantes → volumes */}
          {f >= 372 && (
            <Box3D x={SEARCH.x + lerp(560, 0, searchIn)} y={SEARCH.y} w={SEARCH.w} h={SEARCH.h} depth={dep(474, 512, 300)} lift={lerp(70, 0, settle)} radius={24} sides={SHADES.card} frontStyle={{boxShadow: shadow(f)}}>
              <SearchCard f={f} />
            </Box3D>
          )}
          {f >= 380 && (
            <Box3D x={CAL.x + lerp(560, 0, calIn)} y={CAL.y} w={CAL.w} h={CAL.h} depth={dep(480, 516, 210)} lift={lerp(40, 0, settle)} radius={24} sides={SHADES.card} frontStyle={{boxShadow: shadow(f)}}>
              <CalendarCard f={f} />
            </Box3D>
          )}
          {f >= 432 && (
            <Box3D x={TOAST.x} y={TOAST.y + lerp(-320, 0, toastIn)} w={TOAST.w} h={TOAST.h} depth={dep(478, 506, 90)} lift={lerp(90, 0, settle)} radius={20} sides={SHADES.card} frontStyle={{boxShadow: shadow(f)}}>
              <ToastCard />
            </Box3D>
          )}
        </div>
      </div>
      {/* titre S04 (plan écran) */}
      <MaskText f={f} text="VOTRE" x={150} baseline={480} size={140} inAt={368} inDur={26} outAt={446} outDur={16} trackFrom={0.05} />
      <MaskText f={f} text="VISIBILITÉ." x={150} baseline={630} size={140} color={COLORS.offwhite} inAt={376} inDur={26} outAt={450} outDur={16} trackFrom={0.05} />
    </>
  );
};
