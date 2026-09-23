// Vendored from WarisWorks/uyghur-ocr src/correction @ 689c427.
// Do not edit here — change it upstream and run `node scripts/sync-uyghur-correction.mjs`.

export { normalize, describeNormalization, findAmbiguousCharacters } from './normalize';
export { analyze, suggestFor, applyCorrections } from './suggest';
export { getLexicon } from './lexicon';
export { isArabicScript } from './tokenize';
