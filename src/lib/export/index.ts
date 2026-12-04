import type { OcrPage } from "@/lib/ocr-types";
import type { DetectedLanguage } from "@/lib/lang-detect";
import { buildDocx } from "@/lib/export/docx";
import { createZip, dataUrlToBytes, type ZipEntry } from "@/lib/export/zip";
import { extractTables, parseBlocks, type Block, type Inline } from "@/lib/export/markdown-blocks";

/**
 * Export formats for an OCR result. Everything is built in the browser; the
 * server is never involved.
 */

export type ExportFormat = "md" | "docx" | "pdf" | "json" | "csv" | "zip";

export type ExportInput = {
  text: string;
  fileName?: string;
  pages?: OcrPage[];
  images?: Record<string, string>;
  detectedLanguage?: DetectedLanguage | null;
  language?: string;
};

export function baseName(fileName?: string) {
  return (fileName ?? "ocr-result").replace(/\.[^.]+$/, "") || "ocr-result";
}

export function download(data: BlobPart, filename: string, type: string) {
  const blob = new Blob([data], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  // Revoke after the click has been handled; Safari cancels an early revoke.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/** Byte-order mark, so Excel reads UTF-8 CSV (Uyghur, CJK) correctly. */
const BOM = String.fromCharCode(0xfeff);

/** Every table as CSV. Several tables are separated by a blank line and a title row. */
export function tablesToCsv(markdown: string): string | null {
  const tables = extractTables(markdown);
  if (!tables.length) return null;
  const cell = (value: string) =>
    /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
  const row = (cells: string[]) => cells.map(cell).join(",");
  const body = tables
    .map((t, i) =>
      [
        ...(tables.length > 1 ? [row([`Table ${i + 1}`])] : []),
        row(t.header),
        ...t.rows.map(row),
      ].join("\r\n"),
    )
    .join("\r\n\r\n");
  return `${BOM}${body}\r\n`;
}

/** Structured JSON: the edited text plus the per-page OCR output. */
export function toStructuredJson(input: ExportInput): string {
  return JSON.stringify(
    {
      format: "uyghurai-ocr-result",
      version: 1,
      fileName: input.fileName ?? null,
      language: input.language ?? null,
      detectedLanguage: input.detectedLanguage ?? null,
      exportedAt: new Date().toISOString(),
      text: input.text,
      pages: (input.pages ?? []).map((p) => ({
        page: p.page,
        dimensions: p.dimensions,
        markdown: p.markdown,
        tables: extractTables(p.markdown),
        images: p.images.map((img) => ({ id: img.id, bbox: img.bbox, dataUrl: img.dataUrl })),
      })),
    },
    null,
    2,
  );
}

/** Markdown with its images, as a ZIP: `document.md` + `images/…`. */
export function toMarkdownBundle(input: ExportInput): Uint8Array<ArrayBuffer> {
  const images = input.images ?? {};
  const files: ZipEntry[] = [];
  let markdown = input.text;
  for (const [id, dataUrl] of Object.entries(images)) {
    if (!markdown.includes(`(${id})`)) continue;
    const { bytes, mime } = dataUrlToBytes(dataUrl);
    const name = `images/${id.replace(/\.[^.]+$/, "")}.${mime.includes("png") ? "png" : "jpg"}`;
    files.push({ name, data: bytes });
    markdown = markdown.split(`(${id})`).join(`(${name})`);
  }
  files.unshift({ name: "document.md", data: markdown });
  files.push({ name: "result.json", data: toStructuredJson({ ...input, images: {} }) });
  return createZip(files);
}

/**
 * "PDF" through the browser's own print pipeline. The browser shapes Arabic
 * script, handles bidi and embeds the fonts, which no small JS PDF writer
 * does well — and "Save as PDF" is in every print dialog.
 */
export function printAsPdf(input: ExportInput) {
  const html = toPrintableHtml(input);
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  Object.assign(frame.style, {
    position: "fixed",
    right: "0",
    bottom: "0",
    width: "0",
    height: "0",
    border: "0",
  });
  document.body.appendChild(frame);

  const doc = frame.contentDocument;
  const win = frame.contentWindow;
  if (!doc || !win) {
    frame.remove();
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();

  const cleanup = () => setTimeout(() => frame.remove(), 1000);
  win.addEventListener("afterprint", cleanup, { once: true });

  // Wait for fonts and images so the first printed page is not blank.
  const ready = Promise.all([
    doc.fonts?.ready ?? Promise.resolve(),
    ...Array.from(doc.images).map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) resolve();
          else img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        }),
    ),
  ]);
  void ready.then(() => {
    win.focus();
    win.print();
    // Browsers without afterprint still get cleaned up eventually.
    setTimeout(() => frame.isConnected && frame.remove(), 60_000);
  });
}

