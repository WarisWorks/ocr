import type en from "./en";
import { libraryDe } from "./library";

const de: Record<keyof typeof en, string> = {
  ...libraryDe,
  cleanSymbols: "Symbole bereinigen",
  cleanupHint:
    "Kostenlos auf Ihrem Gerät. Entfernt offensichtliche Störzeichen; prüfen Sie das Ergebnis.",
  cleanupDone:
    "Symbole bereinigt. Prüfen Sie die Änderungen oder machen Sie sie vor dem Bearbeiten rückgängig.",
  cleanupNoChanges: "Keine offensichtlichen Störzeichen gefunden.",
  cleanupUndo: "Bereinigung rückgängig",
  cleanupRestored: "Originaltext wiederhergestellt.",
  appBadge: "Kostenlose Browser-OCR",
  title: "Text aus allem herausholen",
  subtitle: "Bild oder PDF ablegen und in Sekunden sauberen, bearbeitbaren Text erhalten.",
  ocrCombinedLanguage: "Uigurisch + Englisch",
  ocrLocalHint:
    "Kostenlos auf deinem Gerät scannen. Beim ersten Mal werden Sprachdaten geladen; wähle die Dokumentsprache für bessere Ergebnisse.",
  ocrLoading: "Scanner wird vorbereitet… {progress}%",
  ocrRecognizing: "Seite {page} wird gelesen… {progress}%",
  ocrDownloadFailed:
    "Scanner konnte nicht vorbereitet werden. Prüfe die Internetverbindung und versuche es erneut.",
  ocrImageUnreadable: "Dieser Browser konnte das Bild nicht öffnen. Versuche PNG oder JPEG.",
  ocrReadingFailed:
    "Diese Seite konnte nicht gelesen werden. Versuche einen klareren Scan oder eine andere Sprache.",
  ocrNoText: "Kein Text gefunden. Wähle die Dokumentsprache oder versuche einen klareren Scan.",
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
  heroStatPrivate: "Dateien bleiben auf deinem Gerät",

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
  dropzoneSubtitle: "Bilder bis 50 MB / PDF bis 200 MB",
  uploadFromPhotos: "Fotos",
  uploadFromFiles: "Dateien",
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
  featuresSubtitle: "Gedruckte Scans, Screenshots und PDFs auf deinem Gerät lesen.",
  feature1Title: "Jede Schrift",
  feature1Body:
    "Wähle aus 17 Sprachen mit arabischer, kyrillischer, CJK- und lateinischer Schrift, einschließlich Uigurisch.",
  feature2Title: "Seitengenaue Kontrolle",
  feature2Body: "PDF ansehen, nur die nötigen Seiten wählen und jede Seite live mitverfolgen.",
  feature3Title: "Bearbeitbarer Text",
  feature3Body:
    "Prüfe, korrigiere und exportiere den Text. Komplexe Layouts können Nachbearbeitung brauchen.",
  feature4Title: "Standardmäßig privat",
  feature4Body:
    "Scans bleiben auf deinem Gerät. Verlauf und Vorschaubilder werden nur im Browser gespeichert.",

  // How it works
  howTitle: "Drei Schritte",
  howSubtitle: "Kein Konto oder Zahlung nötig.",
  step1Title: "Datei hinzufügen",
  step1Body:
    "Bild oder PDF ablegen, aus der Zwischenablage einfügen oder mit der Kamera aufnehmen.",
  step2Title: "Auf deinem Gerät lesen",
  step2Body: "PDFs werden Seite für Seite mit Fortschritt und lokalem Cache gelesen.",
  step3Title: "Ergebnis mitnehmen",
  step3Body: "Direkt bearbeiten, dann kopieren, als .txt oder .md laden, anhören oder teilen.",

  // FAQ
  faqTitle: "Fragen",
  faq1Q: "Ist das wirklich kostenlos?",
  faq1A:
    "Ja. Das Scannen läuft auf deinem Gerät ohne Konto, Kreditkarte oder OCR-API-Gebühren. Bilder bis 50 MB, PDFs bis 200 MB.",
  faq2Q: "Speichert ihr meine Dateien?",
  faq2A:
    "Beim Scannen werden keine Dateien hochgeladen. Der Verlauf bleibt im Browser. Optionale KI-Werkzeuge senden Text bei Nutzung an ihren Anbieter.",
  faq3Q: "Klappt das auch mit Handschrift und alten Drucken?",
  faq3A:
    "Gedruckter Text funktioniert am besten. Handschrift, verblasste Bücher und komplexe Layouts können manuelle Korrekturen brauchen. Wähle die Dokumentsprache und einen klaren Scan.",

  footerText: "Kostenlos scannen mit Tesseract.js",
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
  toastFileTooLarge: "Die Datei ist {size} MB groß. Maximal sind {max} MB möglich.",
  toastSomethingWentWrong: "Etwas ist schiefgelaufen.",
  toastPastedImage: "Bild aus der Zwischenablage eingefügt",

  progressProcessingPages: "Seiten werden verarbeitet: {pages}",
  progressPagesDone: "{done} von {total} Seiten verarbeitet",

  // Batch queue, exports, AI tools, history import/export
  queueTitle: "Dateien",
  queueAddFiles: "Dateien hinzufügen",
  queueRemove: "Aus der Warteschlange entfernen",
  queueStatusIdle: "Bereit",
  queueStatusQueued: "In Warteschlange",
  queueStatusProcessing: "Wird gelesen…",
  queueStatusDone: "Fertig",
  queueStatusError: "Fehlgeschlagen",
  queuePagesProgress: "{done}/{total} Seiten",
  extractAllButton: "Alle extrahieren ({count})",
  toastBatchDone: "{count} Dateien extrahiert",
  queueDownloadAll: "Alle herunterladen (.zip)",
  toastSharedFiles: "{count} geteilte Dateien hinzugefügt",
  toastFromCache: "{count} Seite(n) aus dem Browser-Cache übernommen – kein Upload nötig",
  toastSomePagesFailed: "Einige Seiten konnten nicht gelesen werden: {pages}",
  largePdfHint: "PDFs werden auf deinem Gerät Seite für Seite gelesen.",
  tabPages: "Seiten",
  pagesViewHint: "Fahre über eine Seite, um sie unter den Vorschaubildern zu finden.",
  pageLabel: "Seite {page}",
  exportButton: "Exportieren",
  exportMarkdown: "Markdown (.md)",
  exportDocx: "Word (.docx)",
  exportPdf: "PDF (Drucken)",
  exportJson: "JSON (strukturiert)",
  exportCsv: "Tabellen (.csv)",
  exportZip: "Markdown + Bilder (.zip)",
  exportNoTables: "In diesem Ergebnis wurden keine Tabellen gefunden.",
  exportFailed: "Export fehlgeschlagen",
  aiActionsLabel: "KI-Werkzeuge",
  aiSummarize: "Zusammenfassen",
  aiTranslate: "Übersetzen",
  aiFix: "OCR-Fehler korrigieren",
  aiExtract: "Felder extrahieren",
  aiTranslateTo: "Übersetzen nach",
  aiFieldsPlaceholder: "Felder (optional): Datum, Summe, Name…",
  aiRun: "Ausführen",
  aiTitleSummarize: "Zusammenfassung",
  aiTitleTranslate: "Übersetzung",
  aiTitleFix: "Korrigierter Text",
  aiTitleExtract: "Extrahierte Felder",
  aiReplace: "Text ersetzen",
  aiDownloadCsv: "CSV herunterladen",
  aiClose: "Schließen",
  aiPrivacyNote:
    "KI-Werkzeuge senden den Text zur Verarbeitung an Mistral AI. Es wird nichts gespeichert.",
  aiLocalCleanup:
    "Uigurisch-Prüfung: {fixes} sichere Korrekturen lokal angewendet, {flags} Wörter zur KI-Prüfung markiert.",
  aiFailed: "Die KI-Anfrage ist fehlgeschlagen.",
  aiTextTooLong: "Der Text ist zu lang für die KI-Werkzeuge (max. {max} Zeichen).",
  historyExport: "Exportieren",
  historyImport: "Importieren",
  toastHistoryImported: "{added} neue von {total} Einträgen importiert",
  toastHistoryImportFailed: "Diese Datei konnte nicht importiert werden",
  cmdkGroupHistory: "Verlauf",
};

export default de;
