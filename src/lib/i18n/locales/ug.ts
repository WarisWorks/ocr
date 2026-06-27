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
  cameraPermissionDenied: "كامېراغا كىرىش رەت قىلىندى. توركۆرگۈچ تەڭشەكلىرىدىن كامېراغا كىرىشكە رۇخسەت قىلىڭ.",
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
  toastFileTooLarge: "ھۆججەت چوڭلۇقى {size} مېگابايت. ئەڭ چوڭ چوڭلۇق 20 مېگابايت.",
  toastSomethingWentWrong: "بىر خاتالىق يۈز بەردى.",

  progressProcessingPages: "بىر تەرەپ قىلىنىۋاتقان بەتلەر: {pages}",
  progressPagesDone: "{total} بەتتىن {done} بىر تەرەپ قىلىندى",
};

export default ug;
