import type en from "./en";
import { libraryUz } from "./library";

const uz: Record<keyof typeof en, string> = {
  ...libraryUz,
  cleanSymbols: "Belgilarni tozalash",
  cleanupHint:
    "Qurilmangizda bepul tozalash. Aniq noto‘g‘ri belgilarni olib tashlaydi; natijani tekshiring.",
  cleanupDone:
    "Belgilar tozalandi. Tahrirlashdan oldin o‘zgarishlarni tekshiring yoki bekor qiling.",
  cleanupNoChanges: "Aniq noto‘g‘ri belgilar topilmadi.",
  cleanupUndo: "Tozalashni bekor qilish",
  cleanupRestored: "Asl matn tiklandi.",
  appBadge: "Bepul brauzer OCR",
  title: "Har qanday narsadan matn ajratib oling",
  subtitle: "Rasm yoki PDF tashlang va bir necha soniyada toza, tahrirlanadigan matn oling.",
  ocrCombinedLanguage: "Uyg‘urcha + inglizcha",
  ocrLocalHint:
    "Qurilmangizda bepul skanerlash. Birinchi foydalanishda til ma’lumotlari yuklanadi; yaxshi natija uchun hujjat tilini tanlang.",
  ocrLoading: "Skaner tayyorlanmoqda… {progress}%",
  ocrRecognizing: "{page}-sahifa o‘qilmoqda… {progress}%",
  ocrDownloadFailed: "Skanerni tayyorlab bo‘lmadi. Internetni tekshiring va qayta urinib ko‘ring.",
  ocrImageUnreadable: "Brauzer rasmni ocha olmadi. PNG yoki JPEG faylini sinab ko‘ring.",
  ocrReadingFailed: "Sahifani o‘qib bo‘lmadi. Aniqroq skan yoki boshqa tilni sinab ko‘ring.",
  ocrNoText: "Matn topilmadi. Hujjat tilini yoki aniqroq skanni tanlang.",
  uiLanguageLabel: "Interfeys tili",

  // Navigation
  navHome: "Bosh sahifa",
  navHistory: "Tarix",
  navOpenMenu: "Menyuni ochish",
  navCloseMenu: "Menyuni yopish",

  // Camera
  cameraButton: "Kamera",
  cameraTitle: "Rasm olish",
  cameraPermissionDenied:
    "Kameraga kirish rad etildi. Iltimos, brauzer sozlamalarida kameraga kirishga ruxsat bering.",
  cameraNotFound: "Bu qurilmada kamera topilmadi.",
  cameraError: "Kameraga kirish muvaffaqiyatsiz. Iltimos, qayta urinib ko'ring.",
  cameraTryAgain: "Qayta urinish",

  uploadTitle: "Yuklash",
  ocrLanguageLabel: "Til",
  dropzoneTitle: "Sudrab tashlang yoki yuklash uchun bosing",
  dropzoneSubtitle: "Rasmlar 50 MB / PDF 200 MB gacha",
  uploadFromPhotos: "Rasmlar",
  uploadFromFiles: "Fayllar",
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
  historyPreview: "Ko‘rib chiqish",
  historySave: "Saqlash",
  historySaved: "Tarix yangilandi",
  historyNoteLabel: "Izoh",
  historyNotePlaceholder: "Izoh qo‘shish…",
  historyViewAll: "Barcha tarixni ko‘rish",
  historyPageTitle: "Saqlangan tarix",
  historyPageSubtitle:
    "Ajratib olgan barcha matnlaringizni ko‘ring, qidiring, tahrirlang va ulashing.",
  historySearchPlaceholder: "Fayl nomi, matn yoki izoh bo‘yicha qidirish…",
  historyBackHome: "OCR ga qaytish",
  historyNoResults: "Qidiruvingizga mos tarix topilmadi.",

  detectedLanguageLabel: "{confidence}% {name}",

  shareButton: "Ulashish",
  shareVia: "Orqali ulashish",
  shareWhatsApp: "WhatsApp",
  shareTelegram: "Telegram",
  shareTwitter: "X (Twitter)",
  shareFacebook: "Facebook",
  shareEmail: "Email",

  footerText: "Tesseract.js bilan bepul skanerlash",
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
  toastFileTooLarge: "Fayl hajmi {size} MB. Maksimal hajm {max} MB.",
  toastSomethingWentWrong: "Nimadir xato ketdi.",

  progressProcessingPages: "Qayta ishlanayotgan sahifalar: {pages}",
  progressPagesDone: "{total} sahifadan {done} tasi qayta ishlandi",
  // Hero
  heroCtaPrimary: "Matn ajratishni boshlash",
  heroCtaSecondary: "Qanday ishlaydi",
  heroStatLanguages: "{count} ta interfeys tili",
  heroStatFree: "Bepul, ro‘yxatdan o‘tishsiz",
  heroStatPrivate: "Fayllar qurilmangizda qoladi",

  // Dropzone overlay
  dropOverlayTitle: "Istalgan joyga tashlang",
  dropOverlaySubtitle: "Qo‘yib yuborsangiz rasm yoki PDF yuklanadi",

  // Result panel
  downloadMdButton: ".md",
  wordsLabel: "{count} so‘z",
  linesLabel: "{count} qator",
  readingTimeLabel: "{minutes} daqiqalik o‘qish",
  tabText: "Matn",
  tabPreview: "Ko‘rib chiqish",
  previewEmpty: "Hozircha ko‘rib chiqadigan narsa yo‘q.",
  listenButton: "Tinglash",
  listeningButton: "To‘xtatish",
  ttsUnsupported: "Bu brauzer ovozli o‘qishni qo‘llab-quvvatlamaydi.",

  // Command palette
  cmdkButton: "Qidirish",
  cmdkPlaceholder: "Buyruq yozing yoki qidiring…",
  cmdkNoResults: "Hech narsa topilmadi.",
  cmdkGroupNavigation: "Navigatsiya",
  cmdkGroupActions: "Amallar",
  cmdkGroupAppearance: "Ko‘rinish",
  cmdkGroupLanguage: "Interfeys tili",
  cmdkToggleTheme: "Yorug‘ / qorong‘i rejim",
  cmdkUpload: "Fayl yuklash",
  cmdkExtract: "Matnni ajratish",
  cmdkCopyResult: "Natijani nusxalash",
  cmdkClear: "Joriy faylni tozalash",

  // Features
  featuresTitle: "Haqiqiy hujjatlar uchun",
  featuresSubtitle: "Bosma matn, ekran rasmlari va PDF qurilmangizda o‘qiladi.",
  feature1Title: "Barcha yozuvlar",
  feature1Body: "Uyg‘urcha hamda arab, kirill, CJK va lotin yozuvidagi 17 tildan tanlang.",
  feature2Title: "Sahifa darajasida nazorat",
  feature2Body:
    "PDF’ni ko‘rib chiqing, faqat kerakli sahifalarni tanlang va jarayonni jonli kuzating.",
  feature3Title: "Tahrirlanadigan matn",
  feature3Body:
    "Olingan matnni ko‘ring, tuzating va eksport qiling. Murakkab maketlar tahrir talab qilishi mumkin.",
  feature4Title: "Boshidanoq maxfiy",
  feature4Body: "Fayllar qurilmangizda qoladi. Tarix va kichik rasmlar faqat brauzerda saqlanadi.",

  // How it works
  howTitle: "Uch qadam",
  howSubtitle: "Hisob yoki to‘lov talab qilinmaydi.",
  step1Title: "Faylni qo‘shing",
  step1Body: "Rasm yoki PDF tashlang, buferdan joylashtiring yoki kamerada suratga oling.",
  step2Title: "Qurilmangizda o‘qing",
  step2Body: "PDF sahifalari birma-bir, jarayon ko‘rsatkichi va mahalliy kesh bilan o‘qiladi.",
  step3Title: "O‘zingiz bilan oling",
  step3Body:
    "Shu yerda tahrirlang, so‘ng nusxalang, .txt yoki .md qilib yuklang, tinglang yoki ulashing.",

  // FAQ
  faqTitle: "Savollar",
  faq1Q: "Rostdan ham bepulmi?",
  faq1A:
    "Ha. Skanerlash hisob, karta yoki OCR API to‘lovisiz qurilmangizda ishlaydi. Rasmlar 50 MB, PDF 200 MB gacha bo‘lishi mumkin.",
  faq2Q: "Fayllarimni saqlaysizmi?",
  faq2A:
    "Skanerlash fayllarni yuklamaydi. Tarix brauzerda qoladi. Ixtiyoriy AI vositalari ishlatilganda matn provayderga yuboriladi.",
  faq3Q: "Qo‘lyozma va eski bosmalarni uddalaydimi?",
  faq3A:
    "Bosma matn yaxshi natija beradi. Qo‘lyozma, xira kitoblar va murakkab maketlarni qo‘lda tuzatish kerak bo‘lishi mumkin. Hujjat tilini va aniq skanni tanlang.",

  // Language switcher
  languageSearchPlaceholder: "Til qidirish…",
  languageNoResults: "Til topilmadi.",
  backToTop: "Yuqoriga",

  toastPastedImage: "Rasm buferdan joylashtirildi",

  // Batch queue, exports, AI tools, history import/export
  queueTitle: "Fayllar",
  queueAddFiles: "Fayl qo‘shish",
  queueRemove: "Navbatdan olib tashlash",
  queueStatusIdle: "Tayyor",
  queueStatusQueued: "Navbatda",
  queueStatusProcessing: "O‘qilmoqda…",
  queueStatusDone: "Tayyor bo‘ldi",
  queueStatusError: "Muvaffaqiyatsiz",
  queuePagesProgress: "{done}/{total} sahifa",
  extractAllButton: "Hammasini ajratish ({count})",
  toastBatchDone: "{count} ta fayldan matn ajratildi",
  queueDownloadAll: "Hammasini yuklab olish (.zip)",
  toastSharedFiles: "Ulashilgan {count} ta fayl qo‘shildi",
  toastFromCache: "{count} sahifa brauzer keshidan olindi — yuklash shart emas",
  toastSomePagesFailed: "Ba’zi sahifalarni o‘qib bo‘lmadi: {pages}",
  largePdfHint: "PDF sahifalari qurilmangizda birma-bir o‘qiladi.",
  tabPages: "Sahifalar",
  pagesViewHint: "Kichik rasmlar orasidan topish uchun sahifa ustiga olib boring.",
  pageLabel: "{page}-sahifa",
  exportButton: "Eksport",
  exportMarkdown: "Markdown (.md)",
  exportDocx: "Word (.docx)",
  exportPdf: "PDF (chop etish)",
  exportJson: "JSON (tuzilmali)",
  exportCsv: "Jadvallar (.csv)",
  exportZip: "Markdown + rasmlar (.zip)",
  exportNoTables: "Bu natijada jadval topilmadi.",
  exportFailed: "Eksport amalga oshmadi",
  aiActionsLabel: "SI vositalari",
  aiSummarize: "Qisqacha bayon",
  aiTranslate: "Tarjima",
  aiFix: "OCR xatolarini tuzatish",
  aiExtract: "Maydonlarni ajratish",
  aiTranslateTo: "Tarjima tili",
  aiFieldsPlaceholder: "Maydonlar (ixtiyoriy): sana, jami, ism…",
  aiRun: "Bajarish",
  aiTitleSummarize: "Qisqacha bayon",
  aiTitleTranslate: "Tarjima",
  aiTitleFix: "Tuzatilgan matn",
  aiTitleExtract: "Ajratilgan maydonlar",
  aiReplace: "Matnni almashtirish",
  aiDownloadCsv: "CSV yuklab olish",
  aiClose: "Yopish",
  aiPrivacyNote:
    "SI vositalari matnni qayta ishlash uchun Mistral AI ga yuboradi. Hech narsa saqlanmaydi.",
  aiLocalCleanup:
    "Uyg‘urcha tekshiruv: {fixes} ta xavfsiz tuzatish mahalliy qo‘llandi, {flags} ta so‘z SI ko‘rigi uchun belgilandi.",
  aiFailed: "SI so‘rovi bajarilmadi.",
  aiTextTooLong: "Matn SI vositalari uchun juda uzun (ko‘pi bilan {max} belgi).",
  historyExport: "Eksport",
  historyImport: "Import",
  toastHistoryImported: "{total} tadan {added} ta yangi yozuv import qilindi",
  toastHistoryImportFailed: "Bu faylni import qilib bo‘lmadi",
  cmdkGroupHistory: "Tarix",
};

export default uz;
