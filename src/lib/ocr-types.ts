/**
 * Shapes shared by the OCR API route and the client.
 *
 * Browser OCR produces plain text in the markdown field. The optional Mistral
 * API returns one Markdown document per page plus the figures it cut out
 * of that page. Keeping pages separate (rather than joining them into one
 * string on the server, as before) is what lets the client show page-by-page
 * results, sync text with thumbnails, and export images and tables.
 */

export type OcrBox = { x0: number; y0: number; x1: number; y1: number };

export type OcrImage = {
  /** The id Mistral uses in the Markdown, e.g. `img-0.jpeg` in `![img-0.jpeg](img-0.jpeg)`. */
  id: string;
  /** Position on the page, in the page's pixel dimensions. */
  bbox: OcrBox | null;
  /** `data:image/...;base64,...`, when images were requested. */
  dataUrl: string | null;
};

export type OcrPage = {
  /** 1-based page number in the source document. */
  page: number;
  markdown: string;
  images: OcrImage[];
  dimensions: { width: number; height: number; dpi: number } | null;
};

export type OcrResponse = {
  text: string;
  pageCount: number;
  pages: OcrPage[];
  language: string;
};

/** Failure metadata returned by the optional Mistral OCR API. */
export type OcrErrorResponse = {
  error: string;
  code?: "OCR_PROVIDER_LIMIT_ZERO";
  /** False when another request cannot resolve a provider/configuration failure. */
  retryable?: boolean;
  retryAfterSeconds?: number;
};
