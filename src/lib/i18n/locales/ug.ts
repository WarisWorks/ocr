import type en from "./en";
import { libraryUg } from "./library";

const ug: Record<keyof typeof en, string> = {
  ...libraryUg,
  cleanSymbols: "بەلگىلەرنى تازىلاش",
  cleanupHint:
    "ئۈسكۈنىڭىزدە ھەقسىز تازىلايدۇ. روشەن قالايمىقان بەلگىلەرنى ئۆچۈرىدۇ؛ نەتىجىنى تەكشۈرۈڭ.",
  cleanupDone:
    "بەلگىلەر تازىلاندى. تەھرىرلەشتىن بۇرۇن ئۆزگىرىشلەرنى تەكشۈرۈڭ ياكى ئەسلىگە قايتۇرۇڭ.",
  cleanupNoChanges: "روشەن قالايمىقان بەلگە تېپىلمىدى.",
  cleanupUndo: "تازىلاشنى ئەسلىگە قايتۇرۇش",
  cleanupRestored: "ئەسلى تېكىست قايتۇرۇلدى.",
  appBadge: "ھەقسىز توركۆرگۈچ OCR",
  title: "ھەر قانداق نەرسىدىن تېكىست ئاجرىتىپ ئېلىش",
  subtitle: "رەسىم ياكى PDF نى تاشلاڭ، بىر نەچچە سېكۇنتتا پاكىز، تەھرىرلىنىدىغان تېكىست ئېلىڭ.",
  ocrCombinedLanguage: "ئۇيغۇرچە + ئىنگلىزچە",
  ocrLocalHint:
    "ئۈسكۈنىڭىزدە ھەقسىز سىكانىرلاش. تۇنجى قېتىم تىل سانلىق مەلۇماتى چۈشۈرۈلىدۇ؛ ياخشى نەتىجە ئۈچۈن ھۆججەت تىلىنى تاللاڭ.",
  ocrLoading: "سىكانىر تەييارلىنىۋاتىدۇ… {progress}%",
  ocrRecognizing: "{page}-بەت ئوقۇلۇۋاتىدۇ… {progress}%",
  ocrDownloadFailed: "سىكانىرنى تەييارلىيالمىدى. تور ئۇلىنىشىنى تەكشۈرۈپ قايتا سىناڭ.",
  ocrImageUnreadable: "توركۆرگۈچ بۇ رەسىمنى ئاچالمىدى. PNG ياكى JPEG ھۆججىتىنى سىناڭ.",
  ocrReadingFailed: "بۇ بەتنى ئوقۇيالمىدى. تېخىمۇ سۈزۈك رەسىم ياكى باشقا تىلنى سىناڭ.",
  ocrNoText: "تېكىست تېپىلمىدى. ھۆججەت تىلىنى تاللاڭ ياكى سۈزۈكرەك رەسىمنى سىناڭ.",
  uiLanguageLabel: "ئارايۈز تىلى",

  // Navigation
  navHome: "باش بەت",
  navHistory: "تارىخ",
  navOpenMenu: "تىزىملىكنى ئېچىش",
  navCloseMenu: "تىزىملىكنى تاقاش",

  // Camera
  cameraButton: "كامېرا",
  cameraTitle: "رەسىم تارتىش",
  cameraPermissionDenied:
    "كامېراغا كىرىش رەت قىلىندى. توركۆرگۈچ تەڭشەكلىرىدىن كامېراغا كىرىشكە رۇخسەت قىلىڭ.",
  cameraNotFound: "بۇ ئۈسكۈنىدە كامېرا تېپىلمىدى.",
  cameraError: "كامېراغا كىرىش مەغلۇپ بولدى. قايتا سىناڭ.",
  cameraTryAgain: "قايتا سىناش",

  uploadTitle: "يۈكلەش",
  ocrLanguageLabel: "تىل",
  dropzoneTitle: "سۆرەپ تاشلاڭ ياكى يۈكلەش ئۈچۈن چېكىڭ",
  dropzoneSubtitle: "رەسىم · 50 MB / PDF · 200 MB غىچە",
  uploadFromPhotos: "رەسىملەر",
  uploadFromFiles: "ھۆججەتلەر",
  removeFile: "ھۆججەتنى ئۆچۈرۈش",

  pdfPagesHint:
    "پەقەت تالانغان بەتلەرنى ئاجرىتىش ئۈچۈن بەتكە چېكىڭ. پۈتۈن ھۆججەتنى ئاجرىتىش ئۈچۈن ھەممىنى بەلگىلىك قويۇڭ.",
  pdfPagesSelected: "{total} بەتتىن {selected} ى تالاندى",
  pdfPagesAll: "{total} بەتنىڭ ھەممىسى تالاندى",
  pdfRenderingPreview: "ئالدىن كۆرۈش تەييارلانماقتا…",
  pdfSelectAll: "ھەممىنى تاللاش",

  extractButton: "تېكىستنى ئاجرىتىش",
  extractingButton: "ئاجرىتىلماقتا…",

  resultTitle: "نەتىجە",
  copyButton: "كۆچۈرۈش",
  copiedButton: "كۆچۈرۈلدى",
  downloadButton: ".txt",
  resultPlaceholderLoading: "ھۆججىتىڭىز ئوقۇلماقتا…",
  resultPlaceholderEmpty: "ئاجرىتىلغان تېكىست بۇ يەردە كۆرۈنىدۇ. ئۇنى ئەركىن تەھرىرلىيەلەيسىز.",
  charactersLabel: "{count} ھەرپ",

  historyTitle: "تارىخ",
  historyClearAll: "ھەممىنى تازىلاش",
  historyEmpty: "يېقىنقى نەتىجىلىرىڭىز بۇ يەردە كۆرۈنىدۇ.",
  historyLoad: "يۈكلەش",
  historyCopy: "كۆچۈرۈش",
  historyRemove: "تارىختىن چىقىرىۋېتىش",
  historyPreview: "ئالدىن كۆرۈش",
  historySave: "ساقلاش",
  historySaved: "تارىخ يېڭىلاندى",
  historyNoteLabel: "ئىزاھات",
  historyNotePlaceholder: "ئىزاھات قوشۇڭ…",
  historyViewAll: "بارلىق تارىخنى كۆرۈش",
  historyPageTitle: "ساقلانغان تارىخ",
  historyPageSubtitle:
    "ئاجرىتىپ چىققان بارلىق تېكىستلىرىڭىزنى كۆرۈڭ، ئىزدەڭ، تەھرىرلەڭ ۋە ھەمبەھىرلەڭ.",
  historySearchPlaceholder: "ھۆججەت ئاتى، تېكىست ياكى ئىزاھات بويىچە ئىزدەش…",
  historyBackHome: "OCR گە قايتىش",
  historyNoResults: "ئىزدىشىڭىزگە ماس تارىخ تېپىلمىدى.",

  detectedLanguageLabel: "{confidence}% {name}",

  shareButton: "ھەمبەھىرلەش",
  shareVia: "ئارقىلىق ھەمبەھىرلەش",
  shareWhatsApp: "WhatsApp",
  shareTelegram: "Telegram",
  shareTwitter: "X (Twitter)",
  shareFacebook: "Facebook",
  shareEmail: "ئېلخەت",

  footerText: "Tesseract.js ئارقىلىق ھەقسىز سىكانىرلاش",
  themeSwitchToLight: "يورۇق ھالەتكە ئالماشتۇرۇش",
  themeSwitchToDark: "قاراڭغۇ ھالەتكە ئالماشتۇرۇش",
  socialInstagram: "Instagram",
  socialTwitter: "X (Twitter)",
  socialYoutube: "YouTube",
  socialWebsite: "تور بەت",
  socialKofi: "Ko-fi",

  toastChooseFileFirst: "ئالدى بىلەن بىر ھۆججەت تالاڭ.",
  toastCopiedToClipboard: "چاپلاش تاختىسىغا كۆچۈرۈلدى",
  toastCopyFailed: "كۆچۈرۈش مەغلۇپ بولدى",
  toastCopied: "كۆچۈرۈلدى",
  toastTextExtracted: "تېكىست ئاجرىتىلدى",
  toastCantUseFileTitle: "بۇ ھۆججەتنى ئىشلىتىش مۇمكىن ئەمەس",
  toastUnsupportedFileType: "قوللىمايدىغان ھۆججەت تىپى{type}. رەسىم ياكى PDF يۈكلەڭ.",
  toastFileEmpty: "بۇ ھۆججەت بوش.",
  toastFileTooLarge: "ھۆججەت چوڭلۇقى {size} مېگابايت. ئەڭ چوڭ چوڭلۇق {max} مېگابايت.",
  toastSomethingWentWrong: "بىر خاتالىق يۈز بەردى.",

  progressProcessingPages: "بىر تەرەپ قىلىنىۋاتقان بەتلەر: {pages}",
  progressPagesDone: "{total} بەتتىن {done} بىر تەرەپ قىلىندى",
  // Hero
  heroCtaPrimary: "تېكىست ئاجرىتىشنى باشلاش",
  heroCtaSecondary: "قانداق ئىشلەيدۇ",
  heroStatLanguages: "{count} خىل ئارايۈز تىلى",
  heroStatFree: "ھەقسىز، تىزىملىتىش كەرەك ئەمەس",
  heroStatPrivate: "ھۆججەت ئۈسكۈنىڭىزدە قالىدۇ",

  // Dropzone overlay
  dropOverlayTitle: "خالىغان يەرگە تاشلاڭ",
  dropOverlaySubtitle: "قويۇۋەتسىڭىز رەسىم ياكى PDF يۈكلىنىدۇ",

  // Result panel
  downloadMdButton: ".md",
  wordsLabel: "{count} سۆز",
  linesLabel: "{count} قۇر",
  readingTimeLabel: "{minutes} مىنۇتلۇق ئوقۇش",
  tabText: "تېكىست",
  tabPreview: "ئالدىن كۆرۈش",
  previewEmpty: "تېخى ئالدىن كۆرۈشكە بولىدىغان مەزمۇن يوق.",
  listenButton: "ئاۋازلىق ئوقۇش",
  listeningButton: "توختىتىش",
  ttsUnsupported: "بۇ توركۆرگۈچ ئاۋازلىق ئوقۇشنى قوللىمايدۇ.",

  // Command palette
  cmdkButton: "ئىزدەش",
  cmdkPlaceholder: "بۇيرۇق كىرگۈزۈڭ ياكى ئىزدەڭ…",
  cmdkNoResults: "ھېچقانداق نەتىجە تېپىلمىدى.",
  cmdkGroupNavigation: "يول باشلاش",
  cmdkGroupActions: "مەشغۇلات",
  cmdkGroupAppearance: "كۆرۈنۈش",
  cmdkGroupLanguage: "ئارايۈز تىلى",
  cmdkToggleTheme: "يورۇق / قاراڭغۇ ئالماشتۇرۇش",
  cmdkUpload: "ھۆججەت يۈكلەش",
  cmdkExtract: "تېكىست ئاجرىتىش",
  cmdkCopyResult: "نەتىجىنى كۆچۈرۈش",
  cmdkClear: "نۆۋەتتىكى ھۆججەتنى تازىلاش",

  // Features
  featuresTitle: "ھەقىقىي ھۆججەتلەر ئۈچۈن",
  featuresSubtitle: "بېسىلغان تېكىست، ئېكران رەسىمى ۋە PDF — ئۆز ئۈسكۈنىڭىزدە ئوقۇلىدۇ.",
  feature1Title: "بارلىق يېزىقلار",
  feature1Body:
    "ئۇيغۇرچە قاتارلىق ئەرەب، كىرىل، شەرقىي ئاسىيا ۋە لاتىن يېزىقىدىكى 17 تىلدىن تاللاڭ.",
  feature2Title: "بەت بويىچە كونترول",
  feature2Body: "PDF نى ئالدىن كۆرۈپ، پەقەت كېرەكلىك بەتلەرنى تاللاڭ ۋە جەرياننى شۇ ھامان كۆرۈڭ.",
  feature3Title: "تەھرىرلىنىدىغان تېكىست",
  feature3Body:
    "ئېلىنغان تېكىستنى ئوقۇڭ، تۈزىتىڭ ۋە ئېكسپورت قىلىڭ. مۇرەككەپ بەتلەرنى تەھرىرلەش كېرەك بولۇشى مۇمكىن.",
  feature4Title: "شەخسىيەت ئاساس",
  feature4Body:
    "ھۆججەت ئۈسكۈنىڭىزدە قالىدۇ. تارىخ ۋە كىچىك رەسىملەر پەقەت توركۆرگۈچىڭىزدە ساقلىنىدۇ.",

  // How it works
  howTitle: "ئۈچ قەدەم",
  howSubtitle: "ھېسابات ياكى ھەق تۆلەش تەلەپ قىلمايدۇ.",
  step1Title: "ھۆججىتىڭىزنى قوشۇڭ",
  step1Body: "رەسىم ياكى PDF تاشلاڭ، چاپلاش تاختىسىدىن چاپلاڭ ياكى كامېرا بىلەن تارتىڭ.",
  step2Title: "ئۈسكۈنىڭىزدە ئوقۇش",
  step2Body: "PDF بەتلىرى بىر-بىرلەپ ئوقۇلىدۇ، جەريان كۆرسىتىلىدۇ ۋە يەرلىك ساقلىنىدۇ.",
  step3Title: "ئېلىپ كېتىڭ",
  step3Body:
    "شۇ يەردە تەھرىرلەڭ، ئاندىن كۆچۈرۈڭ، .txt ياكى .md قىلىپ چۈشۈرۈڭ، ئاڭلاڭ ياكى ھەمبەھىرلەڭ.",

  // FAQ
  faqTitle: "سوئاللار",
  faq1Q: "راستىنلا ھەقسىزمۇ؟",
  faq1A:
    "ھەئە. سىكانىرلاش ئۈسكۈنىڭىزدە ھەقسىز ئىجرا بولىدۇ، ھېسابات ياكى بانكا كارتىسى تەلەپ قىلمايدۇ. رەسىم 50 MB، PDF 200 MB غىچە بولالايدۇ.",
  faq2Q: "ھۆججەتلىرىمنى ساقلامسىلەر؟",
  faq2A:
    "سىكانىرلاش ھۆججەتنى يۈكلىمەيدۇ. تارىخ توركۆرگۈچىڭىزدە قالىدۇ. ئىختىيارىي AI قوراللىرىنى ئىشلەتسىڭىز تېكىست مۇلازىمەت تەمىنلىگۈچىگە يوللىنىدۇ.",
  faq3Q: "قول يېزىقى ۋە كونا بېسىلمىلارنى تونۇيدىغانمۇ؟",
  faq3A:
    "بېسىلغان تېكىست ئەڭ ياخشى نەتىجە بېرىدۇ. قوليازما، سۇس كىتاب ۋە مۇرەككەپ بەتلەرنى قولدا تۈزىتىش كېرەك بولۇشى مۇمكىن. ھۆججەت تىلىنى تاللاڭ ۋە سۈزۈك رەسىم ئىشلىتىڭ.",

  // Language switcher
  languageSearchPlaceholder: "تىل ئىزدەش…",
  languageNoResults: "تىل تېپىلمىدى.",
  backToTop: "ئۈستىگە قايتىش",

  toastPastedImage: "چاپلاش تاختىسىدىن رەسىم چاپلاندى",

  // Batch queue, exports, AI tools, history import/export
  queueTitle: "ھۆججەتلەر",
  queueAddFiles: "ھۆججەت قوشۇش",
  queueRemove: "ئۆچۈرۈش",
  queueStatusIdle: "تەييار",
  queueStatusQueued: "ئۆچىرەتتە",
  queueStatusProcessing: "ئوقۇۋاتىدۇ…",
  queueStatusDone: "تامام",
  queueStatusError: "مەغلۇپ بولدى",
  queuePagesProgress: "{done}/{total} بەت",
  extractAllButton: "ھەممىنى ئېلىش ({count})",
  toastBatchDone: "{count} ھۆججەتتىن تېكىست ئېلىندى",
  queueDownloadAll: "ھەممىنى چۈشۈرۈش (.zip)",
  toastSharedFiles: "ھەمبەھىرلەنگەن {count} ھۆججەت قوشۇلدى",
  toastFromCache: "{count} بەت بۇ توركۆرگۈچنىڭ غەملىكىدىن ئېلىندى — قايتا يوللاشنىڭ ھاجىتى يوق",
  toastSomePagesFailed: "بەزى بەتلەرنى ئوقۇغىلى بولمىدى: {pages}",
  largePdfHint: "PDF بەتلىرى ئۈسكۈنىڭىزدە بىر-بىرلەپ ئوقۇلىدۇ.",
  tabPages: "بەتلەر",
  pagesViewHint: "بەتنىڭ ئۈستىگە نۇر بەلگىنى ئەكەلسىڭىز، كىچىك رەسىمى گەۋدىلىنىدۇ.",
  pageLabel: "{page}-بەت",
  exportButton: "چىقىرىش",
  exportMarkdown: "Markdown (.md)",
  exportDocx: "Word (.docx)",
  exportPdf: "PDF (بېسىش)",
  exportJson: "JSON (قۇرۇلمىلىق)",
  exportCsv: "جەدۋەللەر (.csv)",
  exportZip: "Markdown + رەسىملەر (.zip)",
  exportNoTables: "بۇ نەتىجىدە جەدۋەل تېپىلمىدى.",
  exportFailed: "چىقىرىش مەغلۇپ بولدى",
  aiActionsLabel: "AI قوراللىرى",
  aiSummarize: "خۇلاسىلەش",
  aiTranslate: "تەرجىمە",
  aiFix: "OCR خاتالىقىنى تۈزىتىش",
  aiExtract: "مەلۇمات ئايرىش",
  aiTranslateTo: "تەرجىمە تىلى",
  aiFieldsPlaceholder: "ساھەلەر (ئىختىيارىي): چېسلا، جەمئىي، ئىسىم…",
  aiRun: "ئىجرا",
  aiTitleSummarize: "خۇلاسە",
  aiTitleTranslate: "تەرجىمە",
  aiTitleFix: "تۈزىتىلگەن تېكىست",
  aiTitleExtract: "ئايرىلغان مەلۇماتلار",
  aiReplace: "تېكىستنى ئالماشتۇرۇش",
  aiDownloadCsv: "CSV چۈشۈرۈش",
  aiClose: "تاقاش",
  aiPrivacyNote:
    "AI قوراللىرى تېكىستنى بىر تەرەپ قىلىش ئۈچۈن Mistral AI غا يوللايدۇ. ھېچنېمە ساقلانمايدۇ.",
  aiLocalCleanup:
    "ئۇيغۇرچە تەكشۈرۈش: {fixes} بىخەتەر تۈزىتىش يەرلىكتە ئېلىپ بېرىلدى، {flags} سۆز AI تەكشۈرۈشى ئۈچۈن بەلگىلەندى.",
  aiFailed: "AI تەلىپى مەغلۇپ بولدى.",
  aiTextTooLong: "تېكىست AI قوراللىرى ئۈچۈن بەك ئۇزۇن (ئەڭ كۆپ {max} ھەرپ).",
  historyExport: "چىقىرىش",
  historyImport: "ئەكىرىش",
  toastHistoryImported: "{total} تۈردىن {added} يېڭى تۈر ئەكىرىلدى",
  toastHistoryImportFailed: "بۇ ھۆججەتنى ئەكىرگىلى بولمىدى",
  cmdkGroupHistory: "تارىخ",
};

export default ug;
