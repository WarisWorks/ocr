import type en from "./en";

const ko: Record<keyof typeof en, string> = {
  appBadge: "AI 기반 OCR",
  title: "무엇에서든 텍스트를 추출하세요",
  subtitle: "이미지나 PDF를 놓기만 하면 몇 초 만에 편집 가능한 깔끔한 텍스트가 나옵니다.",
  uiLanguageLabel: "인터페이스 언어",

  // Navigation
  navHome: "홈",
  navHistory: "기록",
  navOpenMenu: "메뉴 열기",
  navCloseMenu: "메뉴 닫기",

  // Hero
  heroCtaPrimary: "텍스트 추출 시작",
  heroCtaSecondary: "사용 방법",
  heroStatLanguages: "{count}개 인터페이스 언어",
  heroStatFree: "무료, 가입 불필요",
  heroStatPrivate: "파일은 저장되지 않음",

  // Camera
  cameraButton: "카메라",
  cameraTitle: "사진 촬영",
  cameraPermissionDenied:
    "카메라 접근이 거부되었습니다. 브라우저 설정에서 카메라 사용을 허용해 주세요.",
  cameraNotFound: "이 기기에서 카메라를 찾을 수 없습니다.",
  cameraError: "카메라에 접근할 수 없습니다. 다시 시도해 주세요.",
  cameraTryAgain: "다시 시도",

  uploadTitle: "업로드",
  ocrLanguageLabel: "언어",
  dropzoneTitle: "끌어다 놓거나 클릭해서 업로드",
  dropzoneSubtitle: "이미지 또는 PDF · 최대 20 MB",
  removeFile: "파일 삭제",
  dropOverlayTitle: "어디에나 놓으세요",
  dropOverlaySubtitle: "놓으면 이미지나 PDF를 불러옵니다",

  pdfPagesHint:
    "선택한 페이지만 추출하려면 페이지를 누르세요. 전체를 추출하려면 모두 선택된 상태로 두세요.",
  pdfPagesSelected: "전체 {total}쪽 중 {selected}쪽 선택됨",
  pdfPagesAll: "전체 {total}쪽 모두 선택됨",
  pdfRenderingPreview: "미리보기 생성 중…",
  pdfSelectAll: "전체 선택",

  extractButton: "텍스트 추출",
  extractingButton: "추출 중…",

  resultTitle: "결과",
  copyButton: "복사",
  copiedButton: "복사됨",
  downloadButton: ".txt",
  downloadMdButton: ".md",
  resultPlaceholderLoading: "파일을 읽는 중…",
  resultPlaceholderEmpty: "추출된 텍스트가 여기에 표시됩니다. 자유롭게 편집할 수 있습니다.",
  charactersLabel: "{count}자",
  wordsLabel: "{count} 단어",
  linesLabel: "{count} 줄",
  readingTimeLabel: "약 {minutes}분 분량",
  tabText: "텍스트",
  tabPreview: "미리보기",
  previewEmpty: "아직 미리볼 내용이 없습니다.",
  listenButton: "듣기",
  listeningButton: "중지",
  ttsUnsupported: "이 브라우저는 음성 읽기를 지원하지 않습니다.",

  historyTitle: "기록",
  historyClearAll: "모두 지우기",
  historyEmpty: "최근 추출 결과가 여기에 표시됩니다.",
  historyLoad: "불러오기",
  historyCopy: "복사",
  historyRemove: "기록에서 삭제",
  historyPreview: "미리보기",
  historySave: "저장",
  historySaved: "기록이 업데이트되었습니다",
  historyNoteLabel: "메모",
  historyNotePlaceholder: "메모 추가…",
  historyViewAll: "전체 기록 보기",
  historyPageTitle: "저장된 기록",
  historyPageSubtitle: "추출한 모든 내용을 찾아보고 검색·편집·공유하세요.",
  historySearchPlaceholder: "파일 이름, 텍스트 또는 메모로 검색…",
  historyBackHome: "OCR로 돌아가기",
  historyNoResults: "검색과 일치하는 기록이 없습니다.",

  detectedLanguageLabel: "{confidence}% {name}",

  shareButton: "공유",
  shareVia: "공유 방법",
  shareWhatsApp: "WhatsApp",
  shareTelegram: "Telegram",
  shareTwitter: "X (Twitter)",
  shareFacebook: "Facebook",
  shareEmail: "이메일",

  // Command palette
  cmdkButton: "검색",
  cmdkPlaceholder: "명령을 입력하거나 검색하세요…",
  cmdkNoResults: "결과가 없습니다.",
  cmdkGroupNavigation: "이동",
  cmdkGroupActions: "동작",
  cmdkGroupAppearance: "테마",
  cmdkGroupLanguage: "인터페이스 언어",
  cmdkToggleTheme: "라이트 / 다크 전환",
  cmdkUpload: "파일 업로드",
  cmdkExtract: "텍스트 추출",
  cmdkCopyResult: "결과 복사",
  cmdkClear: "현재 파일 지우기",

  // Features
  featuresTitle: "실제 문서를 위해 만들었습니다",
  featuresSubtitle: "손글씨, 스캔, 스크린샷, 오래된 책 — 하나의 모델로 모든 문자를.",
  feature1Title: "모든 문자 체계",
  feature1Body: "아랍 문자, 키릴 문자, CJK, 라틴 문자를 고르게 인식합니다. 위구르어도 지원합니다.",
  feature2Title: "페이지 단위 제어",
  feature2Body: "PDF를 미리 보고 필요한 페이지만 골라 처리 상황을 실시간으로 확인하세요.",
  feature3Title: "레이아웃 유지",
  feature3Body: "제목·목록·표가 뭉개진 텍스트가 아니라 Markdown으로 돌아옵니다.",
  feature4Title: "기본적으로 비공개",
  feature4Body: "기록과 썸네일은 브라우저에만 남습니다. 서버에는 아무것도 보관하지 않습니다.",

  // How it works
  howTitle: "세 단계",
  howSubtitle: "계정도, 설정도, 기다림도 없습니다.",
  step1Title: "파일 추가",
  step1Body: "이미지나 PDF를 놓거나, 클립보드에서 붙여넣거나, 카메라로 촬영하세요.",
  step2Title: "AI가 읽습니다",
  step2Body: "페이지를 병렬로 처리하므로 긴 문서도 빠르게 끝납니다.",
  step3Title: "그대로 활용",
  step3Body: "바로 편집한 뒤 복사하거나 .txt·.md로 저장하고, 듣거나 공유하세요.",

  // FAQ
  faqTitle: "자주 묻는 질문",
  faq1Q: "정말 무료인가요?",
  faq1A: "네. 계정도 카드도 필요 없고 문서당 페이지 제한도 없습니다 — 파일당 최대 20 MB입니다.",
  faq2Q: "파일을 보관하나요?",
  faq2A: "아니요. 파일은 OCR 모델로 바로 전달된 뒤 폐기됩니다. 기록은 본인 브라우저에만 남습니다.",
  faq3Q: "손글씨나 오래된 인쇄물도 되나요?",
  faq3A:
    "대체로 가능합니다. 밝고 선명한 스캔일수록 정확도가 높으니 흐린 사진은 다시 촬영해 보세요.",

  footerText: "Mistral AI OCR 제공",
  themeSwitchToLight: "라이트 모드로 전환",
  themeSwitchToDark: "다크 모드로 전환",
  socialInstagram: "Instagram",
  socialTwitter: "X (Twitter)",
  socialYoutube: "YouTube",
  socialWebsite: "웹사이트",
  socialKofi: "Ko-fi",

  languageSearchPlaceholder: "언어 검색…",
  languageNoResults: "언어를 찾을 수 없습니다.",
  backToTop: "맨 위로",

  toastChooseFileFirst: "먼저 파일을 선택해 주세요.",
  toastCopiedToClipboard: "클립보드에 복사했습니다",
  toastCopyFailed: "복사하지 못했습니다",
  toastCopied: "복사됨",
  toastTextExtracted: "텍스트를 추출했습니다",
  toastCantUseFileTitle: "이 파일은 사용할 수 없습니다",
  toastUnsupportedFileType: "지원하지 않는 파일 형식입니다{type}. 이미지나 PDF를 올려 주세요.",
  toastFileEmpty: "이 파일은 비어 있습니다.",
  toastFileTooLarge: "파일 크기가 {size} MB입니다. 최대 20 MB까지 가능합니다.",
  toastSomethingWentWrong: "문제가 발생했습니다.",
  toastPastedImage: "클립보드에서 이미지를 붙여넣었습니다",

  progressProcessingPages: "처리 중인 페이지: {pages}",
  progressPagesDone: "{total}쪽 중 {done}쪽 처리됨",
};

export default ko;