export function toPrintableHtml(input: ExportInput): string {
  const images = input.images ?? {};
  const body = parseBlocks(input.text)
    .map((b) => blockHtml(b, images))
    .join("\n");
  const title = escapeHtml(baseName(input.fileName));
  return `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>
@font-face{font-family:"ALKATIP Basma";src:url("https://db.onlinewebfonts.com/t/3c16518f40da2fc2901f37666c0556a7.woff2") format("woff2");font-display:swap}
@page{margin:18mm}
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,"ALKATIP Basma","Noto Naskh Arabic",sans-serif;font-size:11.5pt;line-height:1.6;color:#111}
[dir=rtl]{font-family:"ALKATIP Basma","Noto Naskh Arabic",serif;line-height:2}
h1,h2,h3{line-height:1.25;margin:1.2em 0 .5em}
table{border-collapse:collapse;width:100%;margin:.8em 0;page-break-inside:avoid}
td,th{border:1px solid #bbb;padding:4px 6px;text-align:start;vertical-align:top}
th{background:#f3f3f3}
img{max-width:100%;page-break-inside:avoid}
pre{background:#f6f6f6;padding:8px;white-space:pre-wrap;font-size:10pt}
hr{border:0;border-top:1px solid #ccc}
</style></head><body>${body}</body></html>`;
}

function blockHtml(block: Block, images: Record<string, string>): string {
  switch (block.type) {
    case "heading":
      return `<h${block.level} dir="auto">${inlineHtml(block.inlines, images)}</h${block.level}>`;
    case "paragraph":
      return `<p dir="auto">${inlineHtml(block.inlines, images)}</p>`;
    case "list": {
      const tag = block.ordered ? "ol" : "ul";
      return `<${tag} dir="auto">${block.items.map((i) => `<li>${inlineHtml(i, images)}</li>`).join("")}</${tag}>`;
    }
    case "code":
      return `<pre>${escapeHtml(block.text)}</pre>`;
    case "hr":
      return "<hr>";
    case "table":
      return `<table dir="auto"><thead><tr>${block.header
        .map((c) => `<th>${escapeHtml(c)}</th>`)
        .join("")}</tr></thead><tbody>${block.rows
        .map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`)
        .join("")}</tbody></table>`;
  }
}

function inlineHtml(inlines: Inline[], images: Record<string, string>): string {
  return inlines
    .map((i) => {
      switch (i.type) {
        case "text":
          return escapeHtml(i.text);
        case "bold":
          return `<strong>${escapeHtml(i.text)}</strong>`;
        case "italic":
          return `<em>${escapeHtml(i.text)}</em>`;
        case "code":
          return `<code>${escapeHtml(i.text)}</code>`;
        case "strike":
          return `<del>${escapeHtml(i.text)}</del>`;
        case "link":
          return /^(https?:|mailto:)/i.test(i.href)
            ? `<a href="${escapeHtml(i.href)}">${escapeHtml(i.text || i.href)}</a>`
            : escapeHtml(i.text);
        case "image":
          // Only well-formed base64 image data URLs reach the printed page.
          return SAFE_IMAGE.test(images[i.src] ?? "")
            ? `<img src="${images[i.src]}" alt="${escapeHtml(i.alt)}">`
            : "";
      }
    })
    .join("");
}

const SAFE_IMAGE = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Run one export and trigger its download. */
export async function exportAs(format: ExportFormat, input: ExportInput): Promise<boolean> {
  const name = baseName(input.fileName);
  switch (format) {
    case "md":
      download(input.text, `${name}.md`, "text/markdown;charset=utf-8");
      return true;
    case "docx": {
      const bytes = await buildDocx(input.text, { title: name, images: input.images });
      download(
        bytes,
        `${name}.docx`,
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      );
      return true;
    }
    case "pdf":
      printAsPdf(input);
      return true;
    case "json":
      download(toStructuredJson(input), `${name}.json`, "application/json");
      return true;
    case "csv": {
      const csv = tablesToCsv(input.text);
      if (!csv) return false;
      download(csv, `${name}.csv`, "text/csv;charset=utf-8");
      return true;
    }
    case "zip":
      download(toMarkdownBundle(input), `${name}.zip`, "application/zip");
      return true;
  }
}

/**
 * Every finished file of a batch as one ZIP: `<file name>.md` each (the same
 * Markdown the editor shows), with repeated names numbered.
 */
export function toBatchZip(items: Array<{ name: string; text: string }>): Uint8Array<ArrayBuffer> {
  const used = new Set<string>();
  const entries = items
    .filter((item) => item.text.trim())
    .map((item) => {
      const base = baseName(item.name).replace(/[\\/:*?"<>|]+/g, "_");
      let name = `${base}.md`;
      for (let n = 2; used.has(name.toLowerCase()); n++) name = `${base} (${n}).md`;
      used.add(name.toLowerCase());
      return { name, data: item.text };
    });
  return createZip(entries);
}
