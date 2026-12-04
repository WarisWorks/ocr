import type en from "./en";
import { libraryFr } from "./library";

const fr: Record<keyof typeof en, string> = {
  ...libraryFr,
  cleanSymbols: "Nettoyer les symboles",
  cleanupHint:
    "Nettoyage gratuit sur votre appareil. Supprime les symboles manifestement parasites ; vérifiez le résultat.",
  cleanupDone:
    "Symboles nettoyés. Vérifiez les modifications ou annulez avant de modifier le texte.",
  cleanupNoChanges: "Aucun symbole manifestement parasite trouvé.",
  cleanupUndo: "Annuler le nettoyage",
  cleanupRestored: "Texte original restauré.",
  appBadge: "OCR gratuit dans le navigateur",
  title: "Extrayez le texte de n'importe quoi",
  subtitle:
    "Déposez une image ou un PDF et obtenez un texte propre et modifiable en quelques secondes.",
  ocrCombinedLanguage: "Ouïghour + anglais",
  ocrLocalHint:
    "Lecture gratuite sur votre appareil. Le premier usage télécharge les données linguistiques ; choisissez la langue du document pour de meilleurs résultats.",
  ocrLoading: "Préparation du lecteur… {progress}%",
  ocrRecognizing: "Lecture de la page {page}… {progress}%",
  ocrDownloadFailed: "Impossible de préparer le lecteur. Vérifiez votre connexion et réessayez.",
  ocrImageUnreadable: "Ce navigateur ne peut pas ouvrir l’image. Essayez un fichier PNG ou JPEG.",
  ocrReadingFailed: "Impossible de lire cette page. Essayez un scan plus net ou une autre langue.",
  ocrNoText: "Aucun texte trouvé. Choisissez la langue du document ou un scan plus net.",
  uiLanguageLabel: "Langue de l'interface",

  // Navigation
  navHome: "Accueil",
  navHistory: "Historique",
  navOpenMenu: "Ouvrir le menu",
  navCloseMenu: "Fermer le menu",

  // Hero
  heroCtaPrimary: "Commencer l'extraction",
  heroCtaSecondary: "Comment ça marche",
  heroStatLanguages: "{count} langues d'interface",
  heroStatFree: "Gratuit, sans inscription",
  heroStatPrivate: "Les fichiers restent sur votre appareil",

  // Camera
  cameraButton: "Appareil photo",
  cameraTitle: "Prendre une photo",
  cameraPermissionDenied:
    "L'accès à la caméra a été refusé. Autorisez-le dans les réglages du navigateur.",
  cameraNotFound: "Aucune caméra détectée sur cet appareil.",
  cameraError: "Impossible d'accéder à la caméra. Réessayez.",
  cameraTryAgain: "Réessayer",

  uploadTitle: "Import",
  ocrLanguageLabel: "Langue",
  dropzoneTitle: "Glissez-déposez ou cliquez pour importer",
  dropzoneSubtitle: "Images jusqu’à 50 Mo / PDF jusqu’à 200 Mo",
  uploadFromPhotos: "Photothèque",
  uploadFromFiles: "Fichiers",
  removeFile: "Retirer le fichier",
  dropOverlayTitle: "Déposez où vous voulez",
  dropOverlaySubtitle: "Relâchez pour charger votre image ou votre PDF",

  pdfPagesHint:
    "Touchez une page pour n'extraire que la sélection. Laissez tout sélectionné pour le document entier.",
  pdfPagesSelected: "{selected} page(s) sur {total} sélectionnée(s)",
  pdfPagesAll: "Les {total} pages sont sélectionnées",
  pdfRenderingPreview: "Génération de l'aperçu…",
  pdfSelectAll: "Tout sélectionner",

  extractButton: "Extraire le texte",
  extractingButton: "Extraction…",

  resultTitle: "Résultat",
  copyButton: "Copier",
  copiedButton: "Copié",
  downloadButton: ".txt",
  downloadMdButton: ".md",
  resultPlaceholderLoading: "Lecture de votre fichier…",
  resultPlaceholderEmpty: "Le texte extrait s'affichera ici. Vous pouvez le modifier librement.",
  charactersLabel: "{count} caractères",
  wordsLabel: "{count} mots",
  linesLabel: "{count} lignes",
  readingTimeLabel: "{minutes} min de lecture",
  tabText: "Texte",
  tabPreview: "Aperçu",
  previewEmpty: "Rien à prévisualiser pour l'instant.",
  listenButton: "Écouter",
  listeningButton: "Arrêter",
  ttsUnsupported: "La lecture vocale n'est pas prise en charge par ce navigateur.",

  historyTitle: "Historique",
  historyClearAll: "Tout effacer",
  historyEmpty: "Vos extractions récentes apparaîtront ici.",
  historyLoad: "Charger",
  historyCopy: "Copier",
  historyRemove: "Retirer de l'historique",
  historyPreview: "Aperçu",
  historySave: "Enregistrer",
  historySaved: "Historique mis à jour",
  historyNoteLabel: "Note",
  historyNotePlaceholder: "Ajouter une note…",
  historyViewAll: "Voir tout l'historique",
  historyPageTitle: "Historique enregistré",
  historyPageSubtitle: "Parcourez, recherchez, modifiez et partagez tout ce que vous avez extrait.",
  historySearchPlaceholder: "Rechercher par nom de fichier, texte ou note…",
  historyBackHome: "Retour à l'OCR",
  historyNoResults: "Aucun élément ne correspond à votre recherche.",

  detectedLanguageLabel: "{confidence} % {name}",

  shareButton: "Partager",
  shareVia: "Partager via",
  shareWhatsApp: "WhatsApp",
  shareTelegram: "Telegram",
  shareTwitter: "X (Twitter)",
  shareFacebook: "Facebook",
  shareEmail: "E-mail",

  // Command palette
  cmdkButton: "Rechercher",
  cmdkPlaceholder: "Tapez une commande ou recherchez…",
  cmdkNoResults: "Aucun résultat.",
  cmdkGroupNavigation: "Navigation",
  cmdkGroupActions: "Actions",
  cmdkGroupAppearance: "Apparence",
  cmdkGroupLanguage: "Langue de l'interface",
  cmdkToggleTheme: "Basculer clair / sombre",
  cmdkUpload: "Importer un fichier",
  cmdkExtract: "Extraire le texte",
  cmdkCopyResult: "Copier le résultat",
  cmdkClear: "Retirer le fichier en cours",

  // Features
  featuresTitle: "Conçu pour de vrais documents",
  featuresSubtitle: "Scans imprimés, captures et PDF, lus sur votre appareil.",
  feature1Title: "Toutes les écritures",
  feature1Body:
    "Choisissez parmi 17 langues en écriture arabe, cyrillique, CJK et latine, dont l’ouïghour.",
  feature2Title: "Contrôle page par page",
  feature2Body:
    "Prévisualisez le PDF, choisissez seulement les pages utiles et suivez chacune en direct.",
  feature3Title: "Texte modifiable",
  feature3Body:
    "Relisez, corrigez et exportez le texte. Les mises en page complexes peuvent nécessiter des retouches.",
  feature4Title: "Confidentiel par défaut",
  feature4Body:
    "Les scans restent sur votre appareil. L’historique et les miniatures sont stockés uniquement dans le navigateur.",

  // How it works
  howTitle: "Trois étapes",
  howSubtitle: "Sans compte ni paiement.",
  step1Title: "Ajoutez votre fichier",
  step1Body:
    "Déposez une image ou un PDF, collez depuis le presse-papiers ou photographiez le document.",
  step2Title: "Lire sur votre appareil",
  step2Body: "Les PDF sont lus page par page avec suivi et cache local.",
  step3Title: "Emportez le résultat",
  step3Body: "Modifiez sur place, puis copiez, téléchargez en .txt ou .md, écoutez ou partagez.",

  // FAQ
  faqTitle: "Questions",
  faq1Q: "C'est vraiment gratuit ?",
  faq1A:
    "Oui. La lecture se fait sur votre appareil, sans compte, carte ni frais d’API OCR. Images jusqu’à 50 Mo ; PDF jusqu’à 200 Mo.",
  faq2Q: "Conservez-vous mes fichiers ?",
  faq2A:
    "La lecture ne téléverse pas vos fichiers. L’historique reste dans le navigateur. Les outils IA facultatifs envoient le texte à leur fournisseur lorsque vous les utilisez.",
  faq3Q: "Gère-t-il l'écriture manuscrite et les vieux imprimés ?",
  faq3A:
    "Le texte imprimé donne les meilleurs résultats. L’écriture manuscrite, les livres pâlis et les mises en page complexes peuvent nécessiter une correction manuelle. Choisissez la langue et un scan net.",

  footerText: "Lecture gratuite avec Tesseract.js",
  themeSwitchToLight: "Passer en mode clair",
  themeSwitchToDark: "Passer en mode sombre",
  socialInstagram: "Instagram",
  socialTwitter: "X (Twitter)",
  socialYoutube: "YouTube",
  socialWebsite: "Site web",
  socialKofi: "Ko-fi",

  languageSearchPlaceholder: "Rechercher une langue…",
  languageNoResults: "Aucune langue trouvée.",
  backToTop: "Haut de page",

  toastChooseFileFirst: "Choisissez d'abord un fichier.",
  toastCopiedToClipboard: "Copié dans le presse-papiers",
  toastCopyFailed: "Échec de la copie",
  toastCopied: "Copié",
  toastTextExtracted: "Texte extrait",
  toastCantUseFileTitle: "Fichier inutilisable",
  toastUnsupportedFileType:
    "Type de fichier non pris en charge{type}. Importez une image ou un PDF.",
  toastFileEmpty: "Ce fichier est vide.",
  toastFileTooLarge: "Le fichier fait {size} Mo. La taille maximale est de {max} Mo.",
  toastSomethingWentWrong: "Une erreur est survenue.",
  toastPastedImage: "Image collée depuis le presse-papiers",

  progressProcessingPages: "Pages en cours : {pages}",
  progressPagesDone: "{done} page(s) sur {total} traitée(s)",

  // Batch queue, exports, AI tools, history import/export
  queueTitle: "Fichiers",
  queueAddFiles: "Ajouter des fichiers",
  queueRemove: "Retirer de la file",
  queueStatusIdle: "Prêt",
  queueStatusQueued: "En attente",
  queueStatusProcessing: "Lecture…",
  queueStatusDone: "Terminé",
  queueStatusError: "Échec",
  queuePagesProgress: "{done}/{total} pages",
  extractAllButton: "Tout extraire ({count})",
  toastBatchDone: "{count} fichiers extraits",
  queueDownloadAll: "Tout télécharger (.zip)",
  toastSharedFiles: "{count} fichiers partagés ajoutés",
  toastFromCache: "{count} page(s) reprise(s) du cache du navigateur — aucun envoi nécessaire",
  toastSomePagesFailed: "Certaines pages n'ont pas pu être lues : {pages}",
  largePdfHint: "Les PDF sont lus sur votre appareil, page par page.",
  tabPages: "Pages",
  pagesViewHint: "Survolez une page pour la retrouver parmi les miniatures.",
  pageLabel: "Page {page}",
  exportButton: "Exporter",
  exportMarkdown: "Markdown (.md)",
  exportDocx: "Word (.docx)",
  exportPdf: "PDF (impression)",
  exportJson: "JSON (structuré)",
  exportCsv: "Tableaux (.csv)",
  exportZip: "Markdown + images (.zip)",
  exportNoTables: "Aucun tableau trouvé dans ce résultat.",
  exportFailed: "Échec de l'export",
  aiActionsLabel: "Outils IA",
  aiSummarize: "Résumer",
  aiTranslate: "Traduire",
  aiFix: "Corriger les erreurs OCR",
  aiExtract: "Extraire des champs",
  aiTranslateTo: "Traduire en",
  aiFieldsPlaceholder: "Champs (facultatif) : date, total, nom…",
  aiRun: "Lancer",
  aiTitleSummarize: "Résumé",
  aiTitleTranslate: "Traduction",
  aiTitleFix: "Texte corrigé",
  aiTitleExtract: "Champs extraits",
  aiReplace: "Remplacer le texte",
  aiDownloadCsv: "Télécharger le CSV",
  aiClose: "Fermer",
  aiPrivacyNote:
    "Les outils IA envoient le texte à Mistral AI pour traitement. Rien n'est conservé.",
  aiLocalCleanup:
    "Vérification ouïghoure : {fixes} corrections sûres appliquées localement, {flags} mots signalés pour vérification par l'IA.",
  aiFailed: "La requête IA a échoué.",
  aiTextTooLong: "Texte trop long pour les outils IA ({max} caractères max.).",
  historyExport: "Exporter",
  historyImport: "Importer",
  toastHistoryImported: "{added} nouvelles entrées importées sur {total}",
  toastHistoryImportFailed: "Impossible d'importer ce fichier",
  cmdkGroupHistory: "Historique",
};

export default fr;
