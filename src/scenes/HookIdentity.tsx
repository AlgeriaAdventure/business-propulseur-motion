import React from 'react';
import {COLORS, FONTS} from '../brand/tokens';
import {EASE} from '../lib/easing';
import {VelocityBlur} from '../components/MotionBlur';
import {ClipLayer, Fill, MaskText, baselineOffset, LH, lerp, ramp} from '../showreel/kit';
import {CORAL_CHIP, HOOK, HOOK_DOT, MARK, SEED, SWATCH} from '../showreel/layout';

/* ───────────── Caméra S01 : légère poussée, appliquée aussi aux éléments voyageurs ───────────── */
const camHook = (f: number) => lerp(1, 1.045, ramp(f, 40, 118, EASE.glide));
const camPoint = (f: number, x: number, y: number) => {
  const s = camHook(f);
  return {x: 960 + (x - 960) * s, y: 540 + (y - 540) * s, s};
};
/* ───────────── Caméra S02 : respiration lente du plan identité ───────────── */
export const camIdentity = (f: number) => lerp(1, 1.03, ramp(f, 120, 240, EASE.linear));
const camId = (f: number, x: number, y: number) => {
  const s = camIdentity(f);
  return {x: 960 + (x - 960) * s, y: 540 + (y - 540) * s, s};
};

/** Le « M » voyageur : lettre de MARQUE (S01) → monogramme (S02). */
const mState = (f: number) => {
  const t = ramp(f, 100, 150, EASE.glide);
  const a = camPoint(f, HOOK.x, HOOK.base2);
  const b = camId(f, MARK.mX, MARK.mBase);
  return {
    x: lerp(a.x, b.x, t),
    base: lerp(a.y, b.y, t),
    size: lerp(HOOK.size * a.s, MARK.mSize * b.s, t),
    tracking: lerp(-0.04, 0, t),
    rise: lerp(LH * HOOK.size, 0, ramp(f, 60, 86, EASE.propel)), // entrée masquée
  };
};
const TravelingM: React.FC<{f: number; color: string}> = ({f, color}) => {
  const m = mState(f);
  const prev = mState(f - 1);
  const masked = f < 100;
  return (
    <div
      style={{
        position: 'absolute',
        left: m.x,
        top: m.base - baselineOffset(m.size),
        height: LH * m.size,
        overflow: masked ? 'hidden' : 'visible',
        fontFamily: FONTS.display,
        fontWeight: 900,
        fontSize: m.size,
        lineHeight: LH,
        letterSpacing: `${m.tracking}em`,
        color,
      }}
    >
      <VelocityBlur vx={m.x - prev.x} vy={m.base - prev.base + (m.rise - prev.rise)} style={{transform: `translateY(${m.rise}px)`}}>
        M
      </VelocityBlur>
    </div>
  );
};

/** Le point corail voyageur : point de « MARQUE. » → point du monogramme « M. ». */
const dotState = (f: number) => {
  const t = ramp(f, 104, 152, EASE.glide);
  const a = camPoint(f, HOOK_DOT.x, HOOK.base2 - HOOK_DOT.size);
  const b = camId(f, MARK.dotX, MARK.mBase - MARK.dotSize);
  const drop = lerp(-420, 0, ramp(f, 74, 96, EASE.propel));
  return {x: lerp(a.x, b.x, t), y: lerp(a.y + drop, b.y, t), size: lerp(HOOK_DOT.size * a.s, MARK.dotSize * b.s, t)};
};
const TravelingDot: React.FC<{f: number}> = ({f}) => {
  if (f < 74) return null;
  const d = dotState(f);
  const p = dotState(f - 1);
  return (
    <VelocityBlur vx={d.x - p.x} vy={d.y - p.y} style={{position: 'absolute', left: d.x, top: d.y}}>
      <div style={{width: d.size, height: d.size, borderRadius: d.size * 0.16, background: COLORS.coral}} />
    </VelocityBlur>
  );
};

/* ───────────── S01 — L'ACCROCHE ───────────── */
const bandRect = (f: number) => {
  const a = ramp(f, 0, 22, EASE.propel);
  const b = ramp(f, 30, 56, EASE.propel);
  const x = lerp(SEED.x, -60, a);
  const w = lerp(SEED.size, 2040, a);
  const h1 = lerp(SEED.size, 340, a);
  const y1 = lerp(SEED.y, 370, a);
  return {x, w, y: lerp(y1, -60, b), h: lerp(h1, 1200, b)};
};

