// Vendored from WarisWorks/uyghur-ocr src/correction @ ffccc59.
// Do not edit here — change it upstream and run `node scripts/sync-uyghur-correction.mjs`.

export { normalize, describeNormalization, findAmbiguousCharacters } from './normalize';
export { analyze, suggestFor, applyCorrections } from './suggest';
export { getLexicon } from './lexicon';
export { ensureFullLexicon } from './lexiconLoader';
export { isArabicScript } from './tokenize';
