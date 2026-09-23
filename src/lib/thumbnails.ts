import { createStore, get, set, del, clear, keys } from "idb-keyval";
import { isPdfFile, renderPdfPage } from "@/lib/pdf";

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
    if (isPdfFile(file)) {
      const canvas = await renderPdfPage(file, 1, MAX_DIM);
      return canvas.toDataURL("image/jpeg", 0.78);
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
