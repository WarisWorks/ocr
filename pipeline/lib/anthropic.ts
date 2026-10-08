/**
 * Anthropic client singleton + small helpers shared by proofread and QA.
 *
 * The SDK is the recommended surface (it owns the Batch API, prompt caching, and
 * structured-output plumbing). Keep the key server-side only.
 */

import Anthropic from "@anthropic-ai/sdk";
import { requireAnthropic } from "./config";

let client: Anthropic | null = null;

export function anthropic(): Anthropic {
  if (!client) client = new Anthropic({ apiKey: requireAnthropic().apiKey });
  return client;
}

/** Concatenate the text blocks of a message's content. */
export function messageText(content: Anthropic.Messages.ContentBlock[]): string {
  return content
    .filter((b): b is Anthropic.Messages.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");
}

/** Parse a model's JSON reply, tolerating an accidental ```json fence. */
export function extractJson<T>(content: Anthropic.Messages.ContentBlock[]): T | null {
  const raw = messageText(content).trim();
  const unfenced = /^```[a-z]*\n([\s\S]*?)\n?```$/i.exec(raw)?.[1] ?? raw;
  try {
    return JSON.parse(unfenced) as T;
  } catch {
    return null;
  }
}
