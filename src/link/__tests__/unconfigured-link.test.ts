import { LinkError, type LinkEvent } from '../link-client';
import { createUnconfiguredLink } from '../unconfigured-link';

const profile = { name: 'Sam' };

describe('createUnconfiguredLink', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('refuses to host or join instead of pairing with anyone', async () => {
    const link = createUnconfiguredLink();
    const events: LinkEvent[] = [];
    link.subscribe((event) => events.push(event));

    await expect(link.host(profile)).rejects.toEqual(new LinkError('not-configured'));
    await expect(link.join('123456', profile)).rejects.toEqual(new LinkError('not-configured'));

    await jest.advanceTimersByTimeAsync(60_000);
    expect(events).toEqual([]);
  });
});
