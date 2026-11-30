import {interpolate, spring, type SpringConfig} from 'remotion';
import {EASE} from './easing';

type Ease = (t: number) => number;

/** Interpolation bornée [from,to] sur la plage [start, start+duration]. */
export const tween = (
  frame: number,
  start: number,
  duration: number,
  from = 0,
  to = 1,
  easing: Ease = EASE.propel,
) =>
  interpolate(frame, [start, start + duration], [from, to], {
    easing,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** Décalage en cascade (index × pas). */
export const stagger = (index: number, step: number, base = 0) => base + index * step;

export const SPRINGS = {
  firm: {damping: 200, stiffness: 180, mass: 1} as Partial<SpringConfig>,
  punchy: {damping: 14, stiffness: 160, mass: 0.8} as Partial<SpringConfig>,
  soft: {damping: 30, stiffness: 80, mass: 1} as Partial<SpringConfig>,
};

export const springAt = (frame: number, fps: number, delay = 0, config = SPRINGS.firm) =>
  spring({frame: frame - delay, fps, config});

/**
 * Vitesse (unités / frame) d'une valeur animée, par différence finie.
 * Base du motion blur sélectif : on floute uniquement ce qui bouge vite.
 */
export const velocity = (fn: (frame: number) => number, frame: number) => fn(frame) - fn(frame - 1);
