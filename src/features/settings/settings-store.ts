import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { z } from 'zod';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { applyLanguage, detectLanguage, isLanguageCode, type LanguageCode } from '@/i18n';
import { NAME_MAX_LENGTH } from '@/link/protocol';

interface SettingsStore {
  displayName: string;
  language: LanguageCode;
  setDisplayName(displayName: string): void;
  setLanguage(language: LanguageCode): void;
}

const storedSettingsSchema = z
  .object({
    displayName: z.string().max(NAME_MAX_LENGTH),
    language: z.custom<LanguageCode>(isLanguageCode),
  })
  .partial();

export const useSettings = create<SettingsStore>()(
  persist(
    (set) => ({
      displayName: '',
      language: detectLanguage(),
      setDisplayName: (displayName) => set({ displayName: displayName.slice(0, NAME_MAX_LENGTH) }),
      setLanguage: (language) => {
        applyLanguage(language);
        set({ language });
      },
    }),
    {
      name: 'settings',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ displayName, language }) => ({ displayName, language }),
      merge: (persisted, current) => {
        const stored = storedSettingsSchema.safeParse(persisted);
        return stored.success ? { ...current, ...stored.data } : current;
      },
      onRehydrateStorage: () => (state) => {
        if (state) applyLanguage(state.language);
      },
    },
  ),
);

export function useSettingsHydrated(): boolean {
  return useSyncExternalStore(
    useSettings.persist.onFinishHydration,
    useSettings.persist.hasHydrated,
  );
}
