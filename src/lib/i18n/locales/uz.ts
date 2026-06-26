import type en from "./en";

const uz: Record<keyof typeof en, string> = {
  appBadge: "Sun'iy intellektga asoslangan OCR",
  title: "Har qanday narsadan matn ajratib oling",
  subtitle: "Rasm yoki PDF tashlang va bir necha soniyada toza, tahrirlanadigan matn oling.",
  uiLanguageLabel: "Interfeys tili",

  uploadTitle: "Yuklash",
  ocrLanguageLabel: "Til",
  dropzoneTitle: "Sudrab tashlang yoki yuklash uchun bosing",
  dropzoneSubtitle: "Rasm yoki PDF · 20 MB gacha",
  removeFile: "Faylni o‘chirish",

  pdfPagesHint:
    "Faqat tanlangan sahifalarni ajratib olish uchun sahifani bosing. Butun hujjatni ajratib olish uchun barchasini belgilangan holda qoldiring.",
  pdfPagesSelected: "{total} sahifadan {selected} tasi tanlandi",
  pdfPagesAll: "{total} sahifaning barchasi tanlandi",
  pdfRenderingPreview: "Ko‘rib chiqish tayyorlanmoqda…",
  pdfSelectAll: "Barchasini tanlash",

  extractButton: "Matnni ajratib olish",
  extractingButton: "Ajratib olinmoqda…",

  resultTitle: "Natija",
  copyButton: "Nusxalash",
  copiedButton: "Nusxalandi",
  downloadButton: ".txt",
  resultPlaceholderLoading: "Faylingiz o‘qilmoqda…",
  resultPlaceholderEmpty:
    "Ajratib olingan matn shu yerda ko‘rinadi. Uni erkin tahrirlashingiz mumkin.",
  charactersLabel: "{count} belgi",

  historyTitle: "Tarix",
  historyClearAll: "Barchasini tozalash",
  historyEmpty: "So‘nggi ajratib olishlaringiz shu yerda ko‘rinadi.",
  historyLoad: "Yuklash",
  historyCopy: "Nusxalash",
  historyRemove: "Tarixdan olib tashlash",

  footerText: "Mistral AI OCR asosida ishlaydi",
  themeSwitchToLight: "Yorug‘ rejimga o‘tish",
  themeSwitchToDark: "Qorong‘i rejimga o‘tish",
  socialInstagram: "Instagram",
  socialTwitter: "X (Twitter)",
  socialYoutube: "YouTube",
  socialWebsite: "Veb-sayt",
  socialKofi: "Ko-fi",

  toastChooseFileFirst: "Avval faylni tanlang.",
  toastCopiedToClipboard: "Vazifalar buferiga nusxalandi",
  toastCopyFailed: "Nusxalash amalga oshmadi",
  toastCopied: "Nusxalandi",
  toastTextExtracted: "Matn ajratib olindi",
  toastCantUseFileTitle: "Bu faylni ishlatib bo‘lmaydi",
  toastUnsupportedFileType: "Qo‘llab-quvvatlanmaydigan fayl turi{type}. Rasm yoki PDF yuklang.",
  toastFileEmpty: "Bu fayl bo‘sh.",
  toastFileTooLarge: "Fayl hajmi {size} MB. Maksimal hajm 20 MB.",
  toastSomethingWentWrong: "Nimadir xato ketdi.",

  progressProcessingPages: "Qayta ishlanayotgan sahifalar: {pages}",
  progressPagesDone: "{total} sahifadan {done} tasi qayta ishlandi",
};

export default uz;
