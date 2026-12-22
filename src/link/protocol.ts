import { z } from 'zod';

import { patternIds } from '@/haptics/patterns';

export const CODE_LENGTH = 6;
export const NAME_MAX_LENGTH = 24;
export const MAX_DURATION_MS = 10 * 60 * 1000;

export type Role = 'controller' | 'receiver';

export const endReasons = ['completed', 'stopped', 'interrupted'] as const;
export const serverFailures = ['room-not-found', 'room-full', 'invalid-request'] as const;

const codePattern = new RegExp(`^\\d{${CODE_LENGTH}}$`);

const codeSchema = z.string().regex(codePattern);
const idSchema = z.string().min(1).max(64);
const patternSchema = z.enum(patternIds);
const intensitySchema = z.number().int().min(0).max(100);
const profileSchema = z.object({ name: z.string().max(NAME_MAX_LENGTH * 2) });

export const peerMessageSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('playback.start'),
    playback: z.object({
      id: idSchema,
      pattern: patternSchema,
      intensity: intensitySchema,
      durationMs: z.number().int().positive().max(MAX_DURATION_MS),
    }),
  }),
  z.object({
    type: z.literal('playback.update'),
    id: idSchema,
    pattern: patternSchema,
    intensity: intensitySchema,
  }),
  z.object({
    type: z.literal('playback.stop'),
    id: idSchema,
  }),
  z.object({
    type: z.literal('playback.ended'),
    id: idSchema,
    reason: z.enum(endReasons),
  }),
]);

export const serverMessageSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('hosted'), code: codeSchema }),
  z.object({ type: z.literal('joined'), partner: profileSchema }),
  z.object({ type: z.literal('partner-joined'), partner: profileSchema }),
  z.object({ type: z.literal('partner-left') }),
  z.object({ type: z.literal('relay'), message: peerMessageSchema }),
  z.object({ type: z.literal('error'), reason: z.enum(serverFailures) }),
]);

export type Profile = z.infer<typeof profileSchema>;
export type PeerMessage = z.infer<typeof peerMessageSchema>;
export type PlaybackRequest = Extract<PeerMessage, { type: 'playback.start' }>['playback'];
export type EndReason = (typeof endReasons)[number];
export type ServerMessage = z.infer<typeof serverMessageSchema>;
export type ServerFailure = (typeof serverFailures)[number];

export type ClientMessage =
  | { type: 'host'; profile: Profile }
  | { type: 'join'; code: string; profile: Profile }
  | { type: 'leave' }
  | { type: 'relay'; message: PeerMessage };

export function isPairingCode(value: string): boolean {
  return codePattern.test(value);
}

export function parseServerMessage(data: unknown): ServerMessage | null {
  if (typeof data !== 'string') return null;
  try {
    const result = serverMessageSchema.safeParse(JSON.parse(data));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
