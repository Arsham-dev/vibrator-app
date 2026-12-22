import { envelope, type PatternId } from './patterns';

export interface Program {
  pattern: PatternId;
  intensity: number;
  origin: number;
}

export interface HapticDriver {
  play(program: Program): void;
  stop(): void;
}

const PERCEPTION_FLOOR = 0.18;

export function levelAt(program: Program, now: number): number {
  'worklet';
  return (program.intensity / 100) * envelope(program.pattern, now - program.origin);
}

export function drive(level: number): number {
  if (level <= 0) return 0;
  return PERCEPTION_FLOOR + (1 - PERCEPTION_FLOOR) * Math.min(level, 1);
}
