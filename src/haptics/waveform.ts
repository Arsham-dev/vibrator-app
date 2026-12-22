import { patternPeriods } from './patterns';
import { drive, levelAt, type Program } from './program';

export const FRAME_MS = 50;

export function buildWaveform(program: Program, now: number): number[] {
  const timeline: number[] = [];
  let vibrating = false;
  let span = 0;

  const extend = (on: boolean, ms: number) => {
    if (ms <= 0) return;
    if (on !== vibrating) {
      timeline.push(span);
      vibrating = on;
      span = 0;
    }
    span += ms;
  };

  for (let offset = 0; offset < patternPeriods[program.pattern]; offset += FRAME_MS) {
    const onMs = Math.round(drive(levelAt(program, now + offset)) * FRAME_MS);
    extend(true, onMs);
    extend(false, FRAME_MS - onMs);
  }

  timeline.push(span);
  return timeline;
}
