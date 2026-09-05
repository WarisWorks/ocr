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
  cameraPermissionDenied:
    "Камераға кіруге рұқсат берілмеді. Браузер параметрлерінде камераға кіруге рұқсат беріңіз.",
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
  // Hero
  heroCtaPrimary: "Мәтін алуды бастау",
  heroCtaSecondary: "Қалай жұмыс істейді",
  heroStatLanguages: "{count} интерфейс тілі",
  heroStatFree: "Тегін, тіркелусіз",
  heroStatPrivate: "Файлдар сақталмайды",

  // Dropzone overlay
  dropOverlayTitle: "Кез келген жерге тастаңыз",
  dropOverlaySubtitle: "Жіберсеңіз, сурет немесе PDF жүктеледі",

  // Result panel
  downloadMdButton: ".md",
  wordsLabel: "{count} сөз",
  linesLabel: "{count} жол",
  readingTimeLabel: "{minutes} мин оқу",
  tabText: "Мәтін",
  tabPreview: "Алдын ала қарау",
  previewEmpty: "Әзірге қарайтын ештеңе жоқ.",
  listenButton: "Тыңдау",
  listeningButton: "Тоқтату",
  ttsUnsupported: "Бұл браузер дауыстап оқуды қолдамайды.",

  // Command palette
  cmdkButton: "Іздеу",
  cmdkPlaceholder: "Пәрмен теріңіз немесе іздеңіз…",
  cmdkNoResults: "Ештеңе табылмады.",
  cmdkGroupNavigation: "Навигация",
  cmdkGroupActions: "Әрекеттер",
  cmdkGroupAppearance: "Сыртқы түрі",
  cmdkGroupLanguage: "Интерфейс тілі",
  cmdkToggleTheme: "Ашық / қараңғы режим",
  cmdkUpload: "Файл жүктеу",
  cmdkExtract: "Мәтінді алу",
  cmdkCopyResult: "Нәтижені көшіру",
  cmdkClear: "Ағымдағы файлды тазалау",

  // Features
  featuresTitle: "Нақты құжаттарға арналған",
  featuresSubtitle: "Қолжазба, сканер, скриншот, ескі кітаптар — бір модель, барлық жазулар.",
  feature1Title: "Барлық жазу жүйесі",
  feature1Body: "Араб, кирилл, ҚЖК және латын жазуларын бірдей жақсы оқиды — ұйғыр тілін қоса.",
  feature2Title: "Бет деңгейінде басқару",
  feature2Body: "PDF-ті алдын ала қарап, тек қажет беттерді таңдаңыз және үдерісті бірден көріңіз.",
  feature3Title: "Құрылымы сақталады",
  feature3Body: "Тақырыптар, тізімдер мен кестелер жалаң мәтін емес, Markdown түрінде қайтады.",
  feature4Title: "Әдепкіде құпия",
  feature4Body: "Тарих пен нобайлар браузеріңізде қалады. Біз жақта ештеңе сақталмайды.",

  // How it works
  howTitle: "Үш қадам",
  howSubtitle: "Тіркелгі жоқ, баптау жоқ, күту жоқ.",
  step1Title: "Файлыңызды қосыңыз",
  step1Body: "Сурет не PDF тастаңыз, аралық сақтағыштан қойыңыз немесе камерамен түсіріңіз.",
  step2Title: "ЖИ оқысын",
  step2Body: "Беттер қатар өңделеді, сондықтан ұзын құжаттар тез бітеді.",
  step3Title: "Өзіңізбен алыңыз",
  step3Body: "Сол жерде өңдеп, көшіріңіз, .txt не .md етіп жүктеңіз, тыңдаңыз немесе бөлісіңіз.",

  // FAQ
  faqTitle: "Сұрақтар",
  faq1Q: "Шынымен тегін бе?",
  faq1A:
    "Иә. Тіркелгі де, карта да қажет емес, құжаттағы бет саны шектелмейді — әр файл 20 МБ-қа дейін.",
  faq2Q: "Файлдарымды сақтайсыздар ма?",
  faq2A:
    "Жоқ. Файлдар тікелей OCR моделіне беріліп, сосын жойылады. Тарих тек өз браузеріңізде тұрады.",
  faq3Q: "Қолжазба мен ескі басылымдарды таниды ма?",
  faq3A:
    "Әдетте иә. Таза әрі жақсы жарықтандырылған сканерлер ең жақсы нәтиже береді — бұлыңғыр суреттерді қайта түсіріңіз.",

  // Language switcher
  languageSearchPlaceholder: "Тіл іздеу…",
  languageNoResults: "Тіл табылмады.",
  backToTop: "Жоғарыға",

  toastPastedImage: "Сурет аралық сақтағыштан қойылды",
};

export default kk;
