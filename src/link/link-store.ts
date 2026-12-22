import { create } from 'zustand';

import { linkClient } from './client';
import { failureOf, type LinkEvent, type LinkFailure } from './link-client';
import type { Profile, Role } from './protocol';

export type LinkState =
  | { phase: 'idle' }
  | { phase: 'connecting'; role: Role }
  | { phase: 'hosting'; role: 'receiver'; code: string }
  | { phase: 'paired'; role: Role; code: string; partner: Profile }
  | { phase: 'failed'; role: Role; failure: LinkFailure };

interface LinkStore {
  state: LinkState;
  host(profile: Profile): Promise<void>;
  join(code: string, profile: Profile): Promise<void>;
  leave(): void;
}

export const useLink = create<LinkStore>()((set, get) => {
  let attempt = 0;

  const transition = (event: LinkEvent): LinkState | null => {
    const { state } = get();
    switch (event.type) {
      case 'partner-joined':
        return state.phase === 'hosting'
          ? { phase: 'paired', role: 'receiver', code: state.code, partner: event.partner }
          : null;
      case 'partner-left':
        if (state.phase !== 'paired') return null;
        return state.role === 'receiver'
          ? { phase: 'hosting', role: 'receiver', code: state.code }
          : { phase: 'failed', role: 'controller', failure: 'partner-left' };
      case 'closed':
        return state.phase === 'hosting' || state.phase === 'paired'
          ? { phase: 'failed', role: state.role, failure: 'connection-lost' }
          : null;
      case 'message':
        return null;
    }
  };

  linkClient.subscribe((event) => {
    const next = transition(event);
    if (next) set({ state: next });
  });

  const connect = async (role: Role, task: () => Promise<LinkState>) => {
    const current = ++attempt;
    set({ state: { phase: 'connecting', role } });
    try {
      const next = await task();
      if (current === attempt) set({ state: next });
    } catch (error) {
      if (current === attempt) set({ state: { phase: 'failed', role, failure: failureOf(error) } });
    }
  };

  return {
    state: { phase: 'idle' },
    host: (profile) =>
      connect('receiver', async () => ({
        phase: 'hosting',
        role: 'receiver',
        code: await linkClient.host(profile),
      })),
    join: (code, profile) =>
      connect('controller', async () => ({
        phase: 'paired',
        role: 'controller',
        code,
        partner: await linkClient.join(code, profile),
      })),
    leave: () => {
      attempt += 1;
      linkClient.leave();
      set({ state: { phase: 'idle' } });
    },
  };
});
