import React from 'react';

const S = (p: {size?: number; color: string; children: React.ReactNode; sw?: number; fill?: string}) => (
  <svg width={p.size ?? 28} height={p.size ?? 28} viewBox="0 0 24 24" fill={p.fill ?? 'none'} stroke={p.color} strokeWidth={p.sw ?? 2} strokeLinecap="round" strokeLinejoin="round">
    {p.children}
  </svg>
);
export const IconSearch = ({color, size}: {color: string; size?: number}) => (
  <S color={color} size={size}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></S>
);
export const IconHeart = ({color, fill, size}: {color: string; fill?: string; size?: number}) => (
  <S color={color} fill={fill} size={size}><path d="M12 20s-7-4.4-9.2-9C1.4 8 3 4.5 6.6 4.5c2.1 0 3.4 1.2 5.4 3.3 2-2.1 3.3-3.3 5.4-3.3 3.6 0 5.2 3.5 3.8 6.5C19 15.6 12 20 12 20z" /></S>
);
export const IconComment = ({color, size}: {color: string; size?: number}) => (
  <S color={color} size={size}><path d="M20 12a8 8 0 1 1-3.2-6.4A8 8 0 0 1 20 12z" /><path d="M20 20l-3-2.2" /></S>
);
export const IconSend = ({color, size}: {color: string; size?: number}) => (
  <S color={color} size={size}><path d="M21 3L10 14" /><path d="M21 3l-7 18-4-7-7-4z" /></S>
);
export const IconBookmark = ({color, size}: {color: string; size?: number}) => (
  <S color={color} size={size}><path d="M6 3h12v18l-6-4.5L6 21z" /></S>
);
export const IconChat = ({color, size}: {color: string; size?: number}) => (
  <S color={color} size={size}><path d="M4 5h16v11H9l-5 4z" /></S>
);
export const IconChevron = ({color, size}: {color: string; size?: number}) => (
  <S color={color} size={size}><path d="M9 6l6 6-6 6" /></S>
);
