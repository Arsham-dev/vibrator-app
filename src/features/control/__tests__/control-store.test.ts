import { linkClient } from '@/link/client';

import { useControl } from '../control-store';

jest.mock('@/link/client', () => ({ linkClient: { send: jest.fn() } }));

const send = jest.mocked(linkClient.send);

function activeSessionId(): string {
  const { session } = useControl.getState();
  if (!session) throw new Error('Expected an active session');
  return session.id;
}

describe('useControl', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    useControl.getState().reset();
    send.mockClear();
  });

  afterEach(() => jest.useRealTimers());

  it('starts a session with the chosen intensity, rhythm and duration', () => {
    const { setIntensity, setPattern, setDuration, start } = useControl.getState();
    setIntensity(72);
    setPattern('pulse');
    setDuration(15_000);
    start();

    expect(send).toHaveBeenLastCalledWith({
      type: 'playback.start',
      playback: { id: activeSessionId(), pattern: 'pulse', intensity: 72, durationMs: 15_000 },
    });
  });

  it('streams live intensity changes without flooding the link', () => {
    const { setIntensity, start } = useControl.getState();
    start();
    send.mockClear();

    [10, 20, 30, 40, 50, 60].forEach(setIntensity);
    expect(send).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(200);
    expect(send).toHaveBeenCalledTimes(2);
    expect(send).toHaveBeenLastCalledWith(
      expect.objectContaining({ type: 'playback.update', id: activeSessionId(), intensity: 60 }),
    );
  });

  it('does not stream changes while idle', () => {
    useControl.getState().setIntensity(30);
    jest.advanceTimersByTime(500);
    expect(send).not.toHaveBeenCalled();
  });

  it('stops the partner and the stream together', () => {
    const { setIntensity, start, stop } = useControl.getState();
    start();
    const id = activeSessionId();
    setIntensity(10);
    setIntensity(90);
    stop();
    jest.advanceTimersByTime(500);

    expect(send).toHaveBeenLastCalledWith({ type: 'playback.stop', id });
    expect(useControl.getState().session).toBeNull();
  });

  it('ends the session when its time runs out', () => {
    const { setDuration, start } = useControl.getState();
    setDuration(5_000);
    start();
    jest.advanceTimersByTime(5_000);

    expect(useControl.getState().session).toBeNull();
    expect(useControl.getState().notice).toBeNull();
  });

  it('tells you when your partner stops the vibration', () => {
    useControl.getState().start();
    useControl
      .getState()
      .receive({ type: 'playback.ended', id: activeSessionId(), reason: 'stopped' });

    expect(useControl.getState().session).toBeNull();
    expect(useControl.getState().notice).toBe('stopped');
  });

  it('ignores endings of earlier sessions', () => {
    useControl.getState().start();
    useControl.getState().receive({ type: 'playback.ended', id: 'stale', reason: 'stopped' });

    expect(useControl.getState().session).not.toBeNull();
    expect(useControl.getState().notice).toBeNull();
  });
});
