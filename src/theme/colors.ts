export const palette = {
  night: '#09060D',
  plum: '#1E0B29',
  ink: '#FBF4FF',
  blush: '#FF8FC0',
  rose: '#FF3D8B',
  coral: '#FF7A59',
  violet: '#9B5CFF',
  mint: '#4ADE9B',
  ruby: '#FF4D6D',
  wine: '#C81E5B',
  white: '#FFFFFF',
} as const;

export const colors = {
  background: palette.night,
  text: palette.ink,
  textMuted: 'rgba(251, 244, 255, 0.66)',
  textFaint: 'rgba(251, 244, 255, 0.4)',
  surface: 'rgba(255, 255, 255, 0.05)',
  surfaceRaised: 'rgba(255, 255, 255, 0.09)',
  surfaceAccent: 'rgba(255, 61, 139, 0.14)',
  border: 'rgba(255, 255, 255, 0.09)',
  borderStrong: 'rgba(255, 255, 255, 0.18)',
  borderAccent: 'rgba(255, 61, 139, 0.55)',
  track: 'rgba(255, 255, 255, 0.08)',
  accent: palette.rose,
  success: palette.mint,
  danger: palette.ruby,
} as const;

export const gradients = {
  flame: [palette.rose, palette.coral],
  aura: [palette.rose, palette.violet],
  orb: [palette.blush, palette.rose, palette.violet],
  danger: [palette.ruby, palette.wine],
  dusk: [palette.plum, palette.night],
} as const;

export type GradientName = keyof typeof gradients;

export const glows = {
  rose: '0 12px 36px rgba(255, 61, 139, 0.45)',
  ruby: '0 12px 36px rgba(255, 77, 109, 0.4)',
  soft: '0 0 24px rgba(255, 61, 139, 0.35)',
  halo: '0 0 12px rgba(255, 61, 139, 0.3)',
} as const;