const Hook: React.FC<{f: number}> = ({f}) => {
  const r = bandRect(f);
  const rp = bandRect(f - 1);
  const s = camHook(f);
  const lift = lerp(627 - HOOK.base1, 0, ramp(f, 30, 56, EASE.propel)); // « VOTRE » centré dans la bande puis remonté
  return (
    <>
      <VelocityBlur vx={(r.w - rp.w) / 2} vy={(r.h - rp.h) / 2} shutter={0.35} style={{position: 'absolute', left: r.x, top: r.y}}>
        <div style={{width: r.w, height: r.h, background: COLORS.electric}} />
      </VelocityBlur>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${s})`, transformOrigin: '960px 540px'}}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${lift}px)`}}>
          <MaskText f={f} text="VOTRE" x={HOOK.x} baseline={HOOK.base1} size={HOOK.size} tracking={-0.04} inAt={8} inDur={28} outAt={96} outDur={18} trackFrom={0.06} />
        </div>
        <MaskText f={f} text="ARQUE" x={HOOK.x + HOOK.mAdvance} baseline={HOOK.base2} size={HOOK.size} tracking={-0.04} inAt={62} inDur={26} outAt={98} outDur={16} outDir={1} perChar stagger={2} />
      </div>
      <TravelingM f={f} color={COLORS.offwhite} />
    </>
  );
};

/* ───────────── S02 — L'IDENTITÉ ───────────── */
const draw = (f: number, a: number, b: number) => 1 - ramp(f, a, b, EASE.propel); // pour stroke-dashoffset normalisé

