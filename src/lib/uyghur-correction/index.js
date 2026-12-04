// Vendored from WarisWorks/uyghur-ocr src/correction @ 8f489ed.
// Do not edit here — change it upstream and run `node scripts/sync-uyghur-correction.mjs`.

export { normalize, describeNormalization, findAmbiguousCharacters } from './normalize';
export { analyze, suggestFor, applyCorrections } from './suggest';
export { getLexicon } from './lexicon';
export { ensureFullLexicon } from './lexiconLoader';
export { isArabicScript } from './tokenize';
