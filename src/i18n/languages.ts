import { getLocales } from 'expo-localization';

import en from './locales/en.json';

export type Translation = typeof en;

interface LanguageDefinition {
  name: string;
  translation: Translation;
}

export const languages = {
  en: { name: 'English', translation: en },
} satisfies Record<string, LanguageDefinition>;

export type LanguageCode = keyof typeof languages;

export const fallbackLanguage: LanguageCode = 'en';

export const languageCodes = Object.keys(languages) as LanguageCode[];

export function isLanguageCode(value: unknown): value is LanguageCode {
  return languageCodes.some((code) => code === value);
}

export function detectLanguage(): LanguageCode {
  return (
    getLocales()
      .map((locale) => locale.languageCode)
      .find(isLanguageCode) ?? fallbackLanguage
  );
}
