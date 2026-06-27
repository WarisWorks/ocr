import type en from "./en";

const tr: Record<keyof typeof en, string> = {
  appBadge: "Yapay zeka destekli OCR",
  title: "Her şeyden metin çıkarın",
  subtitle: "Bir görsel veya PDF bırakın, saniyeler içinde temiz, düzenlenebilir metin elde edin.",
  uiLanguageLabel: "Arayüz dili",

  // Navigation
  navHome: "Ana Sayfa",
  navHistory: "Geçmiş",
  navOpenMenu: "Menüyü aç",
  navCloseMenu: "Menüyü kapat",

  // Camera
  cameraButton: "Kamera",
  cameraTitle: "Fotoğraf çek",
  cameraPermissionDenied: "Kamera erişimi reddedildi. Lütfen tarayıcı ayarlarından kamera erişimine izin verin.",
  cameraNotFound: "Bu cihazda kamera bulunamadı.",
  cameraError: "Kameraya erişilemedi. Lütfen tekrar deneyin.",
  cameraTryAgain: "Tekrar dene",

  uploadTitle: "Yükle",
  ocrLanguageLabel: "Dil",
  dropzoneTitle: "Sürükleyip bırakın veya yüklemek için tıklayın",
  dropzoneSubtitle: "Görsel veya PDF · 20 MB'a kadar",
  removeFile: "Dosyayı kaldır",

  pdfPagesHint:
    "Yalnızca seçili sayfaları çıkarmak için bir sayfaya dokunun. Tüm belgeyi çıkarmak için hepsini vurgulu bırakın.",
  pdfPagesSelected: "{total} sayfadan {selected} seçildi",
  pdfPagesAll: "{total} sayfanın tümü seçildi",
  pdfRenderingPreview: "Önizleme oluşturuluyor…",
  pdfSelectAll: "Tümünü seç",

  extractButton: "Metni çıkar",
  extractingButton: "Çıkarılıyor…",

  resultTitle: "Sonuç",
  copyButton: "Kopyala",
  copiedButton: "Kopyalandı",
  downloadButton: ".txt",
  resultPlaceholderLoading: "Dosyanız okunuyor…",
  resultPlaceholderEmpty: "Çıkarılan metin burada görünecek. Dilediğiniz gibi düzenleyebilirsiniz.",
  charactersLabel: "{count} karakter",

  historyTitle: "Geçmiş",
  historyClearAll: "Tümünü temizle",
  historyEmpty: "Son çıkarımlarınız burada görünecek.",
  historyLoad: "Yükle",
  historyCopy: "Kopyala",
  historyRemove: "Geçmişten kaldır",
  historyPreview: "Önizleme",
  historySave: "Kaydet",
  historySaved: "Geçmiş güncellendi",
  historyNoteLabel: "Not",
  historyNotePlaceholder: "Not ekleyin…",
  historyViewAll: "Tüm geçmişi görüntüle",
  historyPageTitle: "Kaydedilen geçmiş",
  historyPageSubtitle: "Çıkardığınız her şeyi görüntüleyin, arayın, düzenleyin ve paylaşın.",
  historySearchPlaceholder: "Dosya adı, metin veya nota göre ara…",
  historyBackHome: "OCR'a dön",
  historyNoResults: "Aramanızla eşleşen geçmiş öğesi yok.",

  detectedLanguageLabel: "%{confidence} {name}",

  shareButton: "Paylaş",
  shareVia: "Şununla paylaş",
  shareWhatsApp: "WhatsApp",
  shareTelegram: "Telegram",
  shareTwitter: "X (Twitter)",
  shareFacebook: "Facebook",
  shareEmail: "E-posta",

  footerText: "Mistral AI OCR ile çalışır",
  themeSwitchToLight: "Açık moda geç",
  themeSwitchToDark: "Koyu moda geç",
  socialInstagram: "Instagram",
  socialTwitter: "X (Twitter)",
  socialYoutube: "YouTube",
  socialWebsite: "Web sitesi",
  socialKofi: "Ko-fi",

  toastChooseFileFirst: "Lütfen önce bir dosya seçin.",
  toastCopiedToClipboard: "Panoya kopyalandı",
  toastCopyFailed: "Kopyalama başarısız oldu",
  toastCopied: "Kopyalandı",
  toastTextExtracted: "Metin çıkarıldı",
  toastCantUseFileTitle: "Bu dosya kullanılamıyor",
  toastUnsupportedFileType: "Desteklenmeyen dosya türü{type}. Bir görsel veya PDF yükleyin.",
  toastFileEmpty: "Bu dosya boş.",
  toastFileTooLarge: "Dosya {size} MB. Maksimum boyut 20 MB'dır.",
  toastSomethingWentWrong: "Bir şeyler ters gitti.",

  progressProcessingPages: "İşlenen sayfalar: {pages}",
  progressPagesDone: "{total} sayfadan {done} işlendi",
};

export default tr;
