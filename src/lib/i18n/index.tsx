import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import en from "./locales/en";
import ug from "./locales/ug";
import ja from "./locales/ja";
import tr from "./locales/tr";
import uz from "./locales/uz";
import kk from "./locales/kk";

export type Locale = "en" | "ug" | "ja" | "tr" | "uz" | "kk";
export type TranslationKey = keyof typeof en;
export type Dictionary = Record<TranslationKey, string>;

const DICTIONARIES: Record<Locale, Dictionary> = { en, ug, ja, tr, uz, kk };

export const LOCALES: Array<{
  value: Locale;
  label: string;
  nativeLabel: string;
  dir: "ltr" | "rtl";
}> = [
  { value: "en", label: "English", nativeLabel: "English", dir: "ltr" },
  { value: "ug", label: "Uyghur", nativeLabel: "ئۇيغۇرچە", dir: "rtl" },
  { value: "ja", label: "Japanese", nativeLabel: "日本語", dir: "ltr" },
  { value: "tr", label: "Turkish", nativeLabel: "Türkçe", dir: "ltr" },
  { value: "uz", label: "Uzbek", nativeLabel: "O‘zbekcha", dir: "ltr" },
  { value: "kk", label: "Kazakh", nativeLabel: "Қазақша", dir: "ltr" },
];

const STORAGE_KEY = "UyghurAI-ocr-locale";
const DEFAULT_LOCALE: Locale = "en";

function isLocale(value: string | null): value is Locale {
  return !!value && Object.prototype.hasOwnProperty.call(DICTIONARIES, value);
}

type I18nContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  dir: "ltr" | "rtl";
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (isLocale(stored)) setLocaleState(stored);
    } catch {
      /* ignore */
    }
  }, []);

  const dir = LOCALES.find((l) => l.value === locale)?.dir ?? "ltr";

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    document.documentElement.classList.toggle("alkatip-basma", locale === "ug");
  }, [locale, dir]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  };

  const t = useMemo(() => {
    const dict = DICTIONARIES[locale];
    return (key: TranslationKey, vars?: Record<string, string | number>) => {
      let str: string = dict[key] ?? DICTIONARIES.en[key] ?? String(key);
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          str = str.replace(`{${k}}`, String(v));
        }
      }
      return str;
    };
  }, [locale]);

  const value = useMemo(() => ({ locale, setLocale, dir, t }), [locale, dir, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within an I18nProvider");
  return ctx;
}
