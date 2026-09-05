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
  cameraPermissionDenied:
    "カメラへのアクセスが拒否されました。ブラウザの設定でカメラへのアクセスを許可してください。",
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
  // Hero
  heroCtaPrimary: "テキスト抽出をはじめる",
  heroCtaSecondary: "使い方を見る",
  heroStatLanguages: "{count} 言語の UI",
  heroStatFree: "無料・登録不要",
  heroStatPrivate: "ファイルは保存しません",

  // Dropzone overlay
  dropOverlayTitle: "どこにでもドロップ",
  dropOverlaySubtitle: "離すと画像や PDF を読み込みます",

  // Result panel
  downloadMdButton: ".md",
  wordsLabel: "{count} 語",
  linesLabel: "{count} 行",
  readingTimeLabel: "約 {minutes} 分で読了",
  tabText: "テキスト",
  tabPreview: "プレビュー",
  previewEmpty: "プレビューできる内容がまだありません。",
  listenButton: "読み上げ",
  listeningButton: "停止",
  ttsUnsupported: "このブラウザは読み上げに対応していません。",

  // Command palette
  cmdkButton: "検索",
  cmdkPlaceholder: "コマンドを入力または検索…",
  cmdkNoResults: "該当する項目がありません。",
  cmdkGroupNavigation: "移動",
  cmdkGroupActions: "操作",
  cmdkGroupAppearance: "外観",
  cmdkGroupLanguage: "インターフェース言語",
  cmdkToggleTheme: "ライト / ダークを切り替え",
  cmdkUpload: "ファイルをアップロード",
  cmdkExtract: "テキストを抽出",
  cmdkCopyResult: "結果をコピー",
  cmdkClear: "現在のファイルをクリア",

  // Features
  featuresTitle: "実際の書類のために",
  featuresSubtitle: "手書き、スキャン、スクリーンショット、古書 — ひとつのモデルであらゆる文字を。",
  feature1Title: "あらゆる文字体系",
  feature1Body: "アラビア文字、キリル文字、CJK、ラテン文字を同等に認識。ウイグル語にも対応します。",
  feature2Title: "ページ単位の指定",
  feature2Body: "PDF をプレビューし、必要なページだけを選択。処理状況もその場で確認できます。",
  feature3Title: "レイアウトを維持",
  feature3Body: "見出し・箇条書き・表を Markdown として復元。ベタ書きのテキストにはなりません。",
  feature4Title: "既定でプライベート",
  feature4Body: "履歴とサムネイルはブラウザ内に保存。サーバー側には何も残しません。",

  // How it works
  howTitle: "3 ステップ",
  howSubtitle: "アカウント不要、設定不要、待ち時間なし。",
  step1Title: "ファイルを追加",
  step1Body: "画像や PDF をドロップ、クリップボードから貼り付け、カメラで撮影。",
  step2Title: "AI が読み取る",
  step2Body: "ページを並列処理するため、長い書類でもすぐに完了します。",
  step3Title: "そのまま活用",
  step3Body: "その場で編集し、コピー・.txt / .md で保存・読み上げ・共有ができます。",

  // FAQ
  faqTitle: "よくある質問",
  faq1Q: "本当に無料ですか？",
  faq1A:
    "はい。アカウントもクレジットカードも不要で、1 ファイル 20 MB までならページ数の制限もありません。",
  faq2Q: "ファイルは保存されますか？",
  faq2A:
    "いいえ。ファイルは OCR モデルに直接渡され、その後破棄されます。履歴はご自身のブラウザ内にのみ残ります。",
  faq3Q: "手書きや古い印刷物にも対応しますか？",
  faq3A:
    "多くの場合対応できます。明るく鮮明なスキャンほど精度が上がるため、ぼやけた写真は撮り直しをおすすめします。",

  // Language switcher
  languageSearchPlaceholder: "言語を検索…",
  languageNoResults: "該当する言語がありません。",
  backToTop: "先頭に戻る",

  toastPastedImage: "クリップボードから画像を貼り付けました",
};

export default ja;
