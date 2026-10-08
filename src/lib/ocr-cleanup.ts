import type { OcrPage } from "./ocr-types";

// Leave code, links and contact details alone. Cleanup is for prose OCR, and
// symbols in these spans can carry meaning even when they look like noise.
const PROTECTED =
  /(?<!`)(`+)(?=\S)([^`\n]*?\S)\1(?!`)|!?\[[^\]\n]*\]\([^)\n]*\)|[a-z][a-z\d+.-]*:\/\/[^\s]+|[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,}/giu;
const SYMBOL_RUN = /[^\p{L}\p{M}\r\n]+/gu;
const SUSPECT_SYMBOLS = /[`@^¬©®×†¡¦¤]/gu;

function unbalancedBrackets(run: string): boolean {
  const stack: string[] = [];
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  for (const ch of run) {
    if (ch === "(" || ch === "[" || ch === "{") stack.push(ch);
    else if (ch in pairs && stack.pop() !== pairs[ch]) return true;
  }
  return stack.length > 0;
}

function cleanProse(part: string): string {
  // A repeated @ plus embedded digits in an Arabic-script token is a very
  // specific OCR artifact. Do not guess replacements for ordinary words.
  const withoutCorruptTokens = part.replace(/\S+[ \t]*/gu, (span) => {
    const token = span.trimEnd();
    return (token.match(/@/g)?.length ?? 0) >= 2 &&
      /\p{Script=Arabic}/u.test(token) &&
      /\p{N}/u.test(token) &&
      /^[\p{Script=Arabic}\p{M}\p{N}@]+$/u.test(token)
      ? ""
      : span;
  });

  return withoutCorruptTokens.replace(SYMBOL_RUN, (run: string, offset: number) => {
    const suspectCount = run.match(SUSPECT_SYMBOLS)?.length ?? 0;
    const symbols = run.match(/[^\p{N}\s]/gu)?.length ?? 0;
    const brackets = run.match(/[()[\]{}]/g)?.length ?? 0;
    const bracketNoise = brackets >= 4 && unbalancedBrackets(run);
    const symbolNoise =
      suspectCount >= 3 || (suspectCount >= 2 && symbols >= 3 && !/\p{N}/u.test(run));
    if (!bracketNoise && !symbolNoise) return run;
    // Ordinary arithmetic can contain several carets/multiplication signs.
    if (!bracketNoise && /\p{N}/u.test(run) && !/[`@¬©®†¡¦¤]/u.test(run)) return run;

    // Keep page numbers, dates, amounts and percentages inside a noisy run.
    // An all-zero fragment glued to junk (e.g. 0`) is the one narrow exception.
    const numbers = [
      ...run.matchAll(/(?:[$€£¥₹]\s*)?[-+]?\p{N}+(?:[.,:/-]\p{N}+)*(?:[%°]|[.)](?=\s|$))?/gu),
    ]
      .filter((match) => {
        if (!/^[0٠۰]+$/u.test(match[0])) return true;
        const before = run[match.index! - 1] ?? "";
        const after = run[match.index! + match[0].length] ?? "";
        return !/[`@^¬©®×†¡¦¤()[\]{}]/u.test(before + after);
      })
      .map((match) => match[0]);
    const replacement = numbers.join(" ");
    const hasLeft = offset > 0;
    const hasRight = offset + run.length < withoutCorruptTokens.length;
    // Retain punctuation attached to the preceding/following prose, such as
    // the closing parenthesis in "(title) ]]([[[ 73".
    const leading = hasLeft ? (run.match(/^[.,،؛؟!?:)\]"'”’»]{1,3}(?=[ \t])/u)?.[0] ?? "") : "";
    const trailing = hasRight ? (run.match(/(?<=[ \t])[(["'“‘«]{1,3}$/u)?.[0] ?? "") : "";
    const left = leading
      ? `${leading}${replacement || trailing || hasRight ? " " : ""}`
      : hasLeft && (replacement || hasRight)
        ? " "
        : "";
    const right = trailing
      ? `${replacement ? " " : ""}${trailing}`
      : hasRight && replacement
        ? " "
        : "";
    return left + replacement + right;
  });
}

/** Remove recognizable OCR symbol clusters; never infer missing words/numbers. */
export function cleanOcrText(text: string): string {
  let fence: { marker: string; length: number } | null = null;
  // Keep line endings and paragraph/page boundaries exactly as they were.
  return text
    .split(/(\r?\n)/)
    .map((line) => {
      if (/^\r?\n$/.test(line)) return line;
      const marker = line.match(/^ {0,3}(`{3,}|~{3,})/);
      if (fence) {
        if (
          marker &&
          marker[1][0] === fence.marker &&
          marker[1].length >= fence.length &&
          line.slice(marker[0].length).trim() === ""
        )
          fence = null;
        return line;
      }
      if (marker) {
        fence = { marker: marker[1][0], length: marker[1].length };
        return line;
      }

      let result = "";
      let cursor = 0;
      for (const match of line.matchAll(PROTECTED)) {
        const start = match.index!;
        result += cleanProse(line.slice(cursor, start)) + match[0];
        cursor = start + match[0].length;
      }
      result += cleanProse(line.slice(cursor));
      // These marks are OCR/export artifacts; keep joiners used by real words.
      result = result.replace(/[\u200B\u200E\u200F\uFEFF]/g, "");
      if (result !== line) result = result.trimEnd();
      return result;
    })
    .join("");
}

/** Clean both representations without mutating the originals kept for Undo. */
export function cleanOcrResult(text: string, pages: OcrPage[]) {
  return {
    text: cleanOcrText(text),
    pages: pages.map((page) => {
      const markdown = cleanOcrText(page.markdown);
      return markdown === page.markdown ? page : { ...page, markdown };
    }),
  };
}
