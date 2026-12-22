import { create } from 'zustand';

import type { PatternId } from '@/haptics/patterns';
import { createId } from '@/lib/id';
import { createThrottle } from '@/lib/throttle';
import { linkClient } from '@/link/client';
import type { EndReason, PeerMessage } from '@/link/protocol';

import { DEFAULT_DURATION_MS } from './durations';

const UPDATE_INTERVAL_MS = 120;

export interface ControlSession {
  id: string;
  startedAt: number;
  endsAt: number;
}

export type ControlNotice = Exclude<EndReason, 'completed'>;

interface ControlStore {
  intensity: number;
  pattern: PatternId;
  durationMs: number;
  session: ControlSession | null;
  notice: ControlNotice | null;
  setIntensity(intensity: number): void;
  setPattern(pattern: PatternId): void;
  setDuration(durationMs: number): void;
  start(): void;
  stop(): void;
  receive(message: PeerMessage): void;
  dismissNotice(): void;
  reset(): void;
}

export const useControl = create<ControlStore>()((set, get) => {
  let finishTimer: ReturnType<typeof setTimeout> | undefined;

  const pushUpdate = createThrottle(() => {
    const { session, pattern, intensity } = get();
    if (session) linkClient.send({ type: 'playback.update', id: session.id, pattern, intensity });
  }, UPDATE_INTERVAL_MS);

  const finish = (notice: ControlNotice | null) => {
    clearTimeout(finishTimer);
    pushUpdate.cancel();
    set({ session: null, notice });
  };

  return {
    intensity: 60,
    pattern: 'wave',
    durationMs: DEFAULT_DURATION_MS,
    session: null,
    notice: null,
    setIntensity: (intensity) => {
      set({ intensity: Math.round(Math.min(100, Math.max(0, intensity))) });
      pushUpdate();
    },
    setPattern: (pattern) => {
      set({ pattern });
      pushUpdate();
    },
    setDuration: (durationMs) => set({ durationMs }),
    start: () => {
      const { intensity, pattern, durationMs } = get();
      const id = createId();
      const startedAt = Date.now();
      finish(null);
      set({ session: { id, startedAt, endsAt: startedAt + durationMs } });
      linkClient.send({ type: 'playback.start', playback: { id, pattern, intensity, durationMs } });
      finishTimer = setTimeout(() => finish(null), durationMs);
    },
    stop: () => {
      const { session } = get();
      if (!session) return;
      linkClient.send({ type: 'playback.stop', id: session.id });
      finish(null);
    },
    receive: (message) => {
      if (message.type !== 'playback.ended' || message.id !== get().session?.id) return;
      finish(message.reason === 'completed' ? null : message.reason);
    },
    dismissNotice: () => set({ notice: null }),
    reset: () => finish(null),
  };
});
