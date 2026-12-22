import type { LinkClient } from './link-client';
import { createSocketLink } from './socket-link';
import { createUnconfiguredLink } from './unconfigured-link';

const serverUrl = process.env.EXPO_PUBLIC_LINK_URL?.trim();

export const linkClient: LinkClient = serverUrl
  ? createSocketLink(serverUrl)
  : createUnconfiguredLink();
