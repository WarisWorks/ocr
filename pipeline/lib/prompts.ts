/**
 * Prompt construction for the Claude proofreading and QA stages.
 *
 * The system prompt is static (so it caches) and strict: fix OCR errors only,
 * never paraphrase, modernize spelling, translate, or add content. Output is
 * constrained to JSON `{text, uncertain_spans[], notes}` via structured outputs
 * (see PROOFREAD_SCHEMA) and reinforced in prose for models/paths that don't
 * enforce the schema.
 */

import { UYGHUR_GLOSSARY, PROOFREAD_FEWSHOT } from "./glossary";

/** JSON Schema for structured output on the proofread call. */
export const PROOFREAD_SCHEMA = {
  type: "object",
  properties: {
    text: {
      type: "string",
      description: "The corrected page text, preserving paragraphs and line structure.",
    },
    uncertain_spans: {
      type: "array",
      description: "Substrings you were unsure about, for native-speaker review.",
      items: {
        type: "object",
        properties: {
          text: { type: "string" },
          reason: { type: "string" },
        },
        required: ["text"],
        additionalProperties: false,
      },
    },
    notes: {
      type: "string",
      description: "Brief notes on the corrections made, or an empty string.",
    },
  },
  required: ["text", "uncertain_spans", "notes"],
  additionalProperties: false,
} as const;

const TASK_RULES = `You correct OCR errors in scanned book pages. Your only job is to repair what the
scanner got wrong — misrecognised characters, letters confused for one another,
words split or merged across line breaks, broken hyphenation, and stray line
breaks inside a paragraph.

Hard rules:
- Fix OCR errors ONLY. Do not paraphrase, translate, summarise, modernise
  spelling, "improve" wording, or add or remove content.
- Preserve the original orthography, right-to-left direction, punctuation, and
  paragraph/line structure exactly.
- If a span is illegible or ambiguous, keep your best reading and record it in
  uncertain_spans rather than inventing text.
- Return ONLY the JSON object described by the schema. No preamble, no code fences.`;

/**
 * The cached system prefix: task rules + the stable Uyghur glossary + one
 * few-shot example. Returned as prompt-caching content blocks (the whole prefix
 * is marked cacheable). Byte-stable across every page so it caches.
 */
export function proofreadSystemBlocks() {
  const text = `${TASK_RULES}\n\n${UYGHUR_GLOSSARY}\n\n${PROOFREAD_FEWSHOT}`;
  return [{ type: "text" as const, text, cache_control: { type: "ephemeral" as const } }];
}

/** Plain string form of the system prefix (for token estimation). */
export function proofreadSystemText(): string {
  return `${TASK_RULES}\n\n${UYGHUR_GLOSSARY}\n\n${PROOFREAD_FEWSHOT}`;
}

export function proofreadUser(ocrText: string, language: string): string {
  return `Language: ${language}. Correct the OCR output of this single page and return the JSON object.\n\n--- OCR PAGE START ---\n${ocrText}\n--- OCR PAGE END ---`;
}

/** QA verification: a second model scores the proofread text against the OCR. */
export const QA_SCHEMA = {
  type: "object",
  properties: {
    score: {
      type: "number",
      description: "0.0–1.0 confidence that the proofread text is a faithful, correct reading.",
    },
    issues: {
      type: "array",
      description: "Specific problems found in the proofread text.",
      items: { type: "string" },
    },
    verdict: {
      type: "string",
      enum: ["accept", "needs_review"],
    },
  },
  required: ["score", "issues", "verdict"],
  additionalProperties: false,
} as const;

export function qaSystemBlocks() {
  const text = `You verify OCR proofreading of scanned book pages. Given the raw OCR text and a
proofread version, judge whether the proofread text is a faithful correction:
errors fixed, nothing paraphrased, orthography and structure preserved.

${UYGHUR_GLOSSARY}

Return ONLY the JSON object described by the schema. Score 1.0 = fully faithful;
below 0.85 means a native speaker should review it.`;
  return [{ type: "text" as const, text, cache_control: { type: "ephemeral" as const } }];
}

export function qaSystemText(): string {
  return qaSystemBlocks()[0]!.text;
}

export function qaUser(ocrText: string, proofreadText: string): string {
  return `--- RAW OCR ---\n${ocrText}\n\n--- PROOFREAD ---\n${proofreadText}`;
}
