import { create } from 'zustand';

import { createHapticDriver } from '@/haptics';
import type { PatternId } from '@/haptics/patterns';
import { linkClient } from '@/link/client';
import type { EndReason, PeerMessage, PlaybackRequest } from '@/link/protocol';

export interface Playback {
  id: string;
  pattern: PatternId;
  intensity: number;
  startedAt: number;
  endsAt: number;
}

interface PlaybackStore {
  playback: Playback | null;
  receive(message: PeerMessage): void;
  stop(): void;
  interrupt(): void;
  reset(): void;
}

export const usePlayback = create<PlaybackStore>()((set, get) => {
  const driver = createHapticDriver();
  let endTimer: ReturnType<typeof setTimeout> | undefined;

  const halt = () => {
    clearTimeout(endTimer);
    driver.stop();
    set({ playback: null });
  };

  const end = (reason: EndReason) => {
    const { playback } = get();
    if (!playback) return;
    halt();
    linkClient.send({ type: 'playback.ended', id: playback.id, reason });
  };

  const start = ({ id, pattern, intensity, durationMs }: PlaybackRequest) => {
    clearTimeout(endTimer);
    const startedAt = Date.now();
    set({ playback: { id, pattern, intensity, startedAt, endsAt: startedAt + durationMs } });
    driver.play({ pattern, intensity, origin: startedAt });
    endTimer = setTimeout(() => end('completed'), durationMs);
  };

  const update = (id: string, pattern: PatternId, intensity: number) => {
    const { playback } = get();
    if (playback?.id !== id) return;
    set({ playback: { ...playback, pattern, intensity } });
    driver.play({ pattern, intensity, origin: playback.startedAt });
  };

  return {
    playback: null,
    receive: (message) => {
      switch (message.type) {
        case 'playback.start':
          start(message.playback);
          return;
        case 'playback.update':
          update(message.id, message.pattern, message.intensity);
          return;
        case 'playback.stop':
          if (get().playback?.id === message.id) halt();
          return;
        case 'playback.ended':
          return;
      }
    },
    stop: () => end('stopped'),
    interrupt: () => end('interrupted'),
    reset: halt,
  };
});
