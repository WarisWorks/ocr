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
  cameraPermissionDenied:
    "Kamera erişimi reddedildi. Lütfen tarayıcı ayarlarından kamera erişimine izin verin.",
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
  toastFileTooLarge: "Dosya {size} MB. Maksimum boyut {max} MB'dır.",
  toastSomethingWentWrong: "Bir şeyler ters gitti.",

  progressProcessingPages: "İşlenen sayfalar: {pages}",
  progressPagesDone: "{total} sayfadan {done} işlendi",
  // Hero
  heroCtaPrimary: "Metin çıkarmaya başla",
  heroCtaSecondary: "Nasıl çalışır",
  heroStatLanguages: "{count} arayüz dili",
  heroStatFree: "Ücretsiz, kayıt yok",
  heroStatPrivate: "Dosyalar saklanmaz",

  // Dropzone overlay
  dropOverlayTitle: "İstediğin yere bırak",
  dropOverlaySubtitle: "Bırakınca görselin veya PDF'in yüklenir",

  // Result panel
  downloadMdButton: ".md",
  wordsLabel: "{count} kelime",
  linesLabel: "{count} satır",
  readingTimeLabel: "{minutes} dk okuma",
  tabText: "Metin",
  tabPreview: "Önizleme",
  previewEmpty: "Henüz önizlenecek bir şey yok.",
  listenButton: "Dinle",
  listeningButton: "Durdur",
  ttsUnsupported: "Bu tarayıcı sesli okumayı desteklemiyor.",

  // Command palette
  cmdkButton: "Ara",
  cmdkPlaceholder: "Bir komut yaz veya ara…",
  cmdkNoResults: "Sonuç bulunamadı.",
  cmdkGroupNavigation: "Gezinme",
  cmdkGroupActions: "Eylemler",
  cmdkGroupAppearance: "Görünüm",
  cmdkGroupLanguage: "Arayüz dili",
  cmdkToggleTheme: "Açık / koyu tema",
  cmdkUpload: "Dosya yükle",
  cmdkExtract: "Metni çıkar",
  cmdkCopyResult: "Sonucu kopyala",
  cmdkClear: "Geçerli dosyayı temizle",

  // Features
  featuresTitle: "Gerçek belgeler için",
  featuresSubtitle:
    "El yazısı, tarama, ekran görüntüsü, eski kitaplar — tek model, tüm yazı sistemleri.",
  feature1Title: "Her yazı sistemi",
  feature1Body: "Arap, Kiril, CJK ve Latin yazılarını aynı başarıyla okur — Uygurca dahil.",
  feature2Title: "Sayfa düzeyinde denetim",
  feature2Body: "PDF'i önizle, yalnızca gereken sayfaları seç ve her birini anlık olarak izle.",
  feature3Title: "Düzen korunur",
  feature3Body:
    "Başlıklar, listeler ve tablolar düz metin yığını olarak değil Markdown olarak döner.",
  feature4Title: "Varsayılan olarak gizli",
  feature4Body:
    "Geçmiş ve küçük görseller tarayıcında kalır. Bizim tarafımızda hiçbir şey tutulmaz.",

  // How it works
  howTitle: "Üç adım",
  howSubtitle: "Hesap yok, kurulum yok, bekleme yok.",
  step1Title: "Dosyanı ekle",
  step1Body: "Görsel ya da PDF bırak, panodan yapıştır veya kameranla çek.",
  step2Title: "Yapay zekâ okusun",
  step2Body: "Sayfalar paralel işlenir, böylece uzun belgeler hızla biter.",
  step3Title: "Yanında götür",
  step3Body: "Yerinde düzenle; kopyala, .txt veya .md olarak indir, dinle ya da paylaş.",

  // FAQ
  faqTitle: "Sorular",
  faq1Q: "Gerçekten ücretsiz mi?",
  faq1A:
    "Evet. Hesap yok, kredi kartı yok, belge başına sayfa sınırı yok — dosya başına 20 MB'a kadar.",
  faq2Q: "Dosyalarımı saklıyor musunuz?",
  faq2A:
    "Hayır. Dosyalar doğrudan OCR modeline iletilir ve ardından silinir. Geçmişin yalnızca kendi tarayıcında durur.",
  faq3Q: "El yazısı ve eski baskılarla başa çıkar mı?",
  faq3A:
    "Genellikle evet. Temiz ve iyi aydınlatılmış taramalar en iyi sonucu verir — bulanık fotoğrafları yeniden çekmek doğruluğu belirgin artırır.",

  // Language switcher
  languageSearchPlaceholder: "Dil ara…",
  languageNoResults: "Dil bulunamadı.",
  backToTop: "Başa dön",

  toastPastedImage: "Panodan görsel yapıştırıldı",

  // Batch queue, exports, AI tools, history import/export
  queueTitle: "Dosyalar",
  queueAddFiles: "Dosya ekle",
  queueRemove: "Kuyruktan kaldır",
  queueStatusIdle: "Hazır",
  queueStatusQueued: "Sırada",
  queueStatusProcessing: "Okunuyor…",
  queueStatusDone: "Tamamlandı",
  queueStatusError: "Başarısız",
  queuePagesProgress: "{done}/{total} sayfa",
  extractAllButton: "Tümünü çıkar ({count})",
  toastBatchDone: "{count} dosya çıkarıldı",
  toastFromCache: "{count} sayfa tarayıcı önbelleğinden kullanıldı — yükleme gerekmedi",
  toastSomePagesFailed: "Bazı sayfalar okunamadı: {pages}",
  largePdfHint: "Büyük PDF — sayfalar tarayıcınızda işlenip tek tek yüklenir.",
  tabPages: "Sayfalar",
  pagesViewHint: "Küçük resimler arasında bulmak için bir sayfanın üzerine gelin.",
  pageLabel: "Sayfa {page}",
  exportButton: "Dışa aktar",
  exportMarkdown: "Markdown (.md)",
  exportDocx: "Word (.docx)",
  exportPdf: "PDF (yazdır)",
  exportJson: "JSON (yapılandırılmış)",
  exportCsv: "Tablolar (.csv)",
  exportZip: "Markdown + görseller (.zip)",
  exportNoTables: "Bu sonuçta tablo bulunamadı.",
  exportFailed: "Dışa aktarma başarısız",
  aiActionsLabel: "Yapay zekâ araçları",
  aiSummarize: "Özetle",
  aiTranslate: "Çevir",
  aiFix: "OCR hatalarını düzelt",
  aiExtract: "Alanları çıkar",
  aiTranslateTo: "Çeviri dili",
  aiFieldsPlaceholder: "Alanlar (isteğe bağlı): tarih, toplam, ad…",
  aiRun: "Çalıştır",
  aiTitleSummarize: "Özet",
  aiTitleTranslate: "Çeviri",
  aiTitleFix: "Düzeltilmiş metin",
  aiTitleExtract: "Çıkarılan alanlar",
  aiReplace: "Metni değiştir",
  aiDownloadCsv: "CSV indir",
  aiClose: "Kapat",
  aiPrivacyNote:
    "Yapay zekâ araçları metni işlenmesi için Mistral AI'a gönderir. Hiçbir şey saklanmaz.",
  aiLocalCleanup:
    "Uygurca denetimi: {fixes} güvenli düzeltme yerelde uygulandı, {flags} kelime yapay zekâ incelemesi için işaretlendi.",
  aiFailed: "Yapay zekâ isteği başarısız oldu.",
  aiTextTooLong: "Metin yapay zekâ araçları için çok uzun (en fazla {max} karakter).",
  historyExport: "Dışa aktar",
  historyImport: "İçe aktar",
  toastHistoryImported: "{total} kayıttan {added} yeni kayıt içe aktarıldı",
  toastHistoryImportFailed: "Bu dosya içe aktarılamadı",
  cmdkGroupHistory: "Geçmiş",
};

export default tr;
