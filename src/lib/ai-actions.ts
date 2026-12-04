/**
 * AI post-processing actions on extracted text, shared by the API route (which
 * builds the prompts) and the client (which picks the action).
 *
 * The prompts live here rather than in the route so they can be read, and
 * tested, without a server.
 */

export type AiAction = "summarize" | "translate" | "fix" | "extract" | "answer";

export const AI_ACTIONS: AiAction[] = ["summarize", "translate", "fix", "extract", "answer"];

/** Longest input accepted, in characters — roughly 15k tokens of prose. */
export const MAX_AI_INPUT = 60_000;

export type AiRequest = {
  action: AiAction;
  text: string;
  /** Language name for translate (and the output language of summarize). */
  targetLanguage?: string;
  /** Detected source language name, used as a hint. */
  sourceLanguage?: string;
  /** Optional comma-separated field names for extract. */
  fields?: string;
  /**
   * For fix: words the local Uyghur checker flagged, as `word [candidate], …`.
   * Hints only — the model decides from context.
   */
  hints?: string;
  /** For answer: the reader's question; `text` holds the numbered passages. */
  question?: string;
};

export type AiResponse = {
  text: string;
  /** For extract: the parsed fields. */
  data?: Record<string, unknown> | null;
  model: string;
};

export function isAiAction(value: unknown): value is AiAction {
  return typeof value === "string" && (AI_ACTIONS as string[]).includes(value);
}

const PRESERVE_MARKDOWN =
  "Keep the Markdown structure exactly: headings, lists, tables and image references like ![img-0.jpeg](img-0.jpeg) stay where they are.";

const UYGHUR_NOTE =
  "If the text is Uyghur in Arabic script, use the standard Uyghur letters: ە (not ه) for the vowel e, ھ for h, ى for the vowel i, ك (not ک), and the hamza carrier ئ before word-initial vowels.";

/**
 * The system and user messages for one action.
 * Output is always requested bare — no preamble, no code fences.
 */
export function buildPrompt(req: AiRequest): { system: string; user: string; json: boolean } {
  const source = req.sourceLanguage ? ` The source language is ${req.sourceLanguage}.` : "";
  const bare = "Reply with the result only — no preamble, no explanation, no code fences.";

  switch (req.action) {
    case "summarize":
      return {
        system: `You summarise documents that were extracted by OCR.${source} Write a concise summary in ${
          req.targetLanguage || "the same language as the document"
        }: a one-sentence overview, then 3–7 bullet points with the key facts, names, dates and figures. Ignore OCR noise. ${bare}`,
        user: req.text,
        json: false,
      };
    case "translate":
      return {
        system: `You are a professional translator.${source} Translate the user's text into ${
          req.targetLanguage || "English"
        }. ${PRESERVE_MARKDOWN} Translate table cells but keep numbers, codes and proper nouns. ${bare}`,
        user: req.text,
        json: false,
      };
    case "fix":
      return {
        system: `You correct OCR errors.${source} Fix misrecognised characters, words split or merged by the scanner, broken hyphenation and stray line breaks inside paragraphs. Do not rephrase, translate, summarise or "improve" the wording, and do not add content. ${PRESERVE_MARKDOWN} ${UYGHUR_NOTE}${
          req.hints
            ? ` A Uyghur spell-checker flagged these words (possible reading in brackets); change one only where the context confirms it: ${req.hints}.`
            : ""
        } ${bare}`,
        user: req.text,
        json: false,
      };
    case "answer":
      return {
        system: `You answer questions about a library of digitized books, using only the numbered passages the user gives you (they come from a search and may contain OCR errors).${source} Answer in the language of the question, in a few sentences. Cite the passages you used as [1], [2]. If the passages do not contain the answer, say that the library passages do not answer it — never fill the gap from general knowledge. ${UYGHUR_NOTE} ${bare}`,
        user: `Question: ${req.question ?? ""}\n\nPassages:\n${req.text}`,
        json: false,
      };
    case "extract": {
      const fields = req.fields?.trim()
        ? `Extract exactly these fields: ${req.fields}.`
        : "Choose the fields that matter for this kind of document (for example: document type, title, date, people, organisations, addresses, amounts and totals, reference numbers).";
      return {
        system: `You extract structured data from OCR text.${source} ${fields} Return a single JSON object whose keys are short field names and whose values are strings, numbers, or arrays of strings. Use null for a field that is not present. Keep values in the document's original language. Return JSON only.`,
        user: req.text,
        json: true,
      };
    }
  }
}

/** Strip a code fence a model wrapped its answer in despite instructions. */
export function stripFence(text: string): string {
  const trimmed = text.trim();
  const fence = /^```[a-z]*\n([\s\S]*?)\n?```$/i.exec(trimmed);
  return (fence ? fence[1] : trimmed).trim();
}
