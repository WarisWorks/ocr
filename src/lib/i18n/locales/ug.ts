import type en from "./en";

const ug: Record<keyof typeof en, string> = {
  appBadge: "سۈنئىي ئەقىلگە ئاساسلانغان OCR",
  title: "ھەر قانداق نەرسىدىن تېكىست ئاجرىتىپ ئېلىش",
  subtitle: "رەسىم ياكى PDF نى تاشلاڭ، بىر نەچچە سېكۇنتتا پاكىز، تەھرىرلىنىدىغان تېكىست ئېلىڭ.",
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
  dropzoneSubtitle: "رەسىم ياكى PDF · 20 مېگابايتقىچە",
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

  footerText: "UyghurAI",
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
  heroStatPrivate: "ھۆججەتلەر ساقلانمايدۇ",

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
  featuresSubtitle:
    "قول يېزىقى، سىكانېر، ئېكران رەسىمى، كونا كىتابلار — بىرلا مودېل، بارلىق يېزىقلار.",
  feature1Title: "بارلىق يېزىقلار",
  feature1Body:
    "ئەرەب، سلاۋيان، جۇڭگو-ياپون-كورېيە ۋە لاتىن يېزىقلىرىنى، شۇنداقلا ئۇيغۇرچىنى ئوخشاش ياخشى ئوقۇيدۇ.",
  feature2Title: "بەت بويىچە كونترول",
  feature2Body: "PDF نى ئالدىن كۆرۈپ، پەقەت كېرەكلىك بەتلەرنى تاللاڭ ۋە جەرياننى شۇ ھامان كۆرۈڭ.",
  feature3Title: "قۇرۇلمىسى ساقلىنىدۇ",
  feature3Body: "ماۋزۇ، تىزىملىك ۋە جەدۋەللەر Markdown شەكلىدە قايتىدۇ، قالايمىقان تېكىست ئەمەس.",
  feature4Title: "شەخسىيەت ئاساس",
  feature4Body: "تارىخ ۋە كىچىك رەسىملەر توركۆرگۈچىڭىزدە قالىدۇ. بىز تەرەپتە ھېچنېمە ساقلانمايدۇ.",

  // How it works
  howTitle: "ئۈچ قەدەم",
  howSubtitle: "ھېسابات يوق، تەڭشەش يوق، كۈتۈش يوق.",
  step1Title: "ھۆججىتىڭىزنى قوشۇڭ",
  step1Body: "رەسىم ياكى PDF تاشلاڭ، چاپلاش تاختىسىدىن چاپلاڭ ياكى كامېرا بىلەن تارتىڭ.",
  step2Title: "سۈنئىي ئەقىل ئوقۇيدۇ",
  step2Body: "بەتلەر تەڭ بىر تەرەپ قىلىنغاچقا، ئۇزۇن ھۆججەتلەرمۇ تېز تاماملىنىدۇ.",
  step3Title: "ئېلىپ كېتىڭ",
  step3Body:
    "شۇ يەردە تەھرىرلەڭ، ئاندىن كۆچۈرۈڭ، .txt ياكى .md قىلىپ چۈشۈرۈڭ، ئاڭلاڭ ياكى ھەمبەھىرلەڭ.",

  // FAQ
  faqTitle: "سوئاللار",
  faq1Q: "راستىنلا ھەقسىزمۇ؟",
  faq1A:
    "شۇنداق. ھېسابات ياكى بانكا كارتىسى كەرەك ئەمەس، ھەر بىر ھۆججەت 20 مېگابايتقىچە بولسا بەت چەكلىمىسى يوق.",
  faq2Q: "ھۆججەتلىرىمنى ساقلامسىلەر؟",
  faq2A:
    "ياق. ھۆججەتلەر بىۋاسىتە OCR مودېلىغا يوللىنىپ، ئاندىن تاشلىنىدۇ. تارىخىڭىز پەقەت ئۆز توركۆرگۈچىڭىزدە بولىدۇ.",
  faq3Q: "قول يېزىقى ۋە كونا بېسىلمىلارنى تونۇيدىغانمۇ؟",
  faq3A:
    "كۆپىنچە ئەھۋالدا شۇنداق. ئېنىق، يورۇقلۇقى يېتەرلىك سىكانېر ئەڭ ياخشى نەتىجە بېرىدۇ — يوپۇق رەسىملەرنى قايتا تارتىڭ.",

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
  toastFromCache: "{count} بەت بۇ توركۆرگۈچنىڭ غەملىكىدىن ئېلىندى — قايتا يوللاشنىڭ ھاجىتى يوق",
  toastSomePagesFailed: "بەزى بەتلەرنى ئوقۇغىلى بولمىدى: {pages}",
  largePdfHint: "چوڭ PDF — بەتلەر توركۆرگۈچىڭىزدە سىزىلىپ، بىر-بىرلەپ يوللىنىدۇ.",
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
