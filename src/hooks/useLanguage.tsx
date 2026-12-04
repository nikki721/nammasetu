import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { languages, translations, type TranslationKey } from '../data/translations';
import { storage } from '../services/storage';
import type { Language } from '../types';

interface LanguageValue {
  language: Language;
  setLanguage: (language: Language) => void;
  /** Look up a UI string in the current language. */
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageValue | null>(null);

function initialLanguage(): Language {
  const saved = storage.get<Language>('language');
  return saved && languages.includes(saved) ? saved : 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(initialLanguage);

  // Keep <html lang> accurate for screen readers and font selection.
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    storage.set('language', next);
    setLanguageState(next);
  }, []);

  const t = useCallback((key: TranslationKey) => translations[language][key] ?? translations.en[key], [language]);

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside <LanguageProvider>');
  return ctx;
}
