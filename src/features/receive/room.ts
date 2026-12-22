import { useSettings } from '@/features/settings/settings-store';
import { useLink } from '@/link';

import { usePlayback } from './playback-store';

export function openRoom(): void {
  void useLink.getState().host({ name: useSettings.getState().displayName });
}

export function closeRoom(): void {
  usePlayback.getState().reset();
  useLink.getState().leave();
}
