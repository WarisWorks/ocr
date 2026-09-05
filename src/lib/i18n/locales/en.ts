const en = {
  appBadge: "AI-powered OCR",
  title: "Extract text from anything",
  subtitle: "Drop an image or PDF and get clean, editable text in seconds.",
  uiLanguageLabel: "Interface language",

  // Navigation
  navHome: "Home",
  navHistory: "History",
  navOpenMenu: "Open menu",
  navCloseMenu: "Close menu",

  // Hero
  heroCtaPrimary: "Start extracting",
  heroCtaSecondary: "How it works",
  heroStatLanguages: "{count} interface languages",
  heroStatFree: "Free, no sign-up",
  heroStatPrivate: "Files never stored",

  // Camera
  cameraButton: "Camera",
  cameraTitle: "Take a photo",
  cameraPermissionDenied:
    "Camera access was denied. Please allow camera access in your browser settings.",
  cameraNotFound: "No camera found on this device.",
  cameraError: "Could not access the camera. Please try again.",
  cameraTryAgain: "Try again",

  uploadTitle: "Upload",
  ocrLanguageLabel: "Language",
  dropzoneTitle: "Drag & drop or click to upload",
  dropzoneSubtitle: "Images or PDF · up to 20 MB",
  removeFile: "Remove file",
  dropOverlayTitle: "Drop it anywhere",
  dropOverlaySubtitle: "Release to load your image or PDF",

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
  downloadMdButton: ".md",
  resultPlaceholderLoading: "Reading your file…",
  resultPlaceholderEmpty: "Extracted text will appear here. You can edit it freely.",
  charactersLabel: "{count} characters",
  wordsLabel: "{count} words",
  linesLabel: "{count} lines",
  readingTimeLabel: "{minutes} min read",
  tabText: "Text",
  tabPreview: "Preview",
  previewEmpty: "Nothing to preview yet.",
  listenButton: "Listen",
  listeningButton: "Stop",
  ttsUnsupported: "Read-aloud isn't supported in this browser.",

  historyTitle: "History",
  historyClearAll: "Clear all",
  historyEmpty: "Your recent extractions will appear here.",
  historyLoad: "Load",
  historyCopy: "Copy",
  historyRemove: "Remove from history",
  historyPreview: "Preview",
  historySave: "Save",
  historySaved: "History updated",
  historyNoteLabel: "Note",
  historyNotePlaceholder: "Add a note…",
  historyViewAll: "View all history",
  historyPageTitle: "Saved history",
  historyPageSubtitle: "Browse, search, edit and share everything you've extracted.",
  historySearchPlaceholder: "Search by file name, text or note…",
  historyBackHome: "Back to OCR",
  historyNoResults: "No history items match your search.",

  detectedLanguageLabel: "{confidence}% {name}",

  shareButton: "Share",
  shareVia: "Share via",
  shareWhatsApp: "WhatsApp",
  shareTelegram: "Telegram",
  shareTwitter: "X (Twitter)",
  shareFacebook: "Facebook",
  shareEmail: "Email",

  // Command palette
  cmdkButton: "Search",
  cmdkPlaceholder: "Type a command or search…",
  cmdkNoResults: "No results found.",
  cmdkGroupNavigation: "Navigation",
  cmdkGroupActions: "Actions",
  cmdkGroupAppearance: "Appearance",
  cmdkGroupLanguage: "Interface language",
  cmdkToggleTheme: "Toggle light / dark",
  cmdkUpload: "Upload a file",
  cmdkExtract: "Extract text",
  cmdkCopyResult: "Copy the result",
  cmdkClear: "Clear the current file",

  // Features
  featuresTitle: "Made for real documents",
  featuresSubtitle: "Handwriting, scans, screenshots, old books — one model, every script.",
  feature1Title: "Every script",
  feature1Body: "Arabic, Cyrillic, CJK and Latin scripts read equally well — including Uyghur.",
  feature2Title: "Page-level control",
  feature2Body: "Preview a PDF, pick only the pages you need, and watch each one land live.",
  feature3Title: "Layout preserved",
  feature3Body: "Headings, lists and tables come back as Markdown, not a wall of text.",
  feature4Title: "Private by default",
  feature4Body: "History and thumbnails stay in your browser. Nothing is kept on our side.",

  // How it works
  howTitle: "Three steps",
  howSubtitle: "No account, no setup, no waiting.",
  step1Title: "Add your file",
  step1Body: "Drop an image or PDF, paste from the clipboard, or shoot one with your camera.",
  step2Title: "Let the AI read",
  step2Body: "Pages are processed in parallel, so long documents finish fast.",
  step3Title: "Take it with you",
  step3Body: "Edit inline, then copy, download as .txt or .md, listen to it, or share it.",

  // FAQ
  faqTitle: "Questions",
  faq1Q: "Is it really free?",
  faq1A: "Yes. No account, no credit card, no page limit per document — up to 20 MB per file.",
  faq2Q: "Do you keep my files?",
  faq2A:
    "No. Files are passed straight to the OCR model and dropped. Your history lives only in your own browser.",
  faq3Q: "Does it handle handwriting and old prints?",
  faq3A:
    "Usually, yes. Clean, well-lit scans give the best results — retake blurry photos for a big accuracy jump.",

  footerText: "Powered by Mistral AI OCR",
  themeSwitchToLight: "Switch to light mode",
  themeSwitchToDark: "Switch to dark mode",
  socialInstagram: "Instagram",
  socialTwitter: "X (Twitter)",
  socialYoutube: "YouTube",
  socialWebsite: "Website",
  socialKofi: "Ko-fi",

  languageSearchPlaceholder: "Search languages…",
  languageNoResults: "No language found.",
  backToTop: "Back to top",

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
  toastPastedImage: "Image pasted from clipboard",

  progressProcessingPages: "Processing pages: {pages}",
  progressPagesDone: "{done} of {total} pages processed",
} as const;

export default en;
