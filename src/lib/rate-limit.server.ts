/**
 * Best-effort, in-memory rate limiting for the API routes.
 *
 * Workers isolates are recycled and not shared, so this is a floor against
 * casual abuse of a paid API — not a security control. It keeps no user
 * content: only a client key (the connecting IP) and request timestamps.
 */

type Bucket = number[];

const buckets = new Map<string, Bucket>();

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

export function rateLimit(
  key: string,
  { max, windowMs = 60_000, now = Date.now() }: { max: number; windowMs?: number; now?: number },
): RateLimitResult {
  const cutoff = now - windowMs;
  const hits = (buckets.get(key) ?? []).filter((t) => t > cutoff);

  if (hits.length >= max) {
    buckets.set(key, hits);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((hits[0] + windowMs - now) / 1000)),
    };
  }

  hits.push(now);
  buckets.set(key, hits);

  // Opportunistic sweep so a long-lived isolate does not accumulate clients.
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (v.every((t) => t <= cutoff)) buckets.delete(k);
  }

  return { allowed: true, remaining: max - hits.length, retryAfterSeconds: 0 };
}

/** The connecting client, as Cloudflare or a proxy reports it. */
export function clientKey(request: Request, scope: string): string {
  const headers = request.headers;
  const ip =
    headers.get("cf-connecting-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headers.get("x-real-ip") ??
    "unknown";
  return `${scope}:${ip}`;
}

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
} as const;

export function json(body: unknown, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      // OCR output is user content: never let a shared cache keep it.
      "Cache-Control": "no-store",
      ...CORS_HEADERS,
      ...extra,
    },
  });
}

export function tooManyRequests(limit: RateLimitResult) {
  return json(
    {
      error: "Too many requests. Please wait a moment and try again.",
      retryAfterSeconds: limit.retryAfterSeconds,
    },
    429,
    { "Retry-After": String(limit.retryAfterSeconds) },
  );
}
