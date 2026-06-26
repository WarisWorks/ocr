const en = {
  appBadge: "AI-powered OCR",
  title: "Extract text from anything",
  subtitle: "Drop an image or PDF and get clean, editable text in seconds.",
  uiLanguageLabel: "Interface language",

  uploadTitle: "Upload",
  ocrLanguageLabel: "Language",
  dropzoneTitle: "Drag & drop or click to upload",
  dropzoneSubtitle: "Images or PDF · up to 20 MB",
  removeFile: "Remove file",

  pdfPagesHint:
    "Tap a page to extract only selected pages. Leave all highlighted to extract the entire document.",
  pdfPagesSelected: "{selected} of {total} pages selected",
  pdfPagesAll: "All of {total} pages selected",
  pdfRenderingPreview: "Rendering preview…",
  pdfSelectAll: "Select all",

  extractButton: "Extract text",
  extractingButton: "Extracting…",

  resultTitle: "Result",
  copyButton: "Copy",
  copiedButton: "Copied",
  downloadButton: ".txt",
  resultPlaceholderLoading: "Reading your file…",
  resultPlaceholderEmpty: "Extracted text will appear here. You can edit it freely.",
  charactersLabel: "{count} characters",

  historyTitle: "History",
  historyClearAll: "Clear all",
  historyEmpty: "Your recent extractions will appear here.",
  historyLoad: "Load",
  historyCopy: "Copy",
  historyRemove: "Remove from history",

  footerText: "Powered by Mistral AI OCR",
  themeSwitchToLight: "Switch to light mode",
  themeSwitchToDark: "Switch to dark mode",
  socialInstagram: "Instagram",
  socialTwitter: "X (Twitter)",
  socialYoutube: "YouTube",
  socialWebsite: "Website",
  socialKofi: "Ko-fi",

  toastChooseFileFirst: "Please choose a file first.",
  toastCopiedToClipboard: "Copied to clipboard",
  toastCopyFailed: "Failed to copy",
  toastCopied: "Copied",
  toastTextExtracted: "Text extracted",
  toastCantUseFileTitle: "Can't use this file",
  toastUnsupportedFileType: "Unsupported file type{type}. Upload an image or PDF.",
  toastFileEmpty: "This file is empty.",
  toastFileTooLarge: "File is {size} MB. Maximum size is 20 MB.",
  toastSomethingWentWrong: "Something went wrong.",

  progressProcessingPages: "Processing pages: {pages}",
  progressPagesDone: "{done} of {total} pages processed",
} as const;

export default en;
