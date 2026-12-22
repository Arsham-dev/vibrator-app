import { useEffect } from 'react';
import { useFrameCallback, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { levelAt, type Program } from './program';

const SMOOTHING = 0.22;

export function usePatternLevel(program: Program | null): SharedValue<number> {
  const source = useSharedValue<Program | null>(program);
  const level = useSharedValue(0);

  useEffect(() => {
    source.set(program);
  }, [program, source]);

  useFrameCallback(() => {
    const current = source.get();
    const target = current ? levelAt(current, Date.now()) : 0;
    level.set(level.get() + (target - level.get()) * SMOOTHING);
  });

  return level;
}
