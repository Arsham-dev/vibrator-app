import * as Haptics from 'expo-haptics';

import { drive, levelAt, type HapticDriver, type Program } from './program';

const TICK_MS = 40;

export function createImpactDriver(): HapticDriver {
  let timer: ReturnType<typeof setInterval> | undefined;

  const stop = () => {
    clearInterval(timer);
    timer = undefined;
  };

  const play = (program: Program) => {
    stop();
    if (program.intensity <= 0) return;
    let charge = 0;
    timer = setInterval(() => {
      const level = levelAt(program, Date.now());
      charge += drive(level);
      if (charge < 1) return;
      charge -= 1;
      void Haptics.impactAsync(impactStyle(level));
    }, TICK_MS);
  };

  return { play, stop };
}

function impactStyle(level: number): Haptics.ImpactFeedbackStyle {
  if (level >= 0.7) return Haptics.ImpactFeedbackStyle.Heavy;
  if (level >= 0.35) return Haptics.ImpactFeedbackStyle.Medium;
  return Haptics.ImpactFeedbackStyle.Light;
}
