export const patternIds = ['steady', 'pulse', 'wave', 'heartbeat', 'tease', 'surge'] as const;

export type PatternId = (typeof patternIds)[number];

export const patternPeriods: Record<PatternId, number> = {
  steady: 1000,
  pulse: 700,
  wave: 2800,
  heartbeat: 1100,
  tease: 4800,
  surge: 6000,
};

const teaseSteps = [0.3, 0, 0.65, 0.65, 0, 0, 1, 0.4, 0, 0.85, 0.85, 0.2];

export function envelope(pattern: PatternId, elapsedMs: number): number {
  'worklet';
  const period = patternPeriods[pattern];
  const phase = (((elapsedMs % period) + period) % period) / period;

  switch (pattern) {
    case 'steady':
      return 1;
    case 'pulse':
      return phase < 0.5 ? 1 : 0;
    case 'wave':
      return 0.12 + 0.88 * (0.5 - 0.5 * Math.cos(2 * Math.PI * phase));
    case 'heartbeat':
      if (phase < 0.12) return 1;
      return phase >= 0.22 && phase < 0.34 ? 0.75 : 0;
    case 'tease':
      return teaseSteps[Math.floor(phase * teaseSteps.length)] ?? 0;
    case 'surge':
      return 0.15 + 0.85 * phase * phase;
  }
}
