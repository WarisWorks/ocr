/**
 * Strings for the searchable library (/library). English and Uyghur are
 * translated; the other interface languages use English until translated.
 */

export const libraryEn = {
  navLibrary: "Library",
  libraryTitle: "Digitized library",
  librarySubtitle: "Search the full text of digitized books. A word also finds its suffixed forms.",
  librarySearchPlaceholder: "Search words or phrases…",
  librarySearch: "Search",
  librarySmartSearch: "Smart search",
  librarySmartSearchHint:
    "Also finds passages with the same meaning, in any language. Downloads a ~120 MB model once; it runs on your device.",
  librarySmartLoading: "Loading the smart search model… {progress}%",
  librarySmartFailed: "Smart search could not load, so these are keyword results only.",
  libraryResultsCount: "{count} passages",
  libraryNoResults: "No passages found. Try a shorter word, or the start of a word.",
  libraryBooks: "Books",
  libraryBookPages: "{count} pages",
  libraryEmpty: "There are no books in the library yet.",
  libraryNotConfigured: "The library is not connected to a database yet.",
  libraryError: "The library could not be loaded. Please try again.",
  libraryPage: "Page {page}",
  libraryPages: "Pages {start}–{end}",
  libraryBack: "Back to the library",
  libraryFindInBook: "Search this book",
  librarySourceReviewed: "Reviewed",
  librarySourceProofread: "AI-proofread",
  librarySourceOcr: "OCR, not yet proofread",
  libraryAsk: "Ask",
  libraryAskPlaceholder: "Ask a question about these passages…",
  libraryAskHint: "Answers only from the passages found, with citations. Uses the AI service.",
  libraryAnswerTitle: "Answer",
  libraryAnswerFailed: "Could not get an answer. Please try again.",
} as const;

export const libraryUg: Record<keyof typeof libraryEn, string> = {
  navLibrary: "كۈتۈپخانا",
  libraryTitle: "رەقەملىك كۈتۈپخانا",
  librarySubtitle:
    "رەقەملەشتۈرۈلگەن كىتابلارنىڭ تولۇق تېكىستىدىن ئىزدەڭ. بىر سۆز ئۇنىڭ قوشۇمچىلىق شەكىللىرىنىمۇ تاپىدۇ.",
  librarySearchPlaceholder: "سۆز ياكى ئىبارە ئىزدەڭ…",
  librarySearch: "ئىزدەش",
  librarySmartSearch: "ئەقلىي ئىزدەش",
  librarySmartSearchHint:
    "مەنىسى ئوخشاش بۆلەكلەرنىمۇ ھەر قانداق تىلدا تاپىدۇ. تەخمىنەن 120 MB مودېل بىرلا قېتىم چۈشۈرۈلىدۇ، ئۈسكۈنىڭىزدە ئىشلەيدۇ.",
  librarySmartLoading: "ئەقلىي ئىزدەش مودېلى يۈكلىنىۋاتىدۇ… {progress}%",
  librarySmartFailed: "ئەقلىي ئىزدەش يۈكلەنمىدى، شۇڭا بۇلار پەقەت ئاچقۇچلۇق سۆز نەتىجىلىرى.",
  libraryResultsCount: "{count} بۆلەك",
  libraryNoResults: "ھېچقانداق بۆلەك تېپىلمىدى. قىسقىراق سۆز ياكى سۆزنىڭ بېشىنى سىناپ بېقىڭ.",
  libraryBooks: "كىتابلار",
  libraryBookPages: "{count} بەت",
  libraryEmpty: "كۈتۈپخانىدا تېخى كىتاب يوق.",
  libraryNotConfigured: "كۈتۈپخانا تېخى ساندانغا ئۇلانمىدى.",
  libraryError: "كۈتۈپخانا يۈكلەنمىدى. قايتا سىناڭ.",
  libraryPage: "{page}-بەت",
  libraryPages: "{start}–{end}-بەتلەر",
  libraryBack: "كۈتۈپخانىغا قايتىش",
  libraryFindInBook: "بۇ كىتابتىن ئىزدەش",
  librarySourceReviewed: "تەكشۈرۈلگەن",
  librarySourceProofread: "AI تۈزەتكەن",
  librarySourceOcr: "OCR، تېخى تۈزىتىلمىگەن",
  libraryAsk: "سوراش",
  libraryAskPlaceholder: "بۇ بۆلەكلەر توغرىسىدا سوئال سوراڭ…",
  libraryAskHint:
    "پەقەت تېپىلغان بۆلەكلەرگە ئاساسەن، مەنبەسىنى كۆرسىتىپ جاۋاب بېرىدۇ. AI مۇلازىمىتىنى ئىشلىتىدۇ.",
  libraryAnswerTitle: "جاۋاب",
  libraryAnswerFailed: "جاۋاب ئالغىلى بولمىدى. قايتا سىناڭ.",
};
