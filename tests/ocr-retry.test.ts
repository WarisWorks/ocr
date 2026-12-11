import { describe, expect, it } from "bun:test";
import { binarizeSauvola } from "../src/lib/ocr-preprocess/ops";
import { letterCount, needsSecondRead, sauvolaWindow, secondIsBetter } from "../src/lib/ocr-retry";

describe("second read", () => {
  it("counts letters in any script", () => {
    expect(letterCount("ئۈچ ھۇرۇن.")).toBe(8);
    expect(letterCount(": ب ا / ® | 7")).toBe(2);
    expect(letterCount(undefined)).toBe(0);
  });

  it("re-reads only near-empty pages", () => {
    expect(needsSecondRead("")).toBe(true);
    expect(needsSecondRead("بورۇندا ئۈچ ھۈرۈن دوست ئىكەن. ئۇلار بىر-بىرىدىن ئەزمە")).toBe(false);
  });

  it("keeps the read with more confidently read letters", () => {
    const page = { text: "بورۇندا ئۈچ ھۈرۈن دوست ئىكەن. ئۇلار بىر-بىرىدىن", confidence: 82 };
    expect(secondIsBetter({ text: "", confidence: 95 }, page)).toBe(true);
    expect(
      secondIsBetter({ text: "ئۈچ ھۇرۇن", confidence: 90 }, { text: "ا ب ت", confidence: 5 }),
    ).toBe(false);
  });

  it("scales the window with the image", () => {
    expect(sauvolaWindow(800)).toBe(41);
    expect(sauvolaWindow(2000) % 2).toBe(1);
  });
});

describe("vendored binariser", () => {
  // Pale strokes on a mid-tone page beside a bright surround.
  const width = 200;
  const height = 120;
  const rgba = new Uint8ClampedArray(width * height * 4);
  const stroke = (x: number, y: number) => x >= 70 && x < 190 && y % 12 < 3 && x % 9 < 6;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const v = stroke(x, y) ? 175 : x < 60 ? 235 : 120;
      rgba.set([v, v, v, 255], (y * width + x) * 4);
    }
  }

  it("turns pale text into black ink on white with polarity auto", () => {
    const out = binarizeSauvola(
      { width, height, data: rgba },
      { window: 25, k: 0.25, polarity: "auto" },
    );
    let ink = 0;
    let strokes = 0;
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        if (stroke(x, y)) {
          strokes++;
          if (out.data[(y * width + x) * 4] === 0) ink++;
        }
    expect(ink / strokes).toBeGreaterThan(0.9);
  });
});
