import {Easing} from 'remotion';

/** Courbes signature — mouvement "propulsé" : départ franc, atterrissage long et précis. */
export const EASE = {
  propel: Easing.bezier(0.16, 1, 0.3, 1), // expo-out premium
  snap: Easing.bezier(0.7, 0, 0.2, 1), // in-out appuyé (transitions)
  launch: Easing.bezier(0.6, 0, 0.9, 0.3), // accélération (sorties)
  glide: Easing.bezier(0.45, 0, 0.15, 1), // caméra douce
  linear: Easing.linear,
} as const;
