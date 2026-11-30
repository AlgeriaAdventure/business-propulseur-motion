import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SAFE} from '../brand/tokens';

/** Repères title/action safe — contrôle uniquement (prop `guides`). */
export const SafeGuides: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: SAFE.action.x, right: SAFE.action.x, top: SAFE.action.y, bottom: SAFE.action.y, border: '2px dashed rgba(255,104,93,.7)'}} />
    <div style={{position: 'absolute', left: SAFE.title.x, right: SAFE.title.x, top: SAFE.title.y, bottom: SAFE.title.y, border: '2px dashed rgba(24,200,184,.7)'}} />
  </AbsoluteFill>
);
