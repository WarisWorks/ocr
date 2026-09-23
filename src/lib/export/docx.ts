import { createZip, dataUrlToBytes, type ZipEntry } from "@/lib/export/zip";
import {
  inlineText,
  isRtl,
  parseBlocks,
  type Block,
  type Inline,
} from "@/lib/export/markdown-blocks";

/**
 * Markdown → Word (.docx), written directly as Office Open XML.
 *
 * Covers what OCR output actually contains: headings, paragraphs with basic
 * emphasis, bullet and numbered lists, tables, code, rules and the figures
 * Mistral cut out of the page. Paragraphs in Uyghur or Arabic are marked
 * right-to-left (`w:bidi` / `w:rtl`) so Word lays them out correctly instead
 * of flipping punctuation to the wrong end of the line.
 */

type ImageMap = Record<string, string>;

type Media = { id: string; target: string; bytes: Uint8Array; width: number; height: number };

const EMU_PER_PX = 9525;
/** 6.3 inches: the text width of an A4 page with Word's default margins. */
const MAX_IMAGE_WIDTH_PX = 605;

export async function buildDocx(
  markdown: string,
  { title, images = {} }: { title?: string; images?: ImageMap } = {},
): Promise<Uint8Array<ArrayBuffer>> {
  const blocks = parseBlocks(markdown);
  const mediaBySrc = new Map<string, Media>();

  // Measure and collect every referenced image up front.
  for (const block of blocks) {
    for (const inline of blockInlines(block)) {
      if (inline.type !== "image" || !images[inline.src] || mediaBySrc.has(inline.src)) continue;
      const { bytes, mime } = dataUrlToBytes(images[inline.src]);
      const size = await imageSize(images[inline.src]);
      const n = mediaBySrc.size + 1;
      mediaBySrc.set(inline.src, {
        id: `rIdImg${n}`,
        target: `media/image${n}.${mime.includes("png") ? "png" : "jpeg"}`,
        bytes,
        ...size,
      });
    }
  }
  const media = [...mediaBySrc.values()];
  const mediaFor = (src: string) => mediaBySrc.get(src);

  let drawingId = 1;
  const body = blocks
    .map((block) => renderBlock(block, { mediaFor, nextDrawingId: () => drawingId++ }))
    .join("");

  const document =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"` +
    ` xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"` +
    ` xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"` +
    ` xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"` +
    ` xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
    `<w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>` +
    `<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/>` +
    `</w:sectPr></w:body></w:document>`;

  const files: ZipEntry[] = [
    { name: "[Content_Types].xml", data: contentTypes(media) },
    { name: "_rels/.rels", data: ROOT_RELS },
    { name: "docProps/core.xml", data: coreProps(title ?? "OCR result") },
    { name: "word/document.xml", data: document },
    { name: "word/styles.xml", data: STYLES },
    { name: "word/_rels/document.xml.rels", data: documentRels(media) },
    ...media.map((m) => ({ name: `word/${m.target}`, data: m.bytes })),
  ];
  return createZip(files);
}

type RenderContext = {
  mediaFor: (src: string) => Media | undefined;
  nextDrawingId: () => number;
};

function renderBlock(block: Block, ctx: RenderContext): string {
  switch (block.type) {
    case "heading":
      return paragraph(block.inlines, ctx, { style: `Heading${block.level}` });
    case "paragraph":
      return paragraph(block.inlines, ctx);
    case "list":
      return block.items
        .map((item, i) =>
          paragraph([{ type: "text", text: block.ordered ? `${i + 1}. ` : "• " }, ...item], ctx, {
            style: "ListParagraph",
          }),
        )
        .join("");
    case "code":
      return block.text
        .split("\n")
        .map((line) => paragraph([{ type: "code", text: line || " " }], ctx, { style: "Code" }))
        .join("");
    case "hr":
      return `<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="999999"/></w:pBdr></w:pPr></w:p>`;
    case "table":
      return table(block.header, block.rows);
  }
}

function paragraph(inlines: Inline[], ctx: RenderContext, { style }: { style?: string } = {}) {
  const rtl = isRtl(inlineText(inlines));
  const pPr = `<w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ""}${rtl ? '<w:bidi/><w:jc w:val="right"/>' : ""}</w:pPr>`;
  const runs = inlines.map((inline) => run(inline, rtl, ctx)).join("");
  return `<w:p>${pPr}${runs}</w:p>`;
}

function run(inline: Inline, rtl: boolean, ctx: RenderContext): string {
  if (inline.type === "image") {
    const media = ctx.mediaFor(inline.src);
    if (!media) return inline.alt ? textRun(`[${inline.alt}]`, "", rtl) : "";
    return drawing(media, ctx.nextDrawingId(), inline.alt);
  }
  const props =
    inline.type === "bold"
      ? "<w:b/><w:bCs/>"
      : inline.type === "italic"
        ? "<w:i/><w:iCs/>"
        : inline.type === "strike"
          ? "<w:strike/>"
          : inline.type === "code"
            ? `<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/>`
            : inline.type === "link"
              ? `<w:color w:val="1D4ED8"/><w:u w:val="single"/>`
              : "";
  return textRun(inline.text, props, rtl);
}

function textRun(text: string, props: string, rtl: boolean) {
  const rPr = props || rtl ? `<w:rPr>${props}${rtl ? "<w:rtl/>" : ""}</w:rPr>` : "";
  return `<w:r>${rPr}<w:t xml:space="preserve">${xml(text)}</w:t></w:r>`;
}

function table(header: string[], rows: string[][]) {
  const columns = Math.max(header.length, ...rows.map((r) => r.length));
  const cell = (text: string, bold: boolean) => {
    const rtl = isRtl(text);
    return (
      `<w:tc><w:tcPr><w:tcW w:w="0" w:type="auto"/></w:tcPr>` +
      `<w:p><w:pPr>${rtl ? "<w:bidi/>" : ""}</w:pPr>${textRun(text, bold ? "<w:b/><w:bCs/>" : "", rtl)}</w:p></w:tc>`
    );
  };
  const row = (cells: string[], bold: boolean) =>
    `<w:tr>${Array.from({ length: columns }, (_, i) => cell(cells[i] ?? "", bold)).join("")}</w:tr>`;
  const border = (side: string) =>
    `<w:${side} w:val="single" w:sz="4" w:space="0" w:color="BFBFBF"/>`;
  return (
    `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>` +
    ["top", "left", "bottom", "right", "insideH", "insideV"].map(border).join("") +
    `</w:tblBorders></w:tblPr>` +
    row(header, true) +
    rows.map((r) => row(r, false)).join("") +
    `</w:tbl><w:p/>`
  );
}

function drawing(media: Media, id: number, alt: string) {
  const scale = Math.min(1, MAX_IMAGE_WIDTH_PX / media.width);
  const cx = Math.round(media.width * scale * EMU_PER_PX);
  const cy = Math.round(media.height * scale * EMU_PER_PX);
  return (
    `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">` +
    `<wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="Picture ${id}" descr="${xml(alt)}"/>` +
    `<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
    `<pic:pic><pic:nvPicPr><pic:cNvPr id="${id}" name="Picture ${id}"/><pic:cNvPicPr/></pic:nvPicPr>` +
    `<pic:blipFill><a:blip r:embed="${media.id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>` +
    `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>` +
    `<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>` +
    `</a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`
  );
}

