import { createDemoLink, demoPartner, demoTiming } from '../demo-link';
import type { LinkEvent } from '../link-client';

const profile = { name: 'Sam' };

function record(link: ReturnType<typeof createDemoLink>) {
  const events: LinkEvent[] = [];
  link.subscribe((event) => events.push(event));
  return events;
}

describe('createDemoLink', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('hosts a private room and brings in a virtual partner who starts playing', async () => {
    const link = createDemoLink();
    const events = record(link);

    const hosting = link.host(profile);
    await jest.advanceTimersByTimeAsync(demoTiming.host);
    await expect(hosting).resolves.toMatch(/^\d{6}$/);

    await jest.advanceTimersByTimeAsync(demoTiming.arrival);
    expect(events).toContainEqual({ type: 'partner-joined', partner: demoPartner });

    await jest.advanceTimersByTimeAsync(demoTiming.firstScene);
    expect(
      events.some((event) => event.type === 'message' && event.message.type === 'playback.start'),
    ).toBe(true);
  });

  it('acknowledges completed sessions while you are in control', async () => {
    const link = createDemoLink();
    const events = record(link);

    const joining = link.join('123456', profile);
    await jest.advanceTimersByTimeAsync(demoTiming.join);
    await expect(joining).resolves.toEqual(demoPartner);

    link.send({
      type: 'playback.start',
      playback: { id: 's1', pattern: 'pulse', intensity: 40, durationMs: 5_000 },
    });
    await jest.advanceTimersByTimeAsync(5_000);

    expect(events).toContainEqual({
      type: 'message',
      message: { type: 'playback.ended', id: 's1', reason: 'completed' },
    });
  });

  it('does not report a session the controller stopped', async () => {
    const link = createDemoLink();
    const events = record(link);

    const joining = link.join('123456', profile);
    await jest.advanceTimersByTimeAsync(demoTiming.join);
    await joining;

    link.send({
      type: 'playback.start',
      playback: { id: 's1', pattern: 'pulse', intensity: 40, durationMs: 5_000 },
    });
    link.send({ type: 'playback.stop', id: 's1' });
    await jest.advanceTimersByTimeAsync(10_000);

    expect(events).toEqual([]);
  });

  it('goes quiet after leaving', async () => {
    const link = createDemoLink();
    const events = record(link);

    const hosting = link.host(profile);
    await jest.advanceTimersByTimeAsync(demoTiming.host);
    await hosting;
    link.leave();
    await jest.advanceTimersByTimeAsync(60_000);

    expect(events).toEqual([]);
  });
});
