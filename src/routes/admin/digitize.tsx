import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Check, FileText, Loader2, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { renderPdfPage, canvasToBlob } from "@/lib/pdf";

/**
 * Minimal admin console for the digitization pipeline.
 *
 * Job status, cost, and the native-speaker review queue. All data comes from the
 * server route /api/admin/digitize (which holds the service-role key); the page
 * only sends the shared ADMIN_TOKEN. RTL-safe: page text is shown dir="rtl".
 */

export const Route = createFileRoute("/admin/digitize")({
  head: () => ({
    meta: [
      { title: "Digitization Admin — UyghurAI OCR" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminDigitize,
});

const TOKEN_KEY = "digitize_admin_token";

interface DocProgress {
  id: string;
  title: string | null;
  author: string | null;
  year: number | null;
  status: string;
  page_count: number;
  ocr_done: number;
  proofread_done: number;
  qa_done: number;
  needs_review: number;
  chunks: number;
  chunks_embedded: number;
}
interface StageCost {
  stage: string;
  provider: string;
  usd: number;
  tokens: number;
  pages: number;
}
interface QueueItem {
  id: string;
  document_id: string;
  document_title: string | null;
  page_number: number;
  qa_score: number | null;
  review_status: string;
}
interface Dashboard {
  budget: { capUsd: number; claudeSpentUsd: number; remainingUsd: number };
  cost: { totalUsd: number; byStage: StageCost[] };
  documents: DocProgress[];
  reviewQueue: QueueItem[];
}
interface PageDetail {
  id: string;
  document_id: string;
  page_number: number;
  language: string;
  ocr_text: string | null;
  proofread_text: string | null;
  reviewed_text: string | null;
  proofread_notes: string | null;
  uncertain: { text: string; reason?: string }[];
  qa_score: number | null;
  review_status: string;
  imageUrl: string | null;
  pdfUrl: string | null;
}

function money(n: number) {
  return `$${n.toFixed(2)}`;
}

function AdminDigitize() {
  const [token, setToken] = useState<string>("");
  const [tokenInput, setTokenInput] = useState("");
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setToken(localStorage.getItem(TOKEN_KEY) ?? "");
  }, []);

  const api = useCallback(
    async (path: string, init?: RequestInit) => {
      const res = await fetch(`/api/admin/digitize${path}`, {
        ...init,
        headers: {
          "x-admin-token": token,
          ...(init?.body ? { "Content-Type": "application/json" } : {}),
          ...init?.headers,
        },
      });
      const body = await res.json().catch(() => ({}));
      if (res.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        setToken("");
        throw new Error("Unauthorized — enter the admin token again.");
      }
      if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status})`);
      return body;
    },
    [token],
  );

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      setData(await api(""));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load.");
    } finally {
      setLoading(false);
    }
  }, [api, token]);

  useEffect(() => {
    if (token) void load();
  }, [token, load]);

  if (!token) {
    return (
      <div className="mx-auto max-w-md px-4 py-24">
        <h1 className="text-2xl font-semibold text-foreground">Digitization admin</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter the admin token (ADMIN_TOKEN) to continue.
        </p>
        <form
          className="mt-6 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!tokenInput.trim()) return;
            localStorage.setItem(TOKEN_KEY, tokenInput.trim());
            setToken(tokenInput.trim());
          }}
        >
          <Input
            type="password"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="Admin token"
            autoFocus
          />
          <Button type="submit">Unlock</Button>
        </form>
        {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-foreground">Digitization admin</h1>
        <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
          {loading ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
          <span className="ml-2">Refresh</span>
        </Button>
      </div>

      {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
      {!data && loading && <p className="mt-8 text-sm text-muted-foreground">Loading…</p>}

      {data && (
        <div className="mt-6 space-y-8">
          <BudgetAndCost data={data} />
          <DocumentsTable docs={data.documents} />
          <ReviewQueue queue={data.reviewQueue} api={api} onChanged={() => void load()} />
        </div>
      )}
    </div>
  );
}

function BudgetAndCost({ data }: { data: Dashboard }) {
  const { capUsd, claudeSpentUsd, remainingUsd } = data.budget;
  const pct = capUsd > 0 ? Math.min(100, (claudeSpentUsd / capUsd) * 100) : 0;
  return (
    <section className="grid gap-4 md:grid-cols-2">
      <div className="rounded-lg border border-border bg-card p-5">
        <h2 className="text-sm font-medium text-muted-foreground">Claude budget</h2>
        <p className="mt-1 text-2xl font-semibold text-foreground">
          {money(claudeSpentUsd)}{" "}
          <span className="text-base text-muted-foreground">/ {money(capUsd)}</span>
        </p>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={`h-full ${pct > 90 ? "bg-destructive" : "bg-primary"}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{money(remainingUsd)} remaining</p>
      </div>
      <div className="rounded-lg border border-border bg-card p-5">
        <h2 className="text-sm font-medium text-muted-foreground">Spend by stage</h2>
        <table className="mt-2 w-full text-sm">
          <tbody>
            {data.cost.byStage.length === 0 && (
              <tr>
                <td className="py-1 text-muted-foreground">No usage recorded yet.</td>
              </tr>
            )}
            {data.cost.byStage.map((s) => (
              <tr key={`${s.stage}-${s.provider}`} className="border-t border-border/50">
                <td className="py-1 text-foreground">{s.stage}</td>
                <td className="py-1 text-muted-foreground">{s.provider}</td>
                <td className="py-1 text-right text-foreground">{money(Number(s.usd))}</td>
              </tr>
            ))}
            <tr className="border-t border-border font-medium">
              <td className="py-1 text-foreground" colSpan={2}>
                Total
              </td>
              <td className="py-1 text-right text-foreground">{money(data.cost.totalUsd)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

function statusVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  if (status === "done") return "default";
  if (status === "error" || status === "paused_budget") return "destructive";
  return "secondary";
}

function DocumentsTable({ docs }: { docs: DocProgress[] }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-foreground">Documents ({docs.length})</h2>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-3 py-2">Title</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Pages</th>
              <th className="px-3 py-2">OCR</th>
              <th className="px-3 py-2">Proofread</th>
              <th className="px-3 py-2">QA</th>
              <th className="px-3 py-2">Review</th>
              <th className="px-3 py-2">Chunks</th>
            </tr>
          </thead>
          <tbody>
            {docs.length === 0 && (
              <tr>
                <td className="px-3 py-3 text-muted-foreground" colSpan={8}>
                  No documents ingested yet.
                </td>
              </tr>
            )}
            {docs.map((d) => (
              <tr key={d.id} className="border-t border-border/60">
                <td className="px-3 py-2">
                  <div className="font-medium text-foreground">{d.title ?? d.id.slice(0, 8)}</div>
                  {(d.author || d.year) && (
                    <div className="text-xs text-muted-foreground">
                      {[d.author, d.year].filter(Boolean).join(" · ")}
                    </div>
                  )}
                </td>
                <td className="px-3 py-2">
                  <Badge variant={statusVariant(d.status)}>{d.status}</Badge>
                </td>
                <td className="px-3 py-2 text-foreground">{d.page_count}</td>
                <td className="px-3 py-2 text-muted-foreground">{d.ocr_done}</td>
                <td className="px-3 py-2 text-muted-foreground">{d.proofread_done}</td>
                <td className="px-3 py-2 text-muted-foreground">{d.qa_done}</td>
                <td className="px-3 py-2">
                  {d.needs_review > 0 ? (
                    <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-500">
                      <AlertTriangle className="size-3.5" /> {d.needs_review}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">0</span>
                  )}
                </td>
                <td className="px-3 py-2 text-muted-foreground">
                  {d.chunks_embedded}/{d.chunks}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ReviewQueue({
  queue,
  api,
  onChanged,
}: {
  queue: QueueItem[];
  api: (path: string, init?: RequestInit) => Promise<unknown>;
  onChanged: () => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-foreground">Review queue ({queue.length})</h2>
      {queue.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing awaiting review.</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <ul className="max-h-[70vh] space-y-1 overflow-y-auto rounded-lg border border-border p-2">
            {queue.map((q) => (
              <li key={q.id}>
                <button
                  onClick={() => setSelected(q.id)}
                  className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors ${
                    selected === q.id ? "bg-accent text-accent-foreground" : "hover:bg-accent/50"
                  }`}
                >
                  <span className="truncate">
                    <FileText className="mr-1 inline size-3.5 text-muted-foreground" />
                    {q.document_title ?? q.document_id.slice(0, 8)} · p.{q.page_number}
                  </span>
                  {q.qa_score !== null && (
                    <span className="ml-2 shrink-0 text-xs text-muted-foreground">
                      {Number(q.qa_score).toFixed(2)}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
          <div>
            {selected ? (
              <ReviewPanel
                key={selected}
                pageId={selected}
                api={api}
                onDone={() => {
                  setSelected(null);
                  onChanged();
                }}
              />
            ) : (
              <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                Select a page to review.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function ReviewPanel({
  pageId,
  api,
  onDone,
}: {
  pageId: string;
  api: (path: string, init?: RequestInit) => Promise<unknown>;
  onDone: () => void;
}) {
  const [detail, setDetail] = useState<PageDetail | null>(null);
  const [text, setText] = useState("");
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setErr(null);
      try {
        const d = (await api(`?page_id=${encodeURIComponent(pageId)}`)) as PageDetail;
        if (cancelled) return;
        setDetail(d);
        setText(d.reviewed_text ?? d.proofread_text ?? d.ocr_text ?? "");
        if (d.imageUrl) {
          setImgSrc(d.imageUrl);
        } else if (d.pdfUrl) {
          // Render the PDF page in the browser with the app's pdf.js renderer.
          const blob = await (await fetch(d.pdfUrl)).blob();
          const canvas = await renderPdfPage(blob, d.page_number, 1400);
          const jpeg = await canvasToBlob(canvas, "image/jpeg", 0.85);
          if (!cancelled) setImgSrc(URL.createObjectURL(jpeg));
        }
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : "Failed to load page.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pageId, api]);

  const act = async (action: "approve" | "reject" | "edit") => {
    setBusy(true);
    setErr(null);
    try {
      await api("", {
        method: "POST",
        body: JSON.stringify({
          page_id: pageId,
          action,
          text: action === "edit" ? text : undefined,
        }),
      });
      onDone();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Action failed.");
      setBusy(false);
    }
  };

  if (err)
    return <p className="rounded-lg border border-border p-4 text-sm text-destructive">{err}</p>;
  if (!detail)
    return (
      <p className="rounded-lg border border-border p-8 text-sm text-muted-foreground">
        Loading page…
      </p>
    );

  const rtl = detail.language === "ug" || detail.language === "ar";

  return (
    <div className="grid gap-4 rounded-lg border border-border p-4 md:grid-cols-2">
      {/* Original image (left) */}
      <div className="space-y-2">
        <div className="text-xs text-muted-foreground">
          Original · page {detail.page_number}
          {detail.qa_score !== null && ` · QA ${Number(detail.qa_score).toFixed(2)}`}
        </div>
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={`Page ${detail.page_number}`}
            className="max-h-[70vh] w-full rounded-md border border-border object-contain"
          />
        ) : (
          <div className="flex h-64 items-center justify-center rounded-md border border-dashed border-border text-sm text-muted-foreground">
            <Loader2 className="mr-2 size-4 animate-spin" /> rendering…
          </div>
        )}
      </div>

      {/* Editable text (right) */}
      <div className="space-y-3">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          dir={rtl ? "rtl" : "ltr"}
          className="min-h-[50vh] font-[inherit] text-base leading-relaxed"
        />
        {detail.uncertain.length > 0 && (
          <div className="rounded-md bg-amber-50 p-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
            <span className="font-medium">Uncertain:</span>{" "}
            {detail.uncertain.map((u, i) => (
              <span key={i} dir={rtl ? "rtl" : "ltr"} className="mr-2 inline-block">
                “{u.text}”{u.reason ? ` (${u.reason})` : ""}
              </span>
            ))}
          </div>
        )}
        {detail.proofread_notes && (
          <p className="text-xs text-muted-foreground">Notes: {detail.proofread_notes}</p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => act("edit")} disabled={busy}>
            <Check className="mr-1 size-4" /> Save edit
          </Button>
          <Button variant="outline" onClick={() => act("approve")} disabled={busy}>
            Approve as-is
          </Button>
          <Button variant="ghost" onClick={() => act("reject")} disabled={busy}>
            <X className="mr-1 size-4" /> Reject
          </Button>
        </div>
      </div>
    </div>
  );
}
