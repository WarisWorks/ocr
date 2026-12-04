#!/usr/bin/env node
/**
 * Vendor the Uyghur correction engine, and the OCR layout modules (line
 * recovery, structure detection), from the uyghur-ocr app.
 *
 * Both UyghurAI OCR apps use the same engine; uyghur-ocr is where it is
 * developed and tested. This copies the pure modules (no storage, no UI) into
 * `src/lib/uyghur-correction/` and stamps each file with its source commit, so
 * it is always clear which version is vendored.
 *
 * Usage:
 *   node scripts/sync-uyghur-correction.mjs [path/to/uyghur-ocr]
 *
 * Defaults to a sibling checkout at ../uyghur-ocr.
 */

import { execFileSync } from "node:child_process";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(process.argv[2] ?? join(root, "..", "uyghur-ocr"));
const from = join(source, "src", "correction");
const to = join(root, "src", "lib", "uyghur-correction");

// Pure modules only: the corpus recorder and personal dictionary depend on
// browser storage and belong to the on-device app.
const FILES = [
  "normalize.js",
  "tokenize.js",
  "distance.js",
  "confusions.js",
  "morphology.js",
  "lexicon.js",
  "suggest.js",
  "lexiconLoader.js",
  "data/roots.js",
];

let commit = "unknown";
try {
  commit = execFileSync("git", ["-C", source, "rev-parse", "--short", "HEAD"]).toString().trim();
} catch {
  // Not a git checkout; the stamp says so.
}

const stamp = `// Vendored from WarisWorks/uyghur-ocr src/correction @ ${commit}.\n// Do not edit here — change it upstream and run \`node scripts/sync-uyghur-correction.mjs\`.\n\n`;

for (const file of FILES) {
  const body = await readFile(join(from, file), "utf8");
  await mkdir(dirname(join(to, file)), { recursive: true });
  await writeFile(join(to, file), stamp + body);
  console.log(`synced ${file}`);
}

await writeFile(
  join(to, "index.js"),
  `${stamp}export { normalize, describeNormalization, findAmbiguousCharacters } from './normalize';
export { analyze, suggestFor, applyCorrections } from './suggest';
export { getLexicon } from './lexicon';
export { ensureFullLexicon } from './lexiconLoader';
export { isArabicScript } from './tokenize';
`,
);
// Layout modules: skipped-line recovery and structure detection. Pure JS that
// takes Tesseract's own result shapes, so it runs unchanged on this app's worker.
const layoutTo = join(root, "src", "lib", "ocr-layout");
await mkdir(layoutTo, { recursive: true });
const layoutStamp = stamp.replace("src/correction", "src/ocr");
for (const file of ["recovery.js", "structure.js"]) {
  const body = await readFile(join(source, "src", "ocr", file), "utf8");
  await writeFile(join(layoutTo, file), layoutStamp + body);
  console.log(`synced ocr/${file}`);
}

// The 60k-word list the loader fetches at /lexicon/ug-wiki.tsv, and its
// attribution (Wikipedia text, CC BY-SA).
await mkdir(join(root, "public", "lexicon"), { recursive: true });
for (const file of ["ug-wiki.tsv", "ATTRIBUTION.txt"]) {
  await copyFile(join(source, "public", "lexicon", file), join(root, "public", "lexicon", file));
  console.log(`copied public/lexicon/${file}`);
}

console.log(`\nVendored uyghur-ocr@${commit} into src/lib/uyghur-correction/`);
