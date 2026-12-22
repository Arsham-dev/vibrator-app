import { Vibration } from 'react-native';

import type { HapticDriver } from './program';
import { buildWaveform } from './waveform';

export function createWaveformDriver(): HapticDriver {
  return {
    play(program) {
      if (program.intensity <= 0) {
        Vibration.cancel();
        return;
      }
      Vibration.vibrate(buildWaveform(program, Date.now()), true);
    },
    stop() {
      Vibration.cancel();
    },
  };
}
