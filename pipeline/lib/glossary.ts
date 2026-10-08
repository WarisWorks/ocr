/**
 * The Uyghur orthography glossary and few-shot block used as the cached prefix
 * of the proofreading system prompt.
 *
 * This text is identical on every request, so it is a prompt-caching prefix:
 * the model reads it once per batch window at cache-read rates instead of full
 * price per page. Keep it byte-stable — any edit invalidates the cache.
 *
 * The rules below mirror the local Uyghur checker in
 * `src/lib/uyghur-correction/` and the orthography note the app's /api/ai route
 * already uses, so OCR corrections stay consistent across the product.
 */

export const UYGHUR_GLOSSARY = `Uyghur Arabic-script orthography reference (Uyghur Ereb Yéziqi):

Standard letters and the OCR confusions to correct toward them:
- ە (U+06D5) is the vowel "e"; do NOT write ه for it. ھ (U+06BE) is the consonant "h".
- ى (U+0649) is the vowel "i"; ئ (U+0626) is the hamza carrier before a word-initial vowel.
- ك (U+0643) is "k"; do NOT substitute the Persian ک (U+06A9).
- گ ڭ ژ چ پ are standard Uyghur letters; keep them.
- Digits may appear as Arabic-Indic (٠١٢٣٤٥٦٧٨٩) or Latin; keep whatever the page uses.

Common OCR failure modes in scanned Uyghur books:
- hamza carrier ئ dropped or merged into the following vowel.
- ە / ه and ى / ي confused by the recognizer.
- words split or joined across a line break; stray hyphenation at line ends.
- isolated/initial/medial letter forms misread as a different letter.

Reading direction: text is right-to-left. Preserve the original paragraph breaks,
line structure of verse/poetry, punctuation (including ، ؛ ؟ ۔), and any Latin or
numeric content exactly as positioned.`;

/**
 * One worked example so the model matches the required JSON shape and the
 * "fix only, never rewrite" behaviour. Kept short to stay inside the cached
 * prefix budget.
 */
export const PROOFREAD_FEWSHOT = `Example (illustrative):
OCR input:  "مەن كىتاب و قۇي- دۇم"
Correct output JSON:
{"text":"مەن كىتاب ئوقۇدۇم","uncertain_spans":[],"notes":"rejoined 'ئوقۇدۇم' split across the line; restored hamza carrier"}`;