function blockInlines(block: Block): Inline[] {
  if (block.type === "heading" || block.type === "paragraph") return block.inlines;
  if (block.type === "list") return block.items.flat();
  return [];
}

function imageSize(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () =>
      resolve({ width: img.naturalWidth || 400, height: img.naturalHeight || 300 });
    img.onerror = () => resolve({ width: 400, height: 300 });
    img.src = dataUrl;
  });
}

function xml(text: string) {
  return stripControl(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** XML 1.0 forbids most control characters outright; OCR text can carry them. */
function stripControl(text: string) {
  let out = "";
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code < 0x20 && code !== 0x09 && code !== 0x0a && code !== 0x0d) continue;
    out += ch;
  }
  return out;
}

function contentTypes(media: Media[]) {
  const hasPng = media.some((m) => m.target.endsWith(".png"));
  const hasJpeg = media.some((m) => m.target.endsWith(".jpeg"));
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    (hasPng ? `<Default Extension="png" ContentType="image/png"/>` : "") +
    (hasJpeg ? `<Default Extension="jpeg" ContentType="image/jpeg"/>` : "") +
    `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
    `<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>` +
    `<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>` +
    `</Types>`
  );
}

const ROOT_RELS =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +
  `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>` +
  `</Relationships>`;

function documentRels(media: Media[]) {
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
    media
      .map(
        (m) =>
          `<Relationship Id="${m.id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${m.target}"/>`,
      )
      .join("") +
    `</Relationships>`
  );
}

function coreProps(title: string) {
  const now = new Date().toISOString().replace(/\.\d+Z$/, "Z");
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"` +
    ` xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/"` +
    ` xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">` +
    `<dc:title>${xml(title)}</dc:title><dc:creator>UyghurAI OCR</dc:creator>` +
    `<dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created>` +
    `</cp:coreProperties>`
  );
}

const STYLES =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
  `<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="ALKATIP Basma"/>` +
  `<w:sz w:val="22"/><w:szCs w:val="24"/></w:rPr></w:rPrDefault>` +
  `<w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>` +
  `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>` +
  [1, 2, 3]
    .map(
      (level) =>
        `<w:style w:type="paragraph" w:styleId="Heading${level}"><w:name w:val="heading ${level}"/>` +
        `<w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/>` +
        `<w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="${level - 1}"/></w:pPr>` +
        `<w:rPr><w:b/><w:bCs/><w:sz w:val="${36 - level * 4}"/><w:szCs w:val="${36 - level * 4}"/></w:rPr></w:style>`,
    )
    .join("") +
  `<w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/>` +
  `<w:basedOn w:val="Normal"/><w:pPr><w:ind w:left="360"/><w:spacing w:after="60"/></w:pPr></w:style>` +
  `<w:style w:type="paragraph" w:styleId="Code"><w:name w:val="Code"/><w:basedOn w:val="Normal"/>` +
  `<w:pPr><w:spacing w:after="0"/></w:pPr><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/><w:sz w:val="20"/></w:rPr></w:style>` +
  `</w:styles>`;
