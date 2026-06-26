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
