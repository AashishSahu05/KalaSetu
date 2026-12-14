"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Dictionary, getDictionary, Locale } from "@/lib/i18n";

interface LanguageContextValue {
  locale: Locale;
  setLocale: (lang: Locale) => void;
  t: Dictionary;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  setLocale: () => {},
  t: getDictionary("en"),
});

export function LanguageProvider({
  initialLocale = "en",
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    const saved = window.localStorage.getItem("kalasetu_locale");
    if (saved === "hi" || saved === "en") {
      setLocaleState(saved);
    }
  }, []);

  const setLocale = (lang: Locale) => {
    setLocaleState(lang);
    window.localStorage.setItem("kalasetu_locale", lang);
    document.cookie = `kalasetu_locale=${lang}; path=/; max-age=31536000; SameSite=Lax`;
  };

  return (
    <LanguageContext.Provider
      value={{
        locale,
        setLocale,
        t: getDictionary(locale),
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
