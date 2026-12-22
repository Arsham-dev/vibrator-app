import type { TFunction } from 'i18next';

export const durationOptions = [5_000, 15_000, 30_000, 60_000, 180_000, 300_000] as const;

export const DEFAULT_DURATION_MS = 30_000;

export function durationLabel(durationMs: number, t: TFunction): string {
  return durationMs < 60_000
    ? t('duration.seconds', { count: durationMs / 1000 })
    : t('duration.minutes', { count: durationMs / 60_000 });
}
