import { createFileRoute } from "@tanstack/react-router";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { CORS_HEADERS, clientKey, json, rateLimit, tooManyRequests } from "@/lib/rate-limit.server";

/**
 * Admin API for /admin/digitize.
 *
 * Server-only: it holds the Supabase service-role key (never shipped to the
 * browser) and is gated by a shared ADMIN_TOKEN sent in the `x-admin-token`
 * header. The page never talks to Supabase directly — it goes through here.
 *
 * GET                    → dashboard: documents, cost, budget, review queue
 * GET ?page_id=<id>      → one page's detail + a signed URL for its original
 * POST {page_id, action} → review action: approve | reject | edit (with text)
 */

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "digitize-originals";
const BUDGET_USD = Number(process.env.CLAUDE_BUDGET_USD || 300);

let client: SupabaseClient | null = null;
function db(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  if (!client) client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}

/** Returns a Response to short-circuit when auth fails, else null to proceed. */
function authFailure(request: Request): Response | null {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected) return json({ error: "Admin console is disabled: ADMIN_TOKEN is not set." }, 503);
  const provided = request.headers.get("x-admin-token");
  if (!provided || provided !== expected) return json({ error: "Unauthorized." }, 401);
  return null;
}

async function dashboard(sb: SupabaseClient) {
  const [{ data: documents }, { data: stages }, spend, { data: queue }] = await Promise.all([
    sb.from("document_progress").select("*").order("updated_at", { ascending: false }).limit(200),
    sb.from("usage_by_stage").select("stage,provider,usd,tokens,pages"),
    sb.rpc("pipeline_claude_spend"),
    sb
      .from("pages")
      .select("id,document_id,page_number,qa_score,proofread_notes,review_status,documents(title)")
      .eq("needs_review", true)
      .eq("review_status", "pending")
      .order("document_id")
      .order("page_number")
      .limit(100),
  ]);

  const claudeSpent = Number(spend.data ?? 0);
  const totalUsd = (stages ?? []).reduce((a, s) => a + Number(s.usd), 0);

  return json({
    budget: {
      capUsd: BUDGET_USD,
      claudeSpentUsd: claudeSpent,
      remainingUsd: BUDGET_USD - claudeSpent,
    },
    cost: { totalUsd, byStage: stages ?? [] },
    documents: documents ?? [],
    reviewQueue: (queue ?? []).map((p) => ({
      id: p.id,
      document_id: p.document_id,
      document_title: (p.documents as { title?: string } | null)?.title ?? null,
      page_number: p.page_number,
      qa_score: p.qa_score,
      proofread_notes: p.proofread_notes,
      review_status: p.review_status,
    })),
  });
}

async function pageDetail(sb: SupabaseClient, pageId: string) {
  const { data: page, error } = await sb.from("pages").select("*").eq("id", pageId).single();
  if (error || !page) return json({ error: "Page not found." }, 404);

  const { data: doc } = await sb
    .from("documents")
    .select("title,author,year,language,storage_path")
    .eq("id", page.document_id)
    .single();

  // Prefer a per-page image; otherwise hand back the PDF + page number so the
  // client renders that page with pdf.js (reusing the app's renderer).
  let imageUrl: string | null = null;
  let pdfUrl: string | null = null;
  if (page.storage_path) {
    const { data } = await sb.storage.from(BUCKET).createSignedUrl(page.storage_path, 3600);
    imageUrl = data?.signedUrl ?? null;
  } else if (doc?.storage_path) {
    const { data } = await sb.storage.from(BUCKET).createSignedUrl(doc.storage_path, 3600);
    pdfUrl = data?.signedUrl ?? null;
  }

  return json({
    id: page.id,
    document_id: page.document_id,
    document: doc ?? null,
    page_number: page.page_number,
    language: doc?.language ?? "ug",
    ocr_text: page.ocr_text,
    proofread_text: page.proofread_text,
    reviewed_text: page.reviewed_text,
    proofread_notes: page.proofread_notes,
    uncertain: page.proofread_uncertain ?? [],
    qa_score: page.qa_score,
    qa_diff: page.qa_diff,
    review_status: page.review_status,
    imageUrl,
    pdfUrl,
  });
}

export const Route = createFileRoute("/api/admin/digitize")({
  server: {
    handlers: {
      OPTIONS: async () =>
        new Response(null, {
          status: 204,
          headers: {
            ...CORS_HEADERS,
            "Access-Control-Allow-Headers": "Content-Type, x-admin-token",
          },
        }),

      GET: async ({ request }) => {
        const denied = authFailure(request);
        if (denied) return denied;
        const limit = rateLimit(clientKey(request, "admin"), { max: 120 });
        if (!limit.allowed) return tooManyRequests(limit);

        const sb = db();
        if (!sb)
          return json(
            { error: "Server is missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY." },
            500,
          );

        const pageId = new URL(request.url).searchParams.get("page_id");
        return pageId ? pageDetail(sb, pageId) : dashboard(sb);
      },

      POST: async ({ request }) => {
        const denied = authFailure(request);
        if (denied) return denied;
        const limit = rateLimit(clientKey(request, "admin"), { max: 120 });
        if (!limit.allowed) return tooManyRequests(limit);

        const sb = db();
        if (!sb)
          return json(
            { error: "Server is missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY." },
            500,
          );

        let body: { page_id?: string; action?: string; text?: string };
        try {
          body = (await request.json()) as typeof body;
        } catch {
          return json({ error: "Invalid JSON body." }, 400);
        }
        if (!body.page_id || !body.action)
          return json({ error: "page_id and action are required." }, 400);

        let update: Record<string, unknown>;
        switch (body.action) {
          case "approve":
            update = { review_status: "approved", needs_review: false };
            break;
          case "reject":
            update = { review_status: "rejected", needs_review: false };
            break;
          case "edit":
            if (typeof body.text !== "string" || !body.text.trim()) {
              return json({ error: "edit requires non-empty text." }, 400);
            }
            update = { reviewed_text: body.text, review_status: "edited", needs_review: false };
            break;
          default:
            return json({ error: `Unknown action "${body.action}".` }, 400);
        }

        const { error } = await sb.from("pages").update(update).eq("id", body.page_id);
        if (error) return json({ error: error.message }, 500);
        return json({ ok: true });
      },
    },
  },
});
