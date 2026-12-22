import type { Unsubscribe } from '@/lib/emitter';

import type { PeerMessage, Profile, ServerFailure } from './protocol';

export type LinkMode = 'live' | 'unconfigured';

export type LinkFailure =
  ServerFailure | 'unreachable' | 'connection-lost' | 'partner-left' | 'not-configured';

export type LinkEvent =
  | { type: 'partner-joined'; partner: Profile }
  | { type: 'partner-left' }
  | { type: 'message'; message: PeerMessage }
  | { type: 'closed' };

export interface LinkClient {
  readonly mode: LinkMode;
  host(profile: Profile): Promise<string>;
  join(code: string, profile: Profile): Promise<Profile>;
  send(message: PeerMessage): void;
  leave(): void;
  subscribe(listener: (event: LinkEvent) => void): Unsubscribe;
}

export class LinkError extends Error {
  readonly failure: LinkFailure;

  constructor(failure: LinkFailure) {
    super(failure);
    this.name = 'LinkError';
    this.failure = failure;
  }
}

export function failureOf(error: unknown): LinkFailure {
  return error instanceof LinkError ? error.failure : 'unreachable';
}
