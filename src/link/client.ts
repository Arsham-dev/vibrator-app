import { createDemoLink } from './demo-link';
import type { LinkClient } from './link-client';
import { createSocketLink } from './socket-link';

const serverUrl = process.env.EXPO_PUBLIC_LINK_URL;

export const linkClient: LinkClient = serverUrl ? createSocketLink(serverUrl) : createDemoLink();
