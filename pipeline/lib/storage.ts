/**
 * Supabase Storage helpers for original uploads.
 *
 * Originals (PDFs and page images) live in a private bucket; the admin review UI
 * reads them through short-lived signed URLs. The service-role client is
 * server-only, so these never run in the browser.
 */

import { supabase, storageBucket } from "./supabase";
import { log } from "./log";

/** Create the storage bucket if it doesn't exist yet (private). */
export async function ensureBucket(): Promise<void> {
  const bucket = storageBucket();
  const { data } = await supabase().storage.getBucket(bucket);
  if (data) return;
  const { error } = await supabase().storage.createBucket(bucket, { public: false });
  if (error && !/already exists|duplicate/i.test(error.message)) {
    throw new Error(`Could not create storage bucket "${bucket}": ${error.message}`);
  }
  log.info(`Created storage bucket "${bucket}".`);
}

export async function uploadOriginal(
  path: string,
  bytes: Uint8Array | ArrayBuffer,
  contentType: string,
): Promise<void> {
  const { error } = await supabase()
    .storage.from(storageBucket())
    .upload(path, bytes, { contentType, upsert: true });
  if (error) throw new Error(`Upload failed (${path}): ${error.message}`);
}

/** Time-limited URL for reading an original (used by the admin review queue). */
export async function signedUrl(path: string, expiresIn = 3600): Promise<string | null> {
  const { data, error } = await supabase()
    .storage.from(storageBucket())
    .createSignedUrl(path, expiresIn);
  if (error || !data) {
    log.warn(`Signed URL failed (${path}): ${error?.message ?? "unknown"}`);
    return null;
  }
  return data.signedUrl;
}

export async function downloadOriginal(path: string): Promise<Uint8Array> {
  const { data, error } = await supabase().storage.from(storageBucket()).download(path);
  if (error || !data) throw new Error(`Download failed (${path}): ${error?.message ?? "unknown"}`);
  return new Uint8Array(await data.arrayBuffer());
}
