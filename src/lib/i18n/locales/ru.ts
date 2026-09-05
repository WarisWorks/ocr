import type en from "./en";

const ru: Record<keyof typeof en, string> = {
  appBadge: "OCR на базе ИИ",
  title: "Извлекайте текст из чего угодно",
  subtitle: "Перетащите изображение или PDF и получите чистый редактируемый текст за секунды.",
  uiLanguageLabel: "Язык интерфейса",

  // Navigation
  navHome: "Главная",
  navHistory: "История",
  navOpenMenu: "Открыть меню",
  navCloseMenu: "Закрыть меню",

  // Hero
  heroCtaPrimary: "Начать распознавание",
  heroCtaSecondary: "Как это работает",
  heroStatLanguages: "{count} языков интерфейса",
  heroStatFree: "Бесплатно, без регистрации",
  heroStatPrivate: "Файлы не сохраняются",

  // Camera
  cameraButton: "Камера",
  cameraTitle: "Сделать снимок",
  cameraPermissionDenied: "Доступ к камере запрещён. Разрешите его в настройках браузера.",
  cameraNotFound: "На этом устройстве камера не найдена.",
  cameraError: "Не удалось получить доступ к камере. Попробуйте ещё раз.",
  cameraTryAgain: "Повторить",

  uploadTitle: "Загрузка",
  ocrLanguageLabel: "Язык",
  dropzoneTitle: "Перетащите или нажмите, чтобы загрузить",
  dropzoneSubtitle: "Изображения или PDF · до 20 МБ",
  removeFile: "Удалить файл",
  dropOverlayTitle: "Бросайте куда угодно",
  dropOverlaySubtitle: "Отпустите, чтобы загрузить изображение или PDF",

  pdfPagesHint:
    "Нажмите на страницу, чтобы распознать только выбранные. Оставьте все выделенными для всего документа.",
  pdfPagesSelected: "Выбрано {selected} из {total} страниц",
  pdfPagesAll: "Выбраны все {total} страниц",
  pdfRenderingPreview: "Готовим предпросмотр…",
  pdfSelectAll: "Выбрать все",

  extractButton: "Извлечь текст",
  extractingButton: "Извлекаем…",

  resultTitle: "Результат",
  copyButton: "Копировать",
  copiedButton: "Скопировано",
  downloadButton: ".txt",
  downloadMdButton: ".md",
  resultPlaceholderLoading: "Читаем ваш файл…",
  resultPlaceholderEmpty: "Здесь появится распознанный текст — его можно свободно редактировать.",
  charactersLabel: "{count} символов",
  wordsLabel: "{count} слов",
  linesLabel: "{count} строк",
  readingTimeLabel: "{minutes} мин чтения",
  tabText: "Текст",
  tabPreview: "Предпросмотр",
  previewEmpty: "Пока нечего показывать.",
  listenButton: "Прослушать",
  listeningButton: "Стоп",
  ttsUnsupported: "Этот браузер не поддерживает озвучивание текста.",

  historyTitle: "История",
  historyClearAll: "Очистить всё",
  historyEmpty: "Здесь появятся ваши последние распознавания.",
  historyLoad: "Загрузить",
  historyCopy: "Копировать",
  historyRemove: "Убрать из истории",
  historyPreview: "Просмотр",
  historySave: "Сохранить",
  historySaved: "История обновлена",
  historyNoteLabel: "Заметка",
  historyNotePlaceholder: "Добавьте заметку…",
  historyViewAll: "Вся история",
  historyPageTitle: "Сохранённая история",
  historyPageSubtitle: "Просматривайте, ищите, редактируйте и делитесь всем, что вы распознали.",
  historySearchPlaceholder: "Поиск по имени файла, тексту или заметке…",
  historyBackHome: "Назад к OCR",
  historyNoResults: "Ничего не найдено по вашему запросу.",

  detectedLanguageLabel: "{confidence}% {name}",

  shareButton: "Поделиться",
  shareVia: "Поделиться через",
  shareWhatsApp: "WhatsApp",
  shareTelegram: "Telegram",
  shareTwitter: "X (Twitter)",
  shareFacebook: "Facebook",
  shareEmail: "Эл. почта",

  // Command palette
  cmdkButton: "Поиск",
  cmdkPlaceholder: "Введите команду или запрос…",
  cmdkNoResults: "Ничего не найдено.",
  cmdkGroupNavigation: "Навигация",
  cmdkGroupActions: "Действия",
  cmdkGroupAppearance: "Оформление",
  cmdkGroupLanguage: "Язык интерфейса",
  cmdkToggleTheme: "Светлая / тёмная тема",
  cmdkUpload: "Загрузить файл",
  cmdkExtract: "Извлечь текст",
  cmdkCopyResult: "Скопировать результат",
  cmdkClear: "Очистить текущий файл",

  // Features
  featuresTitle: "Создано для реальных документов",
  featuresSubtitle:
    "Рукописи, сканы, скриншоты, старые книги — одна модель для всех письменностей.",
  feature1Title: "Любая письменность",
  feature1Body:
    "Арабица, кириллица, иероглифы и латиница читаются одинаково хорошо — включая уйгурский.",
  feature2Title: "Контроль по страницам",
  feature2Body:
    "Посмотрите PDF, выберите только нужные страницы и следите за обработкой в реальном времени.",
  feature3Title: "Разметка сохраняется",
  feature3Body: "Заголовки, списки и таблицы возвращаются как Markdown, а не сплошной текст.",
  feature4Title: "Приватность по умолчанию",
  feature4Body:
    "История и миниатюры остаются в вашем браузере. На нашей стороне ничего не хранится.",

  // How it works
  howTitle: "Три шага",
  howSubtitle: "Без аккаунта, без настройки, без ожидания.",
  step1Title: "Добавьте файл",
  step1Body: "Перетащите изображение или PDF, вставьте из буфера обмена или снимите на камеру.",
  step2Title: "ИИ читает",
  step2Body: "Страницы обрабатываются параллельно, поэтому длинные документы готовы быстро.",
  step3Title: "Забирайте результат",
  step3Body:
    "Отредактируйте на месте, затем скопируйте, скачайте в .txt или .md, прослушайте или поделитесь.",

  // FAQ
  faqTitle: "Вопросы",
  faq1Q: "Это правда бесплатно?",
  faq1A: "Да. Без аккаунта, без карты и без лимита страниц в документе — до 20 МБ на файл.",
  faq2Q: "Вы храните мои файлы?",
  faq2A:
    "Нет. Файлы передаются прямо в модель OCR и удаляются. История остаётся только в вашем браузере.",
  faq3Q: "Справится ли он с рукописями и старой печатью?",
  faq3A:
    "Обычно да. Чёткие, хорошо освещённые сканы дают лучший результат — переснимите размытые фото, и точность заметно вырастет.",

  footerText: "Работает на Mistral AI OCR",
  themeSwitchToLight: "Переключить на светлую тему",
  themeSwitchToDark: "Переключить на тёмную тему",
  socialInstagram: "Instagram",
  socialTwitter: "X (Twitter)",
  socialYoutube: "YouTube",
  socialWebsite: "Сайт",
  socialKofi: "Ko-fi",

  languageSearchPlaceholder: "Поиск языка…",
  languageNoResults: "Язык не найден.",
  backToTop: "Наверх",

  toastChooseFileFirst: "Сначала выберите файл.",
  toastCopiedToClipboard: "Скопировано в буфер обмена",
  toastCopyFailed: "Не удалось скопировать",
  toastCopied: "Скопировано",
  toastTextExtracted: "Текст извлечён",
  toastCantUseFileTitle: "Этот файл не подходит",
  toastUnsupportedFileType: "Неподдерживаемый тип файла{type}. Загрузите изображение или PDF.",
  toastFileEmpty: "Этот файл пуст.",
  toastFileTooLarge: "Размер файла {size} МБ. Максимум — 20 МБ.",
  toastSomethingWentWrong: "Что-то пошло не так.",
  toastPastedImage: "Изображение вставлено из буфера обмена",

  progressProcessingPages: "Обрабатываются страницы: {pages}",
  progressPagesDone: "Обработано {done} из {total} страниц",
};

export default ru;
