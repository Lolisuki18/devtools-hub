"use client";

import * as React from "react";

import {
  dictionaries,
  type Dictionary,
  type Language,
} from "@/lib/i18n/translations";

const STORAGE_KEY = "devtools-hub-language";

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  dict: Dictionary;
}

const LanguageContext = React.createContext<LanguageContextValue | null>(null);

export function useLanguage() {
  const context = React.useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = React.useState<Language>("vi");

  React.useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "vi" || stored === "en") {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- reads localStorage, unavailable during SSR
        setLanguageState(stored);
      }
    } catch {
      // localStorage unavailable (private browsing, etc.) - fall back to default
    }
  }, []);

  React.useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = React.useCallback((next: Language) => {
    setLanguageState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore write failures
    }
  }, []);

  const value = React.useMemo(
    () => ({ language, setLanguage, dict: dictionaries[language] }),
    [language, setLanguage],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
