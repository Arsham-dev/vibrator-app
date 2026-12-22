import { createHapticDriver } from '@/haptics';
import { linkClient } from '@/link/client';
import type { PeerMessage } from '@/link/protocol';

import { usePlayback } from '../playback-store';

jest.mock('@/link/client', () => ({ linkClient: { send: jest.fn() } }));

jest.mock('@/haptics', () => {
  const driver = { play: jest.fn(), stop: jest.fn() };
  return { createHapticDriver: () => driver };
});

const driver = createHapticDriver();
const send = jest.mocked(linkClient.send);

const start = (id = 'a1', durationMs = 10_000): PeerMessage => ({
  type: 'playback.start',
  playback: { id, pattern: 'wave', intensity: 50, durationMs },
});

describe('usePlayback', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    usePlayback.getState().reset();
    jest.clearAllMocks();
  });

  afterEach(() => jest.useRealTimers());

  it('plays an incoming vibration and completes it on time', () => {
    usePlayback.getState().receive(start());

    expect(driver.play).toHaveBeenCalledWith(
      expect.objectContaining({ pattern: 'wave', intensity: 50 }),
    );
    expect(usePlayback.getState().playback).toMatchObject({ id: 'a1', pattern: 'wave' });

    jest.advanceTimersByTime(10_000);

    expect(driver.stop).toHaveBeenCalled();
    expect(usePlayback.getState().playback).toBeNull();
    expect(send).toHaveBeenCalledWith({ type: 'playback.ended', id: 'a1', reason: 'completed' });
  });

  it('follows live changes and keeps the rhythm in phase', () => {
    usePlayback.getState().receive(start());
    const origin = usePlayback.getState().playback?.startedAt;

    jest.advanceTimersByTime(2_000);
    usePlayback
      .getState()
      .receive({ type: 'playback.update', id: 'a1', pattern: 'pulse', intensity: 90 });

    expect(driver.play).toHaveBeenLastCalledWith({ pattern: 'pulse', intensity: 90, origin });
  });

  it('ignores changes meant for another session', () => {
    usePlayback.getState().receive(start());
    jest.clearAllMocks();

    usePlayback
      .getState()
      .receive({ type: 'playback.update', id: 'other', pattern: 'pulse', intensity: 90 });

    expect(driver.play).not.toHaveBeenCalled();
    expect(usePlayback.getState().playback?.intensity).toBe(50);
  });

  it('stops quietly when the controller stops', () => {
    usePlayback.getState().receive(start());
    usePlayback.getState().receive({ type: 'playback.stop', id: 'a1' });
    jest.advanceTimersByTime(20_000);

    expect(usePlayback.getState().playback).toBeNull();
    expect(send).not.toHaveBeenCalled();
  });

  it('lets the receiver stop at any moment and tells the partner', () => {
    usePlayback.getState().receive(start());
    usePlayback.getState().stop();

    expect(driver.stop).toHaveBeenCalled();
    expect(send).toHaveBeenCalledWith({ type: 'playback.ended', id: 'a1', reason: 'stopped' });
  });

  it('reports interruptions to the partner', () => {
    usePlayback.getState().receive(start());
    usePlayback.getState().interrupt();

    expect(send).toHaveBeenCalledWith({ type: 'playback.ended', id: 'a1', reason: 'interrupted' });
  });

  it('replaces a running vibration with a new one', () => {
    usePlayback.getState().receive(start('a1', 10_000));
    usePlayback.getState().receive(start('b2', 3_000));
    jest.advanceTimersByTime(10_000);

    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith({ type: 'playback.ended', id: 'b2', reason: 'completed' });
  });
});
