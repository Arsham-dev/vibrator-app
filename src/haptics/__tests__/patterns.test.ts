import { envelope, patternIds, patternPeriods } from '../patterns';

describe('envelope', () => {
  it.each(patternIds)('keeps %s between silence and full strength', (pattern) => {
    for (let elapsed = 0; elapsed < patternPeriods[pattern] * 2; elapsed += 17) {
      const level = envelope(pattern, elapsed);
      expect(level).toBeGreaterThanOrEqual(0);
      expect(level).toBeLessThanOrEqual(1);
    }
  });

  it.each(patternIds)('repeats %s every period', (pattern) => {
    const period = patternPeriods[pattern];
    expect(envelope(pattern, 123 + period)).toBeCloseTo(envelope(pattern, 123));
  });

  it('holds a steady pattern at full strength', () => {
    expect(envelope('steady', 0)).toBe(1);
    expect(envelope('steady', 987)).toBe(1);
  });
});
