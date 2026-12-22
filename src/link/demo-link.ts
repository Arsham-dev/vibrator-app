import type { PatternId } from '@/haptics/patterns';
import { createEmitter } from '@/lib/emitter';
import { createId } from '@/lib/id';
import { createTimerGroup, delay, type Cancel } from '@/lib/timers';

import type { LinkClient, LinkEvent } from './link-client';
import { CODE_LENGTH, type PeerMessage, type Profile, type Role } from './protocol';

export const demoPartner: Profile = { name: 'Luna' };

export const demoTiming = {
  host: 700,
  join: 1100,
  arrival: 2600,
  firstScene: 2400,
} as const;

interface Scene {
  pattern: PatternId;
  intensity: number;
  peak: number;
  durationMs: number;
  restMs: number;
}

const scenes: Scene[] = [
  { pattern: 'wave', intensity: 45, peak: 80, durationMs: 9000, restMs: 3000 },
  { pattern: 'heartbeat', intensity: 60, peak: 90, durationMs: 7000, restMs: 3500 },
  { pattern: 'tease', intensity: 50, peak: 75, durationMs: 8000, restMs: 3000 },
  { pattern: 'surge', intensity: 70, peak: 100, durationMs: 10000, restMs: 5000 },
];

export function createDemoLink(): LinkClient {
  const events = createEmitter<LinkEvent>();
  const timers = createTimerGroup();
  let session = 0;
  let role: Role | null = null;
  let cancelEnding: Cancel | undefined;

  const deliver = (message: PeerMessage) => events.emit({ type: 'message', message });

  const begin = (next: Role | null) => {
    session += 1;
    timers.clear();
    cancelEnding = undefined;
    role = next;
    return session;
  };

  const performScene = (index: number) => {
    const scene = scenes[index % scenes.length];
    if (!scene) return;
    const id = createId();
    const { pattern, intensity, peak, durationMs, restMs } = scene;
    deliver({ type: 'playback.start', playback: { id, pattern, intensity, durationMs } });
    timers.after(durationMs / 2, () =>
      deliver({ type: 'playback.update', id, pattern, intensity: peak }),
    );
    timers.after(durationMs + restMs, () => performScene(index + 1));
  };

  const respondAsReceiver = (message: PeerMessage) => {
    switch (message.type) {
      case 'playback.start': {
        const { id, durationMs } = message.playback;
        cancelEnding?.();
        cancelEnding = timers.after(durationMs, () =>
          deliver({ type: 'playback.ended', id, reason: 'completed' }),
        );
        return;
      }
      case 'playback.stop':
        cancelEnding?.();
        cancelEnding = undefined;
        return;
      default:
        return;
    }
  };

  return {
    mode: 'demo',
    async host() {
      const current = begin('receiver');
      await delay(demoTiming.host);
      if (current === session) {
        timers.after(demoTiming.arrival, () => {
          events.emit({ type: 'partner-joined', partner: demoPartner });
          timers.after(demoTiming.firstScene, () => performScene(0));
        });
      }
      return randomCode();
    },
    async join() {
      begin('controller');
      await delay(demoTiming.join);
      return demoPartner;
    },
    send(message) {
      if (role === 'controller') respondAsReceiver(message);
    },
    leave() {
      begin(null);
    },
    subscribe: events.subscribe,
  };
}

function randomCode(): string {
  return Array.from({ length: CODE_LENGTH }, () => Math.floor(Math.random() * 10)).join('');
}
