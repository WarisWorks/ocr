import type en from "./en";

const es: Record<keyof typeof en, string> = {
  appBadge: "OCR con IA",
  title: "Extrae texto de cualquier cosa",
  subtitle: "Suelta una imagen o un PDF y obtén texto limpio y editable en segundos.",
  uiLanguageLabel: "Idioma de la interfaz",

  // Navigation
  navHome: "Inicio",
  navHistory: "Historial",
  navOpenMenu: "Abrir menú",
  navCloseMenu: "Cerrar menú",

  // Hero
  heroCtaPrimary: "Empezar a extraer",
  heroCtaSecondary: "Cómo funciona",
  heroStatLanguages: "{count} idiomas de interfaz",
  heroStatFree: "Gratis, sin registro",
  heroStatPrivate: "Los archivos no se guardan",

  // Camera
  cameraButton: "Cámara",
  cameraTitle: "Hacer una foto",
  cameraPermissionDenied:
    "Se denegó el acceso a la cámara. Permítelo en los ajustes del navegador.",
  cameraNotFound: "No se encontró ninguna cámara en este dispositivo.",
  cameraError: "No se pudo acceder a la cámara. Inténtalo de nuevo.",
  cameraTryAgain: "Reintentar",

  uploadTitle: "Subir",
  ocrLanguageLabel: "Idioma",
  dropzoneTitle: "Arrastra y suelta o haz clic para subir",
  dropzoneSubtitle: "Imágenes o PDF · hasta 20 MB",
  removeFile: "Quitar archivo",
  dropOverlayTitle: "Suéltalo donde quieras",
  dropOverlaySubtitle: "Suelta para cargar tu imagen o PDF",

  pdfPagesHint:
    "Toca una página para extraer solo las seleccionadas. Déjalas todas marcadas para el documento completo.",
  pdfPagesSelected: "{selected} de {total} páginas seleccionadas",
  pdfPagesAll: "Las {total} páginas seleccionadas",
  pdfRenderingPreview: "Generando vista previa…",
  pdfSelectAll: "Seleccionar todo",

  extractButton: "Extraer texto",
  extractingButton: "Extrayendo…",

  resultTitle: "Resultado",
  copyButton: "Copiar",
  copiedButton: "Copiado",
  downloadButton: ".txt",
  downloadMdButton: ".md",
  resultPlaceholderLoading: "Leyendo tu archivo…",
  resultPlaceholderEmpty: "El texto extraído aparecerá aquí. Puedes editarlo libremente.",
  charactersLabel: "{count} caracteres",
  wordsLabel: "{count} palabras",
  linesLabel: "{count} líneas",
  readingTimeLabel: "{minutes} min de lectura",
  tabText: "Texto",
  tabPreview: "Vista previa",
  previewEmpty: "Todavía no hay nada que previsualizar.",
  listenButton: "Escuchar",
  listeningButton: "Detener",
  ttsUnsupported: "La lectura en voz alta no está disponible en este navegador.",

  historyTitle: "Historial",
  historyClearAll: "Borrar todo",
  historyEmpty: "Aquí aparecerán tus extracciones recientes.",
  historyLoad: "Cargar",
  historyCopy: "Copiar",
  historyRemove: "Quitar del historial",
  historyPreview: "Vista previa",
  historySave: "Guardar",
  historySaved: "Historial actualizado",
  historyNoteLabel: "Nota",
  historyNotePlaceholder: "Añade una nota…",
  historyViewAll: "Ver todo el historial",
  historyPageTitle: "Historial guardado",
  historyPageSubtitle: "Explora, busca, edita y comparte todo lo que has extraído.",
  historySearchPlaceholder: "Busca por nombre de archivo, texto o nota…",
  historyBackHome: "Volver al OCR",
  historyNoResults: "Ningún elemento coincide con tu búsqueda.",

  detectedLanguageLabel: "{confidence}% {name}",

  shareButton: "Compartir",
  shareVia: "Compartir por",
  shareWhatsApp: "WhatsApp",
  shareTelegram: "Telegram",
  shareTwitter: "X (Twitter)",
  shareFacebook: "Facebook",
  shareEmail: "Correo",

  // Command palette
  cmdkButton: "Buscar",
  cmdkPlaceholder: "Escribe un comando o busca…",
  cmdkNoResults: "Sin resultados.",
  cmdkGroupNavigation: "Navegación",
  cmdkGroupActions: "Acciones",
  cmdkGroupAppearance: "Apariencia",
  cmdkGroupLanguage: "Idioma de la interfaz",
  cmdkToggleTheme: "Cambiar claro / oscuro",
  cmdkUpload: "Subir un archivo",
  cmdkExtract: "Extraer texto",
  cmdkCopyResult: "Copiar el resultado",
  cmdkClear: "Quitar el archivo actual",

  // Features
  featuresTitle: "Pensado para documentos reales",
  featuresSubtitle:
    "Manuscritos, escaneos, capturas, libros antiguos: un modelo para todas las escrituras.",
  feature1Title: "Cualquier escritura",
  feature1Body: "Lee igual de bien alfabetos árabe, cirílico, CJK y latino, incluido el uigur.",
  feature2Title: "Control por páginas",
  feature2Body:
    "Previsualiza el PDF, elige solo las páginas que necesitas y sigue cada una en vivo.",
  feature3Title: "Se conserva el formato",
  feature3Body: "Títulos, listas y tablas vuelven como Markdown, no como un bloque de texto.",
  feature4Title: "Privado por defecto",
  feature4Body:
    "El historial y las miniaturas se quedan en tu navegador. No guardamos nada de tu lado.",

  // How it works
  howTitle: "Tres pasos",
  howSubtitle: "Sin cuenta, sin configuración, sin esperas.",
  step1Title: "Añade tu archivo",
  step1Body: "Suelta una imagen o un PDF, pega desde el portapapeles o hazle una foto.",
  step2Title: "Deja que lea la IA",
  step2Body: "Las páginas se procesan en paralelo, así que los documentos largos terminan rápido.",
  step3Title: "Llévatelo",
  step3Body: "Edita al momento y luego copia, descarga en .txt o .md, escúchalo o compártelo.",

  // FAQ
  faqTitle: "Preguntas",
  faq1Q: "¿De verdad es gratis?",
  faq1A:
    "Sí. Sin cuenta, sin tarjeta y sin límite de páginas por documento: hasta 20 MB por archivo.",
  faq2Q: "¿Guardáis mis archivos?",
  faq2A:
    "No. Los archivos pasan directamente al modelo de OCR y se descartan. Tu historial vive solo en tu navegador.",
  faq3Q: "¿Funciona con manuscritos e impresiones antiguas?",
  faq3A:
    "Normalmente sí. Los escaneos nítidos y bien iluminados dan el mejor resultado: repetir una foto borrosa mejora mucho la precisión.",

  footerText: "Con la tecnología de Mistral AI OCR",
  themeSwitchToLight: "Cambiar al modo claro",
  themeSwitchToDark: "Cambiar al modo oscuro",
  socialInstagram: "Instagram",
  socialTwitter: "X (Twitter)",
  socialYoutube: "YouTube",
  socialWebsite: "Sitio web",
  socialKofi: "Ko-fi",

  languageSearchPlaceholder: "Buscar idiomas…",
  languageNoResults: "No se encontró ese idioma.",
  backToTop: "Volver arriba",

  toastChooseFileFirst: "Elige primero un archivo.",
  toastCopiedToClipboard: "Copiado al portapapeles",
  toastCopyFailed: "No se pudo copiar",
  toastCopied: "Copiado",
  toastTextExtracted: "Texto extraído",
  toastCantUseFileTitle: "No se puede usar este archivo",
  toastUnsupportedFileType: "Tipo de archivo no admitido{type}. Sube una imagen o un PDF.",
  toastFileEmpty: "Este archivo está vacío.",
  toastFileTooLarge: "El archivo pesa {size} MB. El máximo es 20 MB.",
  toastSomethingWentWrong: "Algo ha salido mal.",
  toastPastedImage: "Imagen pegada desde el portapapeles",

  progressProcessingPages: "Procesando páginas: {pages}",
  progressPagesDone: "{done} de {total} páginas procesadas",
};

export default es;
