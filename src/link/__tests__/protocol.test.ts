import { isPairingCode, MAX_DURATION_MS, parseServerMessage } from '../protocol';

const relayStart = (playback: Record<string, unknown>) =>
  JSON.stringify({
    type: 'relay',
    message: {
      type: 'playback.start',
      playback: { id: 'a1', pattern: 'wave', intensity: 80, durationMs: 30_000, ...playback },
    },
  });

describe('parseServerMessage', () => {
  it('accepts a well-formed relayed vibration', () => {
    const raw = relayStart({});
    expect(parseServerMessage(raw)).toEqual(JSON.parse(raw));
  });

  it('accepts pairing replies', () => {
    expect(parseServerMessage(JSON.stringify({ type: 'hosted', code: '482913' }))).toEqual({
      type: 'hosted',
      code: '482913',
    });
    expect(parseServerMessage(JSON.stringify({ type: 'error', reason: 'room-full' }))).toEqual({
      type: 'error',
      reason: 'room-full',
    });
  });

  it.each([
    ['malformed JSON', '{'],
    ['non-text frames', 42],
    ['unknown message types', JSON.stringify({ type: 'surprise' })],
    ['intensities above 100', relayStart({ intensity: 140 })],
    ['fractional intensities', relayStart({ intensity: 33.5 })],
    ['durations beyond the limit', relayStart({ durationMs: MAX_DURATION_MS + 1 })],
    ['unknown patterns', relayStart({ pattern: 'earthquake' })],
    ['malformed pairing codes', JSON.stringify({ type: 'hosted', code: '12ab' })],
  ])('rejects %s', (_, raw) => {
    expect(parseServerMessage(raw)).toBeNull();
  });
});

describe('isPairingCode', () => {
  it('accepts exactly six digits', () => {
    expect(isPairingCode('123456')).toBe(true);
    expect(isPairingCode('12345')).toBe(false);
    expect(isPairingCode('1234567')).toBe(false);
    expect(isPairingCode('12a456')).toBe(false);
  });
});
