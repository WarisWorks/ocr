import type en from "./en";

const ar: Record<keyof typeof en, string> = {
  appBadge: "تعرّف ضوئي بالذكاء الاصطناعي",
  title: "استخرج النص من أي شيء",
  subtitle: "أفلت صورة أو ملف PDF واحصل على نص نظيف قابل للتحرير خلال ثوانٍ.",
  uiLanguageLabel: "لغة الواجهة",

  // Navigation
  navHome: "الرئيسية",
  navHistory: "السجل",
  navOpenMenu: "فتح القائمة",
  navCloseMenu: "إغلاق القائمة",

  // Hero
  heroCtaPrimary: "ابدأ الاستخراج",
  heroCtaSecondary: "كيف يعمل",
  heroStatLanguages: "{count} لغة للواجهة",
  heroStatFree: "مجاني، بلا تسجيل",
  heroStatPrivate: "لا تُحفظ الملفات",

  // Camera
  cameraButton: "الكاميرا",
  cameraTitle: "التقاط صورة",
  cameraPermissionDenied: "تم رفض الوصول إلى الكاميرا. يُرجى السماح بذلك من إعدادات المتصفح.",
  cameraNotFound: "لم يتم العثور على كاميرا في هذا الجهاز.",
  cameraError: "تعذّر الوصول إلى الكاميرا. حاول مرة أخرى.",
  cameraTryAgain: "إعادة المحاولة",

  uploadTitle: "الرفع",
  ocrLanguageLabel: "اللغة",
  dropzoneTitle: "اسحب وأفلت أو انقر للرفع",
  dropzoneSubtitle: "صور أو PDF · حتى 20 ميغابايت",
  removeFile: "إزالة الملف",
  dropOverlayTitle: "أفلته في أي مكان",
  dropOverlaySubtitle: "أفلت الملف ليتم تحميل الصورة أو ملف PDF",

  pdfPagesHint:
    "انقر على صفحة لاستخراج الصفحات المحددة فقط. اترك الجميع محددًا لاستخراج المستند كاملًا.",
  pdfPagesSelected: "تم تحديد {selected} من أصل {total} صفحة",
  pdfPagesAll: "تم تحديد كل الصفحات الـ {total}",
  pdfRenderingPreview: "جارٍ إنشاء المعاينة…",
  pdfSelectAll: "تحديد الكل",

  extractButton: "استخراج النص",
  extractingButton: "جارٍ الاستخراج…",

  resultTitle: "النتيجة",
  copyButton: "نسخ",
  copiedButton: "تم النسخ",
  downloadButton: ".txt",
  downloadMdButton: ".md",
  resultPlaceholderLoading: "جارٍ قراءة ملفك…",
  resultPlaceholderEmpty: "سيظهر النص المستخرج هنا، ويمكنك تحريره بحرية.",
  charactersLabel: "{count} حرفًا",
  wordsLabel: "{count} كلمة",
  linesLabel: "{count} سطرًا",
  readingTimeLabel: "قراءة في {minutes} دقيقة",
  tabText: "النص",
  tabPreview: "معاينة",
  previewEmpty: "لا يوجد ما يمكن معاينته بعد.",
  listenButton: "استماع",
  listeningButton: "إيقاف",
  ttsUnsupported: "القراءة الصوتية غير مدعومة في هذا المتصفح.",

  historyTitle: "السجل",
  historyClearAll: "مسح الكل",
  historyEmpty: "ستظهر عمليات الاستخراج الأخيرة هنا.",
  historyLoad: "تحميل",
  historyCopy: "نسخ",
  historyRemove: "إزالة من السجل",
  historyPreview: "معاينة",
  historySave: "حفظ",
  historySaved: "تم تحديث السجل",
  historyNoteLabel: "ملاحظة",
  historyNotePlaceholder: "أضف ملاحظة…",
  historyViewAll: "عرض السجل كاملًا",
  historyPageTitle: "السجل المحفوظ",
  historyPageSubtitle: "تصفّح كل ما استخرجته وابحث فيه وحرّره وشاركه.",
  historySearchPlaceholder: "ابحث باسم الملف أو النص أو الملاحظة…",
  historyBackHome: "العودة إلى التعرّف الضوئي",
  historyNoResults: "لا توجد عناصر مطابقة لبحثك.",

  detectedLanguageLabel: "{confidence}% {name}",

  shareButton: "مشاركة",
  shareVia: "المشاركة عبر",
  shareWhatsApp: "واتساب",
  shareTelegram: "تيليغرام",
  shareTwitter: "إكس (تويتر)",
  shareFacebook: "فيسبوك",
  shareEmail: "البريد الإلكتروني",

  // Command palette
  cmdkButton: "بحث",
  cmdkPlaceholder: "اكتب أمرًا أو ابحث…",
  cmdkNoResults: "لا توجد نتائج.",
  cmdkGroupNavigation: "التنقل",
  cmdkGroupActions: "الإجراءات",
  cmdkGroupAppearance: "المظهر",
  cmdkGroupLanguage: "لغة الواجهة",
  cmdkToggleTheme: "تبديل الوضع الفاتح / الداكن",
  cmdkUpload: "رفع ملف",
  cmdkExtract: "استخراج النص",
  cmdkCopyResult: "نسخ النتيجة",
  cmdkClear: "مسح الملف الحالي",

  // Features
  featuresTitle: "مصمَّم للمستندات الحقيقية",
  featuresSubtitle: "خط اليد، المسح الضوئي، لقطات الشاشة، الكتب القديمة — نموذج واحد لكل الكتابات.",
  feature1Title: "كل أنظمة الكتابة",
  feature1Body:
    "يقرأ العربية والسيريلية والصينية واليابانية والكورية واللاتينية بالكفاءة نفسها، والأويغورية أيضًا.",
  feature2Title: "تحكّم على مستوى الصفحة",
  feature2Body: "عاين ملف PDF واختر الصفحات التي تحتاجها فقط، وتابع كل صفحة أثناء معالجتها.",
  feature3Title: "الحفاظ على التنسيق",
  feature3Body: "تعود العناوين والقوائم والجداول بصيغة Markdown، لا ككتلة نص واحدة.",
  feature4Title: "خصوصية افتراضية",
  feature4Body: "يبقى السجل والصور المصغّرة داخل متصفحك، ولا نحتفظ بأي شيء لدينا.",

  // How it works
  howTitle: "ثلاث خطوات",
  howSubtitle: "بلا حساب، بلا إعداد، بلا انتظار.",
  step1Title: "أضف ملفك",
  step1Body: "أفلت صورة أو ملف PDF، أو الصق من الحافظة، أو التقط صورة بالكاميرا.",
  step2Title: "دع الذكاء الاصطناعي يقرأ",
  step2Body: "تُعالج الصفحات بالتوازي، لذا تنتهي المستندات الطويلة بسرعة.",
  step3Title: "خذ النتيجة معك",
  step3Body: "حرّر مباشرة، ثم انسخ أو نزّل بصيغة ‎.txt‎ أو ‎.md‎ أو استمع أو شارك.",

  // FAQ
  faqTitle: "أسئلة شائعة",
  faq1Q: "هل هو مجاني فعلًا؟",
  faq1A:
    "نعم. بلا حساب وبلا بطاقة ائتمان وبلا حد لعدد الصفحات في المستند — حتى 20 ميغابايت لكل ملف.",
  faq2Q: "هل تحتفظون بملفاتي؟",
  faq2A:
    "لا. تُمرَّر الملفات مباشرة إلى نموذج التعرّف الضوئي ثم تُحذف، ويبقى سجلك داخل متصفحك وحده.",
  faq3Q: "هل يتعامل مع خط اليد والمطبوعات القديمة؟",
  faq3A:
    "غالبًا نعم. المسح الواضح جيد الإضاءة يعطي أفضل النتائج — أعد التقاط الصور الضبابية لتحسين الدقة كثيرًا.",

  footerText: "مدعوم بـ Mistral AI OCR",
  themeSwitchToLight: "التبديل إلى الوضع الفاتح",
  themeSwitchToDark: "التبديل إلى الوضع الداكن",
  socialInstagram: "إنستغرام",
  socialTwitter: "إكس (تويتر)",
  socialYoutube: "يوتيوب",
  socialWebsite: "الموقع",
  socialKofi: "Ko-fi",

  languageSearchPlaceholder: "ابحث عن لغة…",
  languageNoResults: "لم يتم العثور على اللغة.",
  backToTop: "العودة إلى الأعلى",

  toastChooseFileFirst: "يُرجى اختيار ملف أولًا.",
  toastCopiedToClipboard: "تم النسخ إلى الحافظة",
  toastCopyFailed: "تعذّر النسخ",
  toastCopied: "تم النسخ",
  toastTextExtracted: "تم استخراج النص",
  toastCantUseFileTitle: "لا يمكن استخدام هذا الملف",
  toastUnsupportedFileType: "نوع ملف غير مدعوم{type}. ارفع صورة أو ملف PDF.",
  toastFileEmpty: "هذا الملف فارغ.",
  toastFileTooLarge: "حجم الملف {size} ميغابايت. الحد الأقصى 20 ميغابايت.",
  toastSomethingWentWrong: "حدث خطأ ما.",
  toastPastedImage: "تم لصق صورة من الحافظة",

  progressProcessingPages: "جارٍ معالجة الصفحات: {pages}",
  progressPagesDone: "تمت معالجة {done} من أصل {total} صفحة",
};

export default ar;
