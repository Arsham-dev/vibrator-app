import type { LinkClient } from './link-client';
import { createSocketLink } from './socket-link';
import { createUnconfiguredLink } from './unconfigured-link';

/** Accepts the server as `https://` or `wss://` (or `http://` / `ws://`): it is the same host either way. */
export function toSocketUrl(address: string | undefined): string | null {
  const trimmed = address?.trim();
  if (!trimmed) return null;
  return trimmed.replace(/^https:\/\//i, 'wss://').replace(/^http:\/\//i, 'ws://');
}

const serverUrl = toSocketUrl(process.env.EXPO_PUBLIC_LINK_URL);

export const linkClient: LinkClient = serverUrl
  ? createSocketLink(serverUrl)
  : createUnconfiguredLink();
