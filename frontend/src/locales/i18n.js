import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import EN_US from './en-US.json';
import EN_CA from './en-CA.json';
import FR_CA from './fr-CA.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      'en-US': { translation: EN_US },
      'en-CA': { translation: EN_CA },
      'fr-CA': { translation: FR_CA },
    },
    fallbackLng: 'en-US',
    supportedLngs: ['en-US', 'en-CA', 'fr-CA'],
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
