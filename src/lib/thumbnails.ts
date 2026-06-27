import { createStore, get, set, del, clear, keys } from "idb-keyval";

const store = createStore("UyghurAI-ocr-thumbs", "thumbs");
const MAX_DIM = 320;

export async function getThumbnail(id: string): Promise<string | undefined> {
  return get<string>(id, store);
}

export async function setThumbnail(id: string, dataUrl: string): Promise<void> {
  await set(id, dataUrl, store);
}

export async function deleteThumbnail(id: string): Promise<void> {
  await del(id, store);
}

export async function clearThumbnails(): Promise<void> {
  await clear(store);
}

export async function pruneThumbnails(validIds: Iterable<string>): Promise<void> {
  const valid = new Set(validIds);
  const allKeys = await keys(store);
  await Promise.all(
    allKeys
      .filter((k): k is string => typeof k === "string" && !valid.has(k))
      .map((k) => del(k, store)),
  );
}

async function downscaleImageBitmap(bitmap: ImageBitmap): Promise<string> {
  const ratio = Math.min(1, MAX_DIM / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * ratio));
  const h = Math.max(1, Math.round(bitmap.height * ratio));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unsupported");
  ctx.drawImage(bitmap, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", 0.78);
}

export async function generateThumbnail(file: File): Promise<string | null> {
  try {
    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (isPdf) {
      const pdfjs = await import("pdfjs-dist");
      const workerUrl = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
      const buf = await file.arrayBuffer();
      const doc = await pdfjs.getDocument({ data: buf }).promise;
      try {
        const page = await doc.getPage(1);
        const viewport = page.getViewport({ scale: 1 });
        const scale = MAX_DIM / Math.max(viewport.width, viewport.height);
        const v = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(v.width);
        canvas.height = Math.ceil(v.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) return null;
        await page.render({ canvas, canvasContext: ctx, viewport: v }).promise;
        return canvas.toDataURL("image/jpeg", 0.78);
      } finally {
        void doc.cleanup();
      }
    }

    const bitmap = await createImageBitmap(file);
    try {
      return await downscaleImageBitmap(bitmap);
    } finally {
      bitmap.close();
    }
  } catch {
    return null;
  }
}
