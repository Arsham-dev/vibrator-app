import { patternIds, patternPeriods, type PatternId } from '../patterns';
import { buildWaveform } from '../waveform';

const origin = 0;

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const vibratingTime = (pattern: PatternId, intensity: number) =>
  sum(buildWaveform({ pattern, intensity, origin }, origin).filter((_, index) => index % 2 === 1));

describe('buildWaveform', () => {
  it('vibrates continuously for a full steady signal', () => {
    expect(buildWaveform({ pattern: 'steady', intensity: 100, origin }, origin)).toEqual([
      0,
      patternPeriods.steady,
    ]);
  });

  it('stays silent at zero intensity', () => {
    expect(buildWaveform({ pattern: 'wave', intensity: 0, origin }, origin)).toEqual([
      patternPeriods.wave,
    ]);
  });

  it.each(patternIds)('covers exactly one %s period with valid segments', (pattern) => {
    const waveform = buildWaveform({ pattern, intensity: 65, origin }, origin);
    expect(sum(waveform)).toBe(patternPeriods[pattern]);
    expect(waveform.every((segment) => segment >= 0)).toBe(true);
  });

  it('vibrates longer as intensity rises', () => {
    expect(vibratingTime('steady', 20)).toBeLessThan(vibratingTime('steady', 50));
    expect(vibratingTime('steady', 50)).toBeLessThan(vibratingTime('steady', 90));
  });

  it('keeps a gentle setting perceptible', () => {
    expect(vibratingTime('steady', 1)).toBeGreaterThan(0);
  });
});
