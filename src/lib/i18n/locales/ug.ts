import type en from "./en";

const ug: Record<keyof typeof en, string> = {
  appBadge: "سۈنئىي ئەقىلگە ئاساسلانغان OCR",
  title: "ھەر قانداق نەرسىدىن تېكىست ئاجرىتىپ ئېلىش",
  subtitle: "رەسىم ياكى PDF نى تاشلاڭ، بىر نەچچە سېكۇنتتا پاكىز، تەھرىرلىنىدىغان تېكىست ئېلىڭ.",
  uiLanguageLabel: "ئارايۈز تىلى",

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

  footerText: "Mistral AI OCR تەرىپىدىن قوللىنىدۇ",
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
