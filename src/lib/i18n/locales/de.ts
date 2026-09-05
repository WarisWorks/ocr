import type en from "./en";

const de: Record<keyof typeof en, string> = {
  appBadge: "KI-gestützte OCR",
  title: "Text aus allem herausholen",
  subtitle: "Bild oder PDF ablegen und in Sekunden sauberen, bearbeitbaren Text erhalten.",
  uiLanguageLabel: "Oberflächensprache",

  // Navigation
  navHome: "Start",
  navHistory: "Verlauf",
  navOpenMenu: "Menü öffnen",
  navCloseMenu: "Menü schließen",

  // Hero
  heroCtaPrimary: "Jetzt Text auslesen",
  heroCtaSecondary: "So funktioniert's",
  heroStatLanguages: "{count} Oberflächensprachen",
  heroStatFree: "Kostenlos, ohne Anmeldung",
  heroStatPrivate: "Dateien werden nicht gespeichert",

  // Camera
  cameraButton: "Kamera",
  cameraTitle: "Foto aufnehmen",
  cameraPermissionDenied:
    "Kamerazugriff wurde verweigert. Bitte in den Browsereinstellungen erlauben.",
  cameraNotFound: "Auf diesem Gerät wurde keine Kamera gefunden.",
  cameraError: "Zugriff auf die Kamera nicht möglich. Bitte erneut versuchen.",
  cameraTryAgain: "Erneut versuchen",

  uploadTitle: "Hochladen",
  ocrLanguageLabel: "Sprache",
  dropzoneTitle: "Ziehen und ablegen oder zum Hochladen klicken",
  dropzoneSubtitle: "Bilder oder PDF · bis 20 MB",
  removeFile: "Datei entfernen",
  dropOverlayTitle: "Einfach irgendwo ablegen",
  dropOverlaySubtitle: "Loslassen, um Bild oder PDF zu laden",

  pdfPagesHint:
    "Auf eine Seite tippen, um nur ausgewählte Seiten auszulesen. Alle markiert lassen für das ganze Dokument.",
  pdfPagesSelected: "{selected} von {total} Seiten ausgewählt",
  pdfPagesAll: "Alle {total} Seiten ausgewählt",
  pdfRenderingPreview: "Vorschau wird erstellt…",
  pdfSelectAll: "Alle auswählen",

  extractButton: "Text auslesen",
  extractingButton: "Wird ausgelesen…",

  resultTitle: "Ergebnis",
  copyButton: "Kopieren",
  copiedButton: "Kopiert",
  downloadButton: ".txt",
  downloadMdButton: ".md",
  resultPlaceholderLoading: "Datei wird gelesen…",
  resultPlaceholderEmpty: "Der ausgelesene Text erscheint hier und lässt sich frei bearbeiten.",
  charactersLabel: "{count} Zeichen",
  wordsLabel: "{count} Wörter",
  linesLabel: "{count} Zeilen",
  readingTimeLabel: "{minutes} Min. Lesezeit",
  tabText: "Text",
  tabPreview: "Vorschau",
  previewEmpty: "Noch nichts für die Vorschau vorhanden.",
  listenButton: "Vorlesen",
  listeningButton: "Stopp",
  ttsUnsupported: "Vorlesen wird von diesem Browser nicht unterstützt.",

  historyTitle: "Verlauf",
  historyClearAll: "Alles löschen",
  historyEmpty: "Hier erscheinen deine letzten Ergebnisse.",
  historyLoad: "Laden",
  historyCopy: "Kopieren",
  historyRemove: "Aus dem Verlauf entfernen",
  historyPreview: "Vorschau",
  historySave: "Speichern",
  historySaved: "Verlauf aktualisiert",
  historyNoteLabel: "Notiz",
  historyNotePlaceholder: "Notiz hinzufügen…",
  historyViewAll: "Ganzen Verlauf ansehen",
  historyPageTitle: "Gespeicherter Verlauf",
  historyPageSubtitle: "Durchsuche, bearbeite und teile alles, was du ausgelesen hast.",
  historySearchPlaceholder: "Nach Dateiname, Text oder Notiz suchen…",
  historyBackHome: "Zurück zur OCR",
  historyNoResults: "Keine Einträge passen zu deiner Suche.",

  detectedLanguageLabel: "{confidence} % {name}",

  shareButton: "Teilen",
  shareVia: "Teilen über",
  shareWhatsApp: "WhatsApp",
  shareTelegram: "Telegram",
  shareTwitter: "X (Twitter)",
  shareFacebook: "Facebook",
  shareEmail: "E-Mail",

  // Command palette
  cmdkButton: "Suchen",
  cmdkPlaceholder: "Befehl eingeben oder suchen…",
  cmdkNoResults: "Keine Treffer.",
  cmdkGroupNavigation: "Navigation",
  cmdkGroupActions: "Aktionen",
  cmdkGroupAppearance: "Darstellung",
  cmdkGroupLanguage: "Oberflächensprache",
  cmdkToggleTheme: "Hell / dunkel umschalten",
  cmdkUpload: "Datei hochladen",
  cmdkExtract: "Text auslesen",
  cmdkCopyResult: "Ergebnis kopieren",
  cmdkClear: "Aktuelle Datei entfernen",

  // Features
  featuresTitle: "Für echte Dokumente gemacht",
  featuresSubtitle: "Handschrift, Scans, Screenshots, alte Bücher – ein Modell für jede Schrift.",
  feature1Title: "Jede Schrift",
  feature1Body:
    "Arabische, kyrillische, CJK- und lateinische Schrift werden gleich gut gelesen – auch Uigurisch.",
  feature2Title: "Seitengenaue Kontrolle",
  feature2Body: "PDF ansehen, nur die nötigen Seiten wählen und jede Seite live mitverfolgen.",
  feature3Title: "Layout bleibt erhalten",
  feature3Body:
    "Überschriften, Listen und Tabellen kommen als Markdown zurück, nicht als Textwüste.",
  feature4Title: "Standardmäßig privat",
  feature4Body: "Verlauf und Vorschaubilder bleiben im Browser. Bei uns wird nichts gespeichert.",

  // How it works
  howTitle: "Drei Schritte",
  howSubtitle: "Kein Konto, keine Einrichtung, kein Warten.",
  step1Title: "Datei hinzufügen",
  step1Body:
    "Bild oder PDF ablegen, aus der Zwischenablage einfügen oder mit der Kamera aufnehmen.",
  step2Title: "Die KI liest",
  step2Body: "Seiten werden parallel verarbeitet – auch lange Dokumente sind schnell fertig.",
  step3Title: "Ergebnis mitnehmen",
  step3Body: "Direkt bearbeiten, dann kopieren, als .txt oder .md laden, anhören oder teilen.",

  // FAQ
  faqTitle: "Fragen",
  faq1Q: "Ist das wirklich kostenlos?",
  faq1A: "Ja. Kein Konto, keine Kreditkarte, kein Seitenlimit pro Dokument – bis 20 MB je Datei.",
  faq2Q: "Speichert ihr meine Dateien?",
  faq2A:
    "Nein. Dateien gehen direkt an das OCR-Modell und werden danach verworfen. Der Verlauf bleibt allein in deinem Browser.",
  faq3Q: "Klappt das auch mit Handschrift und alten Drucken?",
  faq3A:
    "Meistens ja. Saubere, gut ausgeleuchtete Scans liefern die besten Ergebnisse – unscharfe Fotos noch einmal aufnehmen bringt viel.",

  footerText: "Unterstützt von Mistral AI OCR",
  themeSwitchToLight: "Zum hellen Modus wechseln",
  themeSwitchToDark: "Zum dunklen Modus wechseln",
  socialInstagram: "Instagram",
  socialTwitter: "X (Twitter)",
  socialYoutube: "YouTube",
  socialWebsite: "Website",
  socialKofi: "Ko-fi",

  languageSearchPlaceholder: "Sprache suchen…",
  languageNoResults: "Keine Sprache gefunden.",
  backToTop: "Nach oben",

  toastChooseFileFirst: "Bitte zuerst eine Datei auswählen.",
  toastCopiedToClipboard: "In die Zwischenablage kopiert",
  toastCopyFailed: "Kopieren fehlgeschlagen",
  toastCopied: "Kopiert",
  toastTextExtracted: "Text ausgelesen",
  toastCantUseFileTitle: "Diese Datei geht nicht",
  toastUnsupportedFileType:
    "Nicht unterstützter Dateityp{type}. Bitte ein Bild oder PDF hochladen.",
  toastFileEmpty: "Diese Datei ist leer.",
  toastFileTooLarge: "Die Datei ist {size} MB groß. Maximal sind 20 MB möglich.",
  toastSomethingWentWrong: "Etwas ist schiefgelaufen.",
  toastPastedImage: "Bild aus der Zwischenablage eingefügt",

  progressProcessingPages: "Seiten werden verarbeitet: {pages}",
  progressPagesDone: "{done} von {total} Seiten verarbeitet",
};

export default de;
