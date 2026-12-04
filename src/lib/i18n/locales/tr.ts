import type en from "./en";
import { libraryTr } from "./library";

const tr: Record<keyof typeof en, string> = {
  ...libraryTr,
  cleanSymbols: "Simgeleri temizle",
  cleanupHint:
    "Cihazınızda ücretsiz temizlik. Belirgin simge hatalarını kaldırır; sonucu kontrol edin.",
  cleanupDone: "Simgeler temizlendi. Düzenlemeden önce değişiklikleri kontrol edin veya geri alın.",
  cleanupNoChanges: "Belirgin simge hatası bulunamadı.",
  cleanupUndo: "Temizliği geri al",
  cleanupRestored: "Orijinal metin geri yüklendi.",
  appBadge: "Ücretsiz tarayıcı OCR",
  title: "Her şeyden metin çıkarın",
  subtitle: "Bir görsel veya PDF bırakın, saniyeler içinde temiz, düzenlenebilir metin elde edin.",
  ocrCombinedLanguage: "Uygurca + İngilizce",
  ocrLocalHint:
    "Cihazınızda ücretsiz tarama. İlk kullanımda dil verileri indirilir; iyi sonuç için belge dilini seçin.",
  ocrLoading: "Tarayıcı hazırlanıyor… {progress}%",
  ocrRecognizing: "Sayfa {page} okunuyor… {progress}%",
  ocrDownloadFailed: "Tarayıcı hazırlanamadı. İnternet bağlantınızı kontrol edip yeniden deneyin.",
  ocrImageUnreadable: "Bu tarayıcı görseli açamadı. PNG veya JPEG dosyası deneyin.",
  ocrReadingFailed: "Bu sayfa okunamadı. Daha net bir tarama veya farklı bir dil deneyin.",
  ocrNoText: "Metin bulunamadı. Belge dilini seçin veya daha net bir tarama deneyin.",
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
  dropzoneSubtitle: "Görseller 50 MB / PDF 200 MB’a kadar",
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

  footerText: "Tesseract.js ile ücretsiz tarama",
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
  heroStatPrivate: "Dosyalar cihazınızda kalır",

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
  featuresSubtitle: "Basılı taramalar, ekran görüntüleri ve PDF’ler cihazınızda okunur.",
  feature1Title: "Her yazı sistemi",
  feature1Body: "Uygurca dahil Arap, Kiril, CJK ve Latin yazılarındaki 17 dilden birini seçin.",
  feature2Title: "Sayfa düzeyinde denetim",
  feature2Body: "PDF'i önizle, yalnızca gereken sayfaları seç ve her birini anlık olarak izle.",
  feature3Title: "Düzenlenebilir metin",
  feature3Body:
    "Çıkarılan metni okuyun, düzeltin ve dışa aktarın. Karmaşık düzenler düzenleme gerektirebilir.",
  feature4Title: "Varsayılan olarak gizli",
  feature4Body:
    "Taramalar cihazınızda kalır. Geçmiş ve küçük resimler yalnızca tarayıcınızda saklanır.",

  // How it works
  howTitle: "Üç adım",
  howSubtitle: "Hesap veya ödeme gerekmez.",
  step1Title: "Dosyanı ekle",
  step1Body: "Görsel ya da PDF bırak, panodan yapıştır veya kameranla çek.",
  step2Title: "Cihazınızda okuyun",
  step2Body: "PDF sayfaları ilerleme göstergesi ve yerel önbellekle tek tek okunur.",
  step3Title: "Yanında götür",
  step3Body: "Yerinde düzenle; kopyala, .txt veya .md olarak indir, dinle ya da paylaş.",

  // FAQ
  faqTitle: "Sorular",
  faq1Q: "Gerçekten ücretsiz mi?",
  faq1A:
    "Evet. Tarama hesap, kart veya OCR API ücreti olmadan cihazınızda çalışır. Görseller 50 MB, PDF’ler 200 MB’a kadar olabilir.",
  faq2Q: "Dosyalarımı saklıyor musunuz?",
  faq2A:
    "Tarama dosyalarınızı yüklemez. Geçmiş tarayıcınızda kalır. İsteğe bağlı AI araçları kullanıldığında metni sağlayıcıya gönderir.",
  faq3Q: "El yazısı ve eski baskılarla başa çıkar mı?",
  faq3A:
    "Basılı metin en iyi sonucu verir. El yazısı, solmuş kitaplar ve karmaşık düzenler elle düzeltme gerektirebilir. Belge dilini ve net bir taramayı seçin.",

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
  queueDownloadAll: "Tümünü indir (.zip)",
  toastSharedFiles: "Paylaşılan {count} dosya eklendi",
  toastFromCache: "{count} sayfa tarayıcı önbelleğinden kullanıldı — yükleme gerekmedi",
  toastSomePagesFailed: "Bazı sayfalar okunamadı: {pages}",
  largePdfHint: "PDF sayfaları cihazınızda tek tek okunur.",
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
