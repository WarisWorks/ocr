/** Languages offered for OCR, and as targets for the translate action. */
export const OCR_LANGUAGES: Array<{ value: string; label: string }> = [
  { value: "auto", label: "Auto-detect" },
  { value: "en", label: "English" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "it", label: "Italian" },
  { value: "pt", label: "Portuguese" },
  { value: "nl", label: "Dutch" },
  { value: "ar", label: "Arabic" },
  { value: "zh", label: "Chinese" },
  { value: "ja", label: "Japanese" },
  { value: "ko", label: "Korean" },
  { value: "ru", label: "Russian" },
  { value: "hi", label: "Hindi" },
  { value: "tr", label: "Turkish" },
  { value: "uz", label: "Uzbek" },
  { value: "kk", label: "Kazakh" },
  { value: "ug", label: "Uyghur" },
];

/** Translation targets: every OCR language except auto-detect. */
export const TRANSLATION_TARGETS = OCR_LANGUAGES.filter((l) => l.value !== "auto");

/** English name for a UI locale or OCR language code. */
export function languageName(code: string | undefined): string | undefined {
  return OCR_LANGUAGES.find((l) => l.value === code)?.label;
}
