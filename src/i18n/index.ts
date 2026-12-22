import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { detectLanguage, fallbackLanguage, languages, type LanguageCode } from './languages';

const resources = Object.fromEntries(
  Object.entries(languages).map(([code, { translation }]) => [code, { translation }]),
);

export const i18n = createInstance();

void i18n.use(initReactI18next).init({
  resources,
  lng: detectLanguage(),
  fallbackLng: fallbackLanguage,
  initAsync: false,
  interpolation: { escapeValue: false },
});

export function applyLanguage(language: LanguageCode): void {
  if (i18n.language !== language) void i18n.changeLanguage(language);
}

export {
  detectLanguage,
  fallbackLanguage,
  isLanguageCode,
  languageCodes,
  languages,
  type LanguageCode,
} from './languages';