const Construction: React.FC<{f: number}> = ({f}) => {
  const {cx, cy, side} = MARK;
  const h = side / 2;
  const stroke = 'rgba(16,35,61,0.22)';
  const dots = [
    [cx - h, cy - h], [cx + h, cy - h], [cx - h, cy + h], [cx + h, cy + h], [cx, cy - 250], [cx, cy + 250],
  ];
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <circle cx={cx} cy={cy} r={250} fill="none" stroke={stroke} strokeWidth={2} pathLength={1} strokeDasharray="1 1" strokeDashoffset={draw(f, 122, 152)} transform={`rotate(-90 ${cx} ${cy})`} />
      <rect x={cx - h} y={cy - h} width={side} height={side} fill="none" stroke={stroke} strokeWidth={2} pathLength={1} strokeDasharray="1 1" strokeDashoffset={draw(f, 126, 154)} />
      <line x1={cx - h} y1={cy - h} x2={cx + h} y2={cy + h} stroke={stroke} strokeWidth={2} pathLength={1} strokeDasharray="1 1" strokeDashoffset={draw(f, 132, 158)} />
      <line x1={cx + h} y1={cy - h} x2={cx - h} y2={cy + h} stroke={stroke} strokeWidth={2} pathLength={1} strokeDasharray="1 1" strokeDashoffset={draw(f, 134, 160)} />
      <line x1={200} y1={MARK.mBase} x2={1840} y2={MARK.mBase} stroke={stroke} strokeWidth={1.5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={draw(f, 124, 156)} />
      <line x1={200} y1={MARK.mBase - 202} x2={920} y2={MARK.mBase - 202} stroke={stroke} strokeWidth={1.5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={draw(f, 128, 158)} />
      <line x1={SWATCH.x - 40} y1={200} x2={SWATCH.x - 40} y2={900} stroke={stroke} strokeWidth={1.5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={draw(f, 126, 156)} />
      {dots.map(([x, y], i) => {
        const k = ramp(f, 148 + i * 3, 162 + i * 3, EASE.propel);
        return <circle key={i} cx={x} cy={y} r={7 * k} fill={COLORS.electric} />;
      })}
    </svg>
  );
};

const SWATCHES = [
  {c: COLORS.electric, hex: '#246BFD'},
  {c: COLORS.turquoise, hex: '#18C8B8'},
  {c: COLORS.coral, hex: '#FF685D'},
  {c: COLORS.deep, hex: '#10233D'},
];

const Swatches: React.FC<{f: number}> = ({f}) => (
  <>
    {SWATCHES.map((s, i) => {
      const t0 = 174 + i * 5;
      const y = lerp(SWATCH.size + 20, 0, ramp(f, t0, t0 + 22, EASE.propel));
      const yp = lerp(SWATCH.size + 20, 0, ramp(f - 1, t0, t0 + 22, EASE.propel));
      const x = SWATCH.x + i * (SWATCH.size + SWATCH.gap);
      return (
        <React.Fragment key={s.hex}>
          <div style={{position: 'absolute', left: x, top: SWATCH.y, width: SWATCH.size, height: SWATCH.size + 20, overflow: 'hidden'}}>
            <VelocityBlur vy={y - yp} style={{transform: `translateY(${y}px)`}}>
              <div style={{width: SWATCH.size, height: SWATCH.size, borderRadius: 20, background: s.c}} />
            </VelocityBlur>
          </div>
          <MaskText f={f} text={s.hex} x={x} baseline={SWATCH.y + SWATCH.size + 40} size={20} weight={600} family={FONTS.text} tracking={0.02} color="rgba(16,35,61,0.72)" inAt={t0 + 8} inDur={18} />
        </React.Fragment>
      );
    })}
  </>
);

const IdentityBoard: React.FC<{f: number}> = ({f}) => {
  const s = camIdentity(f);
  const sq = ramp(f, 140, 168, EASE.propel); // remplissage du carré électrique depuis le centre
  const half = (MARK.side / 2) * sq;
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${s})`, transformOrigin: '960px 540px'}}>
      <Construction f={f} />
      <MaskText f={f} text="VOTRE" x={SWATCH.x} baseline={410} size={124} color={COLORS.deep} inAt={128} inDur={26} />
      <MaskText f={f} text="IDENTITÉ." x={SWATCH.x} baseline={540} size={124} color={COLORS.deep} inAt={138} inDur={26} />
      <Swatches f={f} />
      <MaskText f={f} text="Inter Display — Black · Bold · Regular" x={SWATCH.x} baseline={846} size={22} weight={500} family={FONTS.text} tracking={0.01} color="rgba(16,35,61,0.6)" inAt={198} inDur={20} />
      {sq > 0 && (
        <div
          style={{
            position: 'absolute',
            left: MARK.cx - half,
            top: MARK.cy - half,
            width: half * 2,
            height: half * 2,
            borderRadius: MARK.radius * sq,
            background: COLORS.electric,
          }}
        />
      )}
    </div>
  );
};

/** S01 + S02 (frames 0 → ~250). Les relais M / point / bloc sont continus. */
export const HookIdentity: React.FC<{f: number}> = ({f}) => {
  if (f > 250) return null;
  const wipe = ramp(f, 100, 124, EASE.snap); // volet blanc cassé montant
  const top = lerp(1080, 0, wipe);
  // Carré électrique du monogramme (pour découper la couleur du M) — en coordonnées écran.
  const s = camIdentity(f);
  const sq = ramp(f, 140, 168, EASE.propel);
  const half = (MARK.side / 2) * sq * s;
  const mcx = 960 + (MARK.cx - 960) * s;
  const mcy = 540 + (MARK.cy - 540) * s;
  return (
    <>
      {f < 126 && <Hook f={f} />}
      {f >= 100 && (
        <ClipLayer inset={[top, 0, 0, 0]}>
          <Fill color={COLORS.offwhite} />
          <IdentityBoard f={f} />
          <TravelingM f={f} color={COLORS.deep} />
        </ClipLayer>
      )}
      {sq > 0 && (
        <ClipLayer inset={[mcy - half, 1920 - mcx - half, 1080 - mcy - half, mcx - half]} radius={MARK.radius * sq * s}>
          <TravelingM f={f} color={COLORS.offwhite} />
        </ClipLayer>
      )}
      <TravelingDot f={f} />
    </>
  );
};

/** Rectangle de la pastille corail à l'écran (point de départ de l'expansion S03). */
export const coralChipOnScreen = (f: number) => {
  const s = camIdentity(f);
  return {
    x: 960 + (CORAL_CHIP.x - 960) * s,
    y: 540 + (CORAL_CHIP.y - 540) * s,
    w: CORAL_CHIP.w * s,
    h: CORAL_CHIP.h * s,
  };
};
