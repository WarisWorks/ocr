import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import en from "./locales/en";
import ug from "./locales/ug";
import ja from "./locales/ja";
import tr from "./locales/tr";
import uz from "./locales/uz";
import kk from "./locales/kk";
import ar from "./locales/ar";
import zh from "./locales/zh";
import ko from "./locales/ko";
import ru from "./locales/ru";
import es from "./locales/es";
import fr from "./locales/fr";
import de from "./locales/de";

export type Locale =
  "en" | "ug" | "ja" | "tr" | "uz" | "kk" | "ar" | "zh" | "ko" | "ru" | "es" | "fr" | "de";

export type TranslationKey = keyof typeof en;
export type Dictionary = Record<TranslationKey, string>;

const DICTIONARIES: Record<Locale, Dictionary> = {
  en,
  ug,
  ja,
  tr,
  uz,
  kk,
  ar,
  zh,
  ko,
  ru,
  es,
  fr,
  de,
};

export type LocaleMeta = {
  value: Locale;
  /** English name, used for searching the language list. */
  label: string;
  /** Endonym — how speakers write the language themselves. */
  nativeLabel: string;
  dir: "ltr" | "rtl";
  /** BCP-47 tag handed to the Web Speech API for read-aloud. */
  speech: string;
};

export const LOCALES: LocaleMeta[] = [
  { value: "en", label: "English", nativeLabel: "English", dir: "ltr", speech: "en-US" },
  { value: "ug", label: "Uyghur", nativeLabel: "ئۇيغۇرچە", dir: "rtl", speech: "ug-CN" },
  { value: "ar", label: "Arabic", nativeLabel: "العربية", dir: "rtl", speech: "ar-SA" },
  { value: "ja", label: "Japanese", nativeLabel: "日本語", dir: "ltr", speech: "ja-JP" },
  { value: "ko", label: "Korean", nativeLabel: "한국어", dir: "ltr", speech: "ko-KR" },
  { value: "zh", label: "Chinese", nativeLabel: "中文", dir: "ltr", speech: "zh-CN" },
  { value: "tr", label: "Turkish", nativeLabel: "Türkçe", dir: "ltr", speech: "tr-TR" },
  { value: "uz", label: "Uzbek", nativeLabel: "O‘zbekcha", dir: "ltr", speech: "uz-UZ" },
  { value: "kk", label: "Kazakh", nativeLabel: "Қазақша", dir: "ltr", speech: "kk-KZ" },
  { value: "ru", label: "Russian", nativeLabel: "Русский", dir: "ltr", speech: "ru-RU" },
  { value: "es", label: "Spanish", nativeLabel: "Español", dir: "ltr", speech: "es-ES" },
  { value: "fr", label: "French", nativeLabel: "Français", dir: "ltr", speech: "fr-FR" },
  { value: "de", label: "German", nativeLabel: "Deutsch", dir: "ltr", speech: "de-DE" },
];

const STORAGE_KEY = "UyghurAI-ocr-locale";
const DEFAULT_LOCALE: Locale = "en";

function isLocale(value: string | null): value is Locale {
  return !!value && Object.prototype.hasOwnProperty.call(DICTIONARIES, value);
}

/** First supported locale among the browser's preferred languages, if any. */
function detectBrowserLocale(): Locale | null {
  if (typeof navigator === "undefined") return null;
  const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of preferred) {
    const base = tag?.split("-")[0]?.toLowerCase();
    if (isLocale(base)) return base;
  }
  return null;
}

type I18nContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  dir: "ltr" | "rtl";
  meta: LocaleMeta;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  // Runs after hydration so the server-rendered markup stays deterministic:
  // a stored choice always wins, otherwise fall back to the browser's languages.
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (isLocale(stored)) {
        setLocaleState(stored);
        return;
      }
    } catch {
      /* ignore */
    }
    const detected = detectBrowserLocale();
    if (detected) setLocaleState(detected);
  }, []);

  const meta = LOCALES.find((l) => l.value === locale) ?? LOCALES[0];
  const dir = meta.dir;

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    // ALKATIP Basma is the canonical Uyghur face — other RTL locales (Arabic)
    // keep the default stack.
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

  const value = useMemo(() => ({ locale, setLocale, dir, meta, t }), [locale, dir, meta, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within an I18nProvider");
  return ctx;
}
