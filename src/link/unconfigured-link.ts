import { LinkError, type LinkClient } from './link-client';

/**
 * Stands in when the app was built without `EXPO_PUBLIC_LINK_URL`. It never
 * connects to anyone: hosting and joining fail straight away, so the screen
 * shows the problem instead of pairing with a partner who isn't there.
 */
export function createUnconfiguredLink(): LinkClient {
  const refuse = () => Promise.reject(new LinkError('not-configured'));

  return {
    mode: 'unconfigured',
    host: refuse,
    join: refuse,
    send: () => undefined,
    leave: () => undefined,
    subscribe: () => () => undefined,
  };
}
