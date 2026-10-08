import { describe, expect, test } from "bun:test";
import { cleanOcrResult, cleanOcrText } from "../src/lib/ocr-cleanup";
import type { OcrPage } from "../src/lib/ocr-types";

describe("local OCR symbol cleanup", () => {
  test("removes the reported corrupted Arabic token and bracket cluster", () => {
    expect(cleanOcrText("@اك3ك@كتۇ ‎ ]]([[[")).toBe("");
    expect(cleanOcrText("ئۇيغۇرچە @اك3ك@كتۇ ]]([[[ تېكىست")).toBe("ئۇيغۇرچە تېكىست");
  });

  test("keeps the page number in the reported backtick/zero/symbol noise", () => {
    const noise = '16 `` 0` ` ` ` ` ` ` `" .× :©';
    expect(cleanOcrText(noise)).toBe("16");
    expect(cleanOcrText(`ئۇيغۇرچە ${noise}`)).toBe("ئۇيغۇرچە 16");
  });

  test("cleans noisy clusters beside prose and preserves attached punctuation", () => {
    expect(cleanOcrText("9. ئىرادە ۋە نىشان (سۆھبەت خاتىرىسى) ]]([[[ 73")).toBe(
      "9. ئىرادە ۋە نىشان (سۆھبەت خاتىرىسى) 73",
    );
    expect(cleanOcrText("Title. ]]([[[ (subtitle)")).toBe("Title. (subtitle)");
    expect(cleanOcrText("تېكىست .× :©")).toBe("تېكىست");
  });

  test("keeps list numbers, page numbers, amounts and dates inside noisy spans", () => {
    expect(cleanOcrText("1. ]]([[[ تېكىست ]]([[[ 98")).toBe("1. تېكىست 98");
    expect(cleanOcrText("Price ]]([[[ $16.50 20% 2026-10-08 ٠ ۱۱۰")).toBe(
      "Price $16.50 20% 2026-10-08 ٠ ۱۱۰",
    );
  });

  test("leaves normal Uyghur, Arabic, Latin and CJK prose unchanged", () => {
    const text =
      "1. ئۇيغۇرچە (تېكىست): 73...\n«سوئال؟» — جاۋاب، 0 ۋە 110.\nالنص العربي؛ ٢٠٢٦\nEnglish: 16, 98, 2026.\n日本語「文章」。中文：文字！";
    expect(cleanOcrText(text)).toBe(text);
  });

  test("does not remove meaningful standalone symbols or arithmetic", () => {
    const text =
      "© 2026 WarisWorks\n2^3 × 4^5 × 6 = 12\n$3 £10 €15 50%\nContact @ WarisWorks\n# Heading\n* Item\nLess < more >\n!¡Hola!";
    expect(cleanOcrText(text)).toBe(text);
  });

  test("preserves URLs, email addresses, links and inline code", () => {
    const text =
      "https://example.com/@@@?x=2^3&y=©\nاك3@كتۇ.ئۇيغۇر\nme+ocr@example.com\n[Symbols: ]]([[[ ©](https://example.com)\n`@اك3ك@كتۇ ]]([[[` and ``x = 2^3 × 4^5``";
    expect(cleanOcrText(text)).toBe(text);
  });

  test("protects fenced code and resumes prose cleanup after it", () => {
    const code = "```text\n@اك3ك@كتۇ ]]([[[\n```\n~~~\n© × @\n~~~";
    expect(cleanOcrText(`${code}\nئۇيغۇرچە ]]([[[ تېكىست`)).toBe(`${code}\nئۇيغۇرچە تېكىست`);
  });

  test("keeps Markdown lists, tables, headings, rules and balanced brackets", () => {
    const text =
      "# Title\n\n- **Item** (73)\n  1. Nested\n> Quote\n---\n| A | B |\n| --- | --- |\n[[()]]";
    expect(cleanOcrText(text)).toBe(text);
  });

  test("removes stray direction marks but keeps word joiners and diacritics", () => {
    expect(cleanOcrText("\uFEFFتېكىست\u200E\u200F\u200B\nمی\u200Cروم\nمُحَمَّد\u200D")).toBe(
      "تېكىست\nمی\u200Cروم\nمُحَمَّد\u200D",
    );
  });

  test("preserves paragraph/page boundaries and CRLF", () => {
    expect(cleanOcrText("تېكىست ]]([[[\r\n\r\n\r\nباشقا تېكىست © × @\r\n")).toBe(
      "تېكىست\r\n\r\n\r\nباشقا تېكىست\r\n",
    );
  });

  test("is idempotent and handles empty or wholly noisy text", () => {
    const input = "@اك3ك@كتۇ ]]([[[\nTitle ]]([[[ 98\nتېكىست © × @";
    const cleaned = cleanOcrText(input);
    expect(cleanOcrText(cleaned)).toBe(cleaned);
    expect(cleanOcrText("")).toBe("");
    expect(cleanOcrText("© × @")).toBe("");
  });

  test("cleans each PDF page and leaves originals/metadata available for Undo", () => {
    const pages: OcrPage[] = [
      {
        page: 1,
        markdown: "1. تېكىست ]]([[[ 73",
        images: [],
        dimensions: { width: 10, height: 20, dpi: 0 },
      },
      {
        page: 3,
        markdown: "@اك3ك@كتۇ ‎ ]]([[[\nباشقا تېكىست",
        images: [{ id: "figure", bbox: null, dataUrl: "data:image/png;base64,test" }],
        dimensions: null,
      },
    ];
    const original = structuredClone(pages);
    const input = pages.map((p) => p.markdown).join("\n\n");
    const result = cleanOcrResult(input, pages);
    expect(result.text).toBe("1. تېكىست 73\n\n\nباشقا تېكىست");
    expect(result.pages.map((p) => p.markdown).join("\n\n")).toBe(result.text);
    expect(pages).toEqual(original);
    expect(result.pages[0].dimensions).toBe(pages[0].dimensions);
    expect(result.pages[1].images).toBe(pages[1].images);
    expect(result.pages.map((p) => p.page)).toEqual([1, 3]);
  });

  test("does not discard manual edits when cleaning a result with original pages", () => {
    const pages: OcrPage[] = [
      { page: 1, markdown: "Original ]]([[[ 73", images: [], dimensions: null },
    ];
    const result = cleanOcrResult("Manually corrected ]]([[[ 73", pages);
    expect(result.text).toBe("Manually corrected 73");
    expect(result.pages[0].markdown).toBe("Original 73");
  });
});
