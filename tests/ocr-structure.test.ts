import { describe, expect, test } from "bun:test";
import { directionFor, pageMarkdown, tesseractLines } from "@/lib/ocr-structure";

const word = (text: string, x0: number, y0: number, w = 80, h = 30) => ({
  text,
  bbox: { x0, y0, x1: x0 + w, y1: y0 + h },
});
const line = (words: ReturnType<typeof word>[]) => ({
  text: `${words.map((w) => w.text).join(" ")}\n`,
  bbox: {
    x0: Math.min(...words.map((w) => w.bbox.x0)),
    y0: words[0].bbox.y0,
    x1: Math.max(...words.map((w) => w.bbox.x1)),
    y1: words[0].bbox.y1,
  },
  words,
});
/** RTL row: cells laid out from the right with wide gaps. */
const row = (y: number, cells: string[]) =>
  line(cells.map((text, i) => word(text, 1120 - i * 380, y)));

describe("directionFor", () => {
  test("treats any RTL code in a combination as RTL", () => {
    expect(directionFor("uig")).toBe("rtl");
    expect(directionFor("uig+eng")).toBe("rtl");
    expect(directionFor("eng")).toBe("ltr");
  });
});

describe("tesseractLines", () => {
  test("flattens blocks and drops empty lines and words", () => {
    const page = {
      text: "",
      blocks: [
        {
          paragraphs: [
            {
              lines: [
                line([word("a", 0, 0), word(" ", 90, 0)]),
                { text: " \n", bbox: word("", 0, 0).bbox },
              ],
            },
          ],
        },
        { paragraphs: [{ lines: [line([word("b", 0, 60)])] }] },
      ],
    };
    const lines = tesseractLines(page);
    // Trailing newline removed; the blank word is dropped from words, not text.
    expect(lines.map((l) => l.text)).toEqual(["a  ", "b"]);
    expect(lines).toHaveLength(2);
    expect(lines[0].words).toHaveLength(1);
  });
});

describe("pageMarkdown", () => {
  test("turns a heading, paragraph and table into Markdown", () => {
    const heading = line([word("ماۋزۇ", 1100, 20, 100, 54)]);
    const prose = (y: number) =>
      line(Array.from({ length: 12 }, (_, i) => word(`س${i}`, 1120 - i * 92, y)));
    const page = {
      text: "fallback",
      blocks: [
        {
          paragraphs: [
            {
              lines: [
                heading,
                prose(100),
                prose(160),
                row(260, ["شەھەر", "نوپۇس", "رايون"]),
                row(320, ["قەشقەر", "3", "شەرقىي تۈركىستان"]),
              ],
            },
          ],
        },
      ],
    };
    const md = pageMarkdown(page, "uig");
    expect(md.startsWith("# ماۋزۇ\n\nس0 ")).toBe(true);
    expect(md).toContain("| شەھەر | نوپۇس | رايون |\n| --- | --- | --- |\n| قەشقەر | 3 | شەرقىي تۈركىستان |");
  });

  test("falls back to Tesseract's text without geometry", () => {
    expect(pageMarkdown({ text: "  plain text \n", blocks: null }, "eng")).toBe("plain text");
  });
});
