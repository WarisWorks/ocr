import { test, expect, describe } from "bun:test";
import {
  pagesPendingOcr,
  pagesPendingProofread,
  pagesInFlightProofread,
  chunksPendingEmbed,
  selectQaSample,
} from "../lib/resume";
import type { PageRow } from "../lib/types";

type OcrRow = Pick<PageRow, "status" | "ocr_text">;
type ProofreadRow = Pick<PageRow, "status" | "ocr_text" | "proofread_text" | "proofread_batch_id">;

// Minimal row shapes — the selectors are generic over Pick<Row, ...>, so these
// partial objects are enough to exercise them without a database.

describe("OCR selection is idempotent", () => {
  const pages: OcrRow[] = [
    { status: "ocr", ocr_text: "done" },
    { status: "ingested", ocr_text: null },
    { status: "error", ocr_text: null },
    { status: "paused_budget", ocr_text: null },
  ];

  test("only un-OCR'd, non-blocked pages are pending", () => {
    expect(pagesPendingOcr(pages).length).toBe(1);
    expect(pagesPendingOcr(pages)[0]!.status).toBe("ingested");
  });

  test("re-running after OCR completes yields nothing", () => {
    const after: OcrRow[] = pages.map((p) =>
      p.status === "ingested" ? { ...p, ocr_text: "now done", status: "ocr" } : p,
    );
    expect(pagesPendingOcr(after)).toEqual([]);
  });
});

describe("Proofread selection is idempotent", () => {
  const pages: ProofreadRow[] = [
    { status: "ocr", ocr_text: "t", proofread_text: null, proofread_batch_id: null }, // pending
    { status: "proofread", ocr_text: "t", proofread_text: "done", proofread_batch_id: null }, // done
    { status: "proofreading", ocr_text: "t", proofread_text: null, proofread_batch_id: "batch_1" }, // in flight
    { status: "ingested", ocr_text: null, proofread_text: null, proofread_batch_id: null }, // no OCR yet
    { status: "error", ocr_text: "t", proofread_text: null, proofread_batch_id: null }, // blocked
  ];

  test("only OCR'd, un-proofread, not-in-flight, non-blocked pages are pending", () => {
    const pending = pagesPendingProofread(pages);
    expect(pending.length).toBe(1);
    expect(pending[0]!.status).toBe("ocr");
  });

  test("in-flight pages are separated for polling, not re-submission", () => {
    const flight = pagesInFlightProofread(pages);
    expect(flight.length).toBe(1);
    expect(flight[0]!.proofread_batch_id).toBe("batch_1");
  });

  test("re-running after proofread completes yields nothing", () => {
    const after: ProofreadRow[] = pages.map((p) =>
      p.proofread_text === null && p.ocr_text && p.status !== "error"
        ? { ...p, proofread_text: "done", status: "proofread" }
        : p,
    );
    expect(pagesPendingProofread(after)).toEqual([]);
  });
});

describe("Embed selection is idempotent", () => {
  test("only chunks without a vector are pending", () => {
    const chunks = [{ embedding: "[0.1,0.2]" }, { embedding: null }, { embedding: null }];
    expect(chunksPendingEmbed(chunks).length).toBe(2);
  });
  test("re-running after embedding yields nothing", () => {
    const chunks = [{ embedding: "[0.1]" }, { embedding: "[0.2]" }];
    expect(chunksPendingEmbed(chunks)).toEqual([]);
  });
});

describe("QA sampling is deterministic and idempotent", () => {
  const pages = Array.from({ length: 20 }, (_, i) => ({
    id: `p${i}`,
    proofread_text: "text",
    qa_score: null as number | null,
  }));

  test("the same sample is chosen on repeated runs (same seed)", () => {
    const a = selectQaSample(pages, 0.25, 7).map((p) => p.id);
    const b = selectQaSample(pages, 0.25, 7).map((p) => p.id);
    expect(a).toEqual(b);
    expect(a.length).toBe(5); // 25% of 20
  });

  test("a different seed can choose a different sample", () => {
    const a = selectQaSample(pages, 0.25, 1)
      .map((p) => p.id)
      .sort();
    const b = selectQaSample(pages, 0.25, 999)
      .map((p) => p.id)
      .sort();
    expect(a).not.toEqual(b);
  });

  test("only proofread pages are eligible", () => {
    const mixed = [
      { id: "a", proofread_text: "x", qa_score: null },
      { id: "b", proofread_text: null, qa_score: null },
    ];
    const ids = selectQaSample(mixed, 1, 1).map((p) => p.id);
    expect(ids).toContain("a");
    expect(ids).not.toContain("b");
  });

  test("resuming skips already-scored pages (no re-QA)", () => {
    const selected = selectQaSample(pages, 0.25, 7);
    // Simulate scoring the selected pages.
    const scored = pages.map((p) =>
      selected.some((s) => s.id === p.id) ? { ...p, qa_score: 0.9 } : p,
    );
    // Re-selecting chooses the same ids, but the "to run" filter leaves nothing.
    const again = selectQaSample(scored, 0.25, 7);
    const todo = again.filter((p) => p.qa_score === null);
    expect(todo).toEqual([]);
  });
});
