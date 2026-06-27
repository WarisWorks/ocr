import type en from "./en";

const ja: Record<keyof typeof en, string> = {
  appBadge: "AI搭載OCR",
  title: "あらゆるテキストを抽出",
  subtitle: "画像やPDFをドロップするだけで、数秒でクリーンな編集可能なテキストを取得できます。",
  uiLanguageLabel: "表示言語",

  // Navigation
  navHome: "ホーム",
  navHistory: "履歴",
  navOpenMenu: "メニューを開く",
  navCloseMenu: "メニューを閉じる",

  // Camera
  cameraButton: "カメラ",
  cameraTitle: "写真を撮る",
  cameraPermissionDenied: "カメラへのアクセスが拒否されました。ブラウザの設定でカメラへのアクセスを許可してください。",
  cameraNotFound: "このデバイスにカメラが見つかりませんでした。",
  cameraError: "カメラにアクセスできませんでした。もう一度お試しください。",
  cameraTryAgain: "再試行",

  uploadTitle: "アップロード",
  ocrLanguageLabel: "言語",
  dropzoneTitle: "ドラッグ&ドロップ、またはクリックしてアップロード",
  dropzoneSubtitle: "画像またはPDF・最大20MB",
  removeFile: "ファイルを削除",

  pdfPagesHint:
    "ページをタップすると選択したページのみ抽出されます。すべて選択したままにすると文書全体を抽出します。",
  pdfPagesSelected: "{total}ページ中{selected}ページを選択",
  pdfPagesAll: "{total}ページすべてを選択",
  pdfRenderingPreview: "プレビューを生成中…",
  pdfSelectAll: "すべて選択",

  extractButton: "テキストを抽出",
  extractingButton: "抽出中…",

  resultTitle: "結果",
  copyButton: "コピー",
  copiedButton: "コピーしました",
  downloadButton: ".txt",
  resultPlaceholderLoading: "ファイルを読み込み中…",
  resultPlaceholderEmpty: "抽出されたテキストがここに表示されます。自由に編集できます。",
  charactersLabel: "{count} 文字",

  historyTitle: "履歴",
  historyClearAll: "すべて削除",
  historyEmpty: "最近の抽出結果がここに表示されます。",
  historyLoad: "読み込む",
  historyCopy: "コピー",
  historyRemove: "履歴から削除",
  historyPreview: "プレビュー",
  historySave: "保存",
  historySaved: "履歴を更新しました",
  historyNoteLabel: "メモ",
  historyNotePlaceholder: "メモを追加…",
  historyViewAll: "すべての履歴を見る",
  historyPageTitle: "保存された履歴",
  historyPageSubtitle: "抽出したすべてのテキストを閲覧、検索、編集、共有できます。",
  historySearchPlaceholder: "ファイル名、テキスト、メモで検索…",
  historyBackHome: "OCRに戻る",
  historyNoResults: "検索に一致する履歴がありません。",

  detectedLanguageLabel: "{confidence}% {name}",

  shareButton: "共有",
  shareVia: "共有方法",
  shareWhatsApp: "WhatsApp",
  shareTelegram: "Telegram",
  shareTwitter: "X（Twitter）",
  shareFacebook: "Facebook",
  shareEmail: "メール",

  footerText: "Mistral AI OCR提供",
  themeSwitchToLight: "ライトモードに切り替え",
  themeSwitchToDark: "ダークモードに切り替え",
  socialInstagram: "Instagram",
  socialTwitter: "X（Twitter）",
  socialYoutube: "YouTube",
  socialWebsite: "ウェブサイト",
  socialKofi: "Ko-fi",

  toastChooseFileFirst: "まずファイルを選択してください。",
  toastCopiedToClipboard: "クリップボードにコピーしました",
  toastCopyFailed: "コピーに失敗しました",
  toastCopied: "コピーしました",
  toastTextExtracted: "テキストを抽出しました",
  toastCantUseFileTitle: "このファイルは使用できません",
  toastUnsupportedFileType:
    "サポートされていないファイル形式です{type}。画像またはPDFをアップロードしてください。",
  toastFileEmpty: "このファイルは空です。",
  toastFileTooLarge: "ファイルサイズは{size}MBです。最大サイズは20MBです。",
  toastSomethingWentWrong: "問題が発生しました。",

  progressProcessingPages: "処理中のページ: {pages}",
  progressPagesDone: "{total}ページ中{done}ページ処理済み",
};

export default ja;
