import type en from "./en";

const kk: Record<keyof typeof en, string> = {
  appBadge: "Жасанды интеллект негізіндегі OCR",
  title: "Кез келген нәрседен мәтін шығарып алыңыз",
  subtitle: "Сурет немесе PDF тастаңыз да, бірнеше секундта таза, өңделетін мәтін алыңыз.",
  uiLanguageLabel: "Интерфейс тілі",

  // Navigation
  navHome: "Басты бет",
  navHistory: "Тарих",
  navOpenMenu: "Мәзірді ашу",
  navCloseMenu: "Мәзірді жабу",

  // Camera
  cameraButton: "Камера",
  cameraTitle: "Сурет түсіру",
  cameraPermissionDenied: "Камераға кіруге рұқсат берілмеді. Браузер параметрлерінде камераға кіруге рұқсат беріңіз.",
  cameraNotFound: "Бұл құрылғыда камера табылмады.",
  cameraError: "Камераға қол жеткізу мүмкін болмады. Қайталап көріңіз.",
  cameraTryAgain: "Қайталау",

  uploadTitle: "Жүктеу",
  ocrLanguageLabel: "Тіл",
  dropzoneTitle: "Сүйреп апарыңыз немесе жүктеу үшін басыңыз",
  dropzoneSubtitle: "Сурет немесе PDF · 20 МБ-қа дейін",
  removeFile: "Файлды жою",

  pdfPagesHint:
    "Тек таңдалған беттерді шығарып алу үшін бетті түртіңіз. Бүкіл құжатты шығарып алу үшін барлығын белгіленген күйде қалдырыңыз.",
  pdfPagesSelected: "{total} беттің {selected} таңдалды",
  pdfPagesAll: "{total} беттің барлығы таңдалды",
  pdfRenderingPreview: "Алдын ала көру дайындалып жатыр…",
  pdfSelectAll: "Барлығын таңдау",

  extractButton: "Мәтінді шығарып алу",
  extractingButton: "Шығарылып жатыр…",

  resultTitle: "Нәтиже",
  copyButton: "Көшіру",
  copiedButton: "Көшірілді",
  downloadButton: ".txt",
  resultPlaceholderLoading: "Файлыңыз оқылып жатыр…",
  resultPlaceholderEmpty: "Шығарылған мәтін осында көрсетіледі. Оны еркін өңдей аласыз.",
  charactersLabel: "{count} таңба",

  historyTitle: "Тарих",
  historyClearAll: "Барлығын тазалау",
  historyEmpty: "Соңғы нәтижелеріңіз осында көрсетіледі.",
  historyLoad: "Жүктеу",
  historyCopy: "Көшіру",
  historyRemove: "Тарихтан өшіру",
  historyPreview: "Алдын ала қарау",
  historySave: "Сақтау",
  historySaved: "Тарих жаңартылды",
  historyNoteLabel: "Ескертпе",
  historyNotePlaceholder: "Ескертпе қосу…",
  historyViewAll: "Барлық тарихты көру",
  historyPageTitle: "Сақталған тарих",
  historyPageSubtitle: "Шығарып алған барлық мәтіндерді көру, іздеу, өңдеу және бөлісу.",
  historySearchPlaceholder: "Файл атауы, мәтін немесе ескертпе бойынша іздеу…",
  historyBackHome: "OCR-ге оралу",
  historyNoResults: "Іздеуіңізге сәйкес тарих табылмады.",

  detectedLanguageLabel: "{confidence}% {name}",

  shareButton: "Бөлісу",
  shareVia: "Бөлісу арқылы",
  shareWhatsApp: "WhatsApp",
  shareTelegram: "Telegram",
  shareTwitter: "X (Twitter)",
  shareFacebook: "Facebook",
  shareEmail: "Email",

  footerText: "Mistral AI OCR негізінде жұмыс істейді",
  themeSwitchToLight: "Жарық режимге ауысу",
  themeSwitchToDark: "Қараңғы режимге ауысу",
  socialInstagram: "Instagram",
  socialTwitter: "X (Twitter)",
  socialYoutube: "YouTube",
  socialWebsite: "Веб-сайт",
  socialKofi: "Ko-fi",

  toastChooseFileFirst: "Алдымен файлды таңдаңыз.",
  toastCopiedToClipboard: "Алмасу буферіне көшірілді",
  toastCopyFailed: "Көшіру сәтсіз аяқталды",
  toastCopied: "Көшірілді",
  toastTextExtracted: "Мәтін шығарылды",
  toastCantUseFileTitle: "Бұл файлды пайдалану мүмкін емес",
  toastUnsupportedFileType: "Қолдау көрсетілмейтін файл түрі{type}. Сурет немесе PDF жүктеңіз.",
  toastFileEmpty: "Бұл файл бос.",
  toastFileTooLarge: "Файл өлшемі {size} МБ. Максималды өлшем 20 МБ.",
  toastSomethingWentWrong: "Бірдеңе қате кетті.",

  progressProcessingPages: "Өңделіп жатқан беттер: {pages}",
  progressPagesDone: "{total} беттің {done} өңделді",
};

export default kk;
