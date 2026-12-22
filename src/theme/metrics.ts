export const space = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radii = {
  sm: 12,
  md: 18,
  lg: 24,
  xl: 30,
  pill: 999,
} as const;

export const motion = {
  press: { damping: 15, stiffness: 320, mass: 0.6 },
  settle: { duration: 220 },
  breath: { duration: 3600 },
} as const;
