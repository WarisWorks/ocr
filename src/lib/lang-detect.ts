import { francAll } from "franc";

const SUPPORTED_LANGUAGES: Record<string, string> = {
  eng: "English",
  spa: "Spanish",
  fra: "French",
  deu: "German",
  ita: "Italian",
  por: "Portuguese",
  nld: "Dutch",
  arb: "Arabic",
  cmn: "Chinese",
  jpn: "Japanese",
  kor: "Korean",
  rus: "Russian",
  hin: "Hindi",
  tur: "Turkish",
  uzn: "Uzbek",
  kaz: "Kazakh",
  uig: "Uyghur",
};

export type DetectedLanguage = {
  code: string;
  name: string;
  confidence: number;
};

export function detectLanguage(text: string): DetectedLanguage | null {
  const sample = text.trim();
  if (sample.length < 8) return null;

  const ranked = francAll(sample, { only: Object.keys(SUPPORTED_LANGUAGES), minLength: 8 });
  const [code, score] = ranked[0] ?? [];
  if (!code || code === "und" || !(code in SUPPORTED_LANGUAGES)) return null;

  return {
    code,
    name: SUPPORTED_LANGUAGES[code],
    confidence: Math.min(99, Math.max(1, Math.round(score * 100))),
  };
}

/** ISO 639-3 (what franc returns) → BCP-47, for the Web Speech API. */
const SPEECH_TAGS: Record<string, string> = {
  eng: "en-US",
  spa: "es-ES",
  fra: "fr-FR",
  deu: "de-DE",
  ita: "it-IT",
  por: "pt-PT",
  nld: "nl-NL",
  arb: "ar-SA",
  cmn: "zh-CN",
  jpn: "ja-JP",
  kor: "ko-KR",
  rus: "ru-RU",
  hin: "hi-IN",
  tur: "tr-TR",
  uzn: "uz-UZ",
  kaz: "kk-KZ",
  uig: "ug-CN",
};

export function speechTagFor(code: string | undefined, fallback: string): string {
  return (code && SPEECH_TAGS[code]) || fallback;
}
