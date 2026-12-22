import { Platform } from 'react-native';

import { createImpactDriver } from './impact-driver';
import type { HapticDriver } from './program';
import { createWaveformDriver } from './waveform-driver';

export function createHapticDriver(): HapticDriver {
  return Platform.OS === 'ios' ? createImpactDriver() : createWaveformDriver();
}

export { envelope, patternIds, patternPeriods, type PatternId } from './patterns';
export { levelAt, type HapticDriver, type Program } from './program';
export { usePatternLevel } from './use-pattern-level';
