import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import {
  BookOpen,
  Library as LibraryIcon,
  Loader2,
  MessageSquareText,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { AppFooter } from "@/components/app-footer";
import { useI18n } from "@/lib/i18n";
import { pageRange, snippetParts, type LibraryDocument, type LibraryHit } from "@/lib/library";
import { askLibrary, LibraryError, listBooks, searchLibrary } from "@/lib/library-client";

const SITE_URL = "https://aiocr.idirak.com";
const SMART_KEY = "UyghurAI-library-smart";

type LibrarySearch = { q?: string; book?: string };

export const Route = createFileRoute("/library/")({
  validateSearch: (search: Record<string, unknown>): LibrarySearch => ({
    q: typeof search.q === "string" && search.q ? search.q : undefined,
    book: typeof search.book === "string" && search.book ? search.book : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Library — UyghurAI OCR | Search digitized Uyghur books" },
      {
        name: "description",
        content: "Search the full text of digitized Uyghur books, by keyword or by meaning.",
      },
      { property: "og:title", content: "Library — UyghurAI OCR" },
      { property: "og:url", content: `${SITE_URL}/library` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/library` }],
  }),
  component: LibraryPage,
});

type Status =
  | { kind: "idle" }
  | { kind: "loading"; progress?: number }
  | { kind: "done"; results: LibraryHit[]; smartFailed: boolean }
  | { kind: "error"; message: string };

function readSmart(): boolean {
  try {
    return localStorage.getItem(SMART_KEY) === "1";
  } catch {
    return false;
  }
}

function LibraryPage() {
  const { t } = useI18n();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [query, setQuery] = useState(search.q ?? "");
  const [smart, setSmart] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [books, setBooks] = useState<LibraryDocument[] | null>(null);
  const [booksError, setBooksError] = useState<string | null>(null);

  useEffect(() => setSmart(readSmart()), []);

  useEffect(() => {
    listBooks()
      .then(setBooks)
      .catch((e) =>
        setBooksError(
          e instanceof LibraryError && e.code === "not_configured"
            ? t("libraryNotConfigured")
            : t("libraryError"),
        ),
      );
  }, [t]);

  // Run the search whenever the URL's ?q / ?book (or the smart toggle) changes.
  useEffect(() => {
    const q = search.q?.trim();
    setQuery(search.q ?? "");
    if (!q) {
      setStatus({ kind: "idle" });
      return;
    }
    let cancelled = false;
    (async () => {
      setStatus({ kind: "loading" });
      let embedding: number[] | null = null;
      let smartFailed = false;
      if (smart) {
        try {
          const { embedLibraryQuery } = await import("@/lib/library-embed");
          embedding = await embedLibraryQuery(q, (progress) => {
            if (!cancelled && progress < 100) setStatus({ kind: "loading", progress });
          });
        } catch (e) {
          console.warn("[library] smart search unavailable", e);
          smartFailed = true;
        }
      }
      try {
        const { results } = await searchLibrary({ q, embedding, documentId: search.book });
        if (!cancelled) setStatus({ kind: "done", results, smartFailed });
      } catch (e) {
        if (cancelled) return;
        const message =
          e instanceof LibraryError && e.code === "not_configured"
            ? t("libraryNotConfigured")
            : t("libraryError");
        setStatus({ kind: "error", message });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [search.q, search.book, smart, t]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void navigate({ to: "/library", search: { q: query.trim() || undefined, book: search.book } });
  };

  const toggleSmart = (on: boolean) => {
    setSmart(on);
    try {
      localStorage.setItem(SMART_KEY, on ? "1" : "0");
    } catch {
      /* private mode: the toggle still works for this visit */
    }
  };

  const bookTitle = search.book ? books?.find((b) => b.id === search.book)?.title : undefined;

  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8 sm:py-16">
        <header className="mb-6 sm:mb-8">
          <div className="mb-2 flex items-center gap-2 sm:mb-3">
            <LibraryIcon className="size-4 text-muted-foreground sm:size-5" />
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
              {t("libraryTitle")}
            </h1>
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">{t("librarySubtitle")}</p>
        </header>

        <form onSubmit={submit} className="mb-3 flex gap-2" role="search">
          <div className="relative min-w-0 flex-1">
            <Search className="absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("librarySearchPlaceholder")}
              aria-label={t("librarySearchPlaceholder")}
              dir="auto"
              maxLength={300}
              className="h-11 rounded-full border-foreground/20 ps-10 text-sm"
            />
          </div>
          <Button type="submit" className="h-11 rounded-full px-5">
            {t("librarySearch")}
          </Button>
        </form>

        <label className="mb-6 flex cursor-pointer items-start gap-3 text-sm">
          <Switch checked={smart} onCheckedChange={toggleSmart} className="mt-0.5" />
          <span>
            <span className="inline-flex items-center gap-1 font-medium">
              <Sparkles className="size-3.5" /> {t("librarySmartSearch")}
            </span>
            <span className="block text-xs text-muted-foreground">
              {t("librarySmartSearchHint")}
            </span>
          </span>
        </label>

        {search.book && (
          <p className="mb-4 text-xs text-muted-foreground">
            {t("libraryBooks")}: <span dir="auto">{bookTitle ?? search.book}</span> ·{" "}
            <Link to="/library" search={{ q: search.q }} className="underline">
              ✕
            </Link>
          </p>
        )}

        {status.kind === "loading" && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
            <Loader2 className="size-4 animate-spin" />
            {status.progress !== undefined
              ? t("librarySmartLoading", { progress: status.progress })
              : t("librarySearch")}
          </p>
        )}

        {status.kind === "error" && <p className="text-sm text-destructive">{status.message}</p>}

        {status.kind === "done" && (
          <section aria-live="polite">
            {status.smartFailed && (
              <p className="mb-3 text-xs text-amber-600">{t("librarySmartFailed")}</p>
            )}
            {status.results.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("libraryNoResults")}</p>
            ) : (
              <>
                <p className="mb-3 text-xs text-muted-foreground">
                  {t("libraryResultsCount", { count: status.results.length })}
                </p>
                <ol className="space-y-3">
                  {status.results.map((hit) => (
                    <ResultCard key={hit.id} hit={hit} />
                  ))}
                </ol>
                <AskBox question={search.q ?? ""} hits={status.results} />
              </>
            )}
          </section>
        )}

        {status.kind === "idle" && (
          <section>
            <h2 className="mb-3 text-sm font-semibold">{t("libraryBooks")}</h2>
            {booksError ? (
              <p className="text-sm text-muted-foreground">{booksError}</p>
            ) : books === null ? (
              <Loader2 className="size-4 animate-spin text-muted-foreground" />
            ) : books.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("libraryEmpty")}</p>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {books.map((book) => (
                  <li key={book.id}>
                    <Link
                      to="/library/$id"
                      params={{ id: book.id }}
                      className="flex items-start gap-3 rounded-xl border border-foreground/15 p-4 transition hover:border-foreground/40"
                    >
                      <BookOpen className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0">
                        <span dir="auto" className="block truncate font-medium">
                          {book.title ?? "—"}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {[
                            book.author,
                            book.year,
                            t("libraryBookPages", { count: book.page_count }),
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
      <AppFooter />
    </div>
  );
}

function ResultCard({ hit }: { hit: LibraryHit }) {
  const { t } = useI18n();
  const range = pageRange(hit.page_start, hit.page_end);
  return (
    <li className="rounded-xl border border-foreground/15 p-4">
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 text-xs text-muted-foreground">
        <Link
          to="/library/$id"
          params={{ id: hit.document_id }}
          search={{ page: hit.page_start ?? undefined }}
          className="font-medium text-foreground hover:underline"
          dir="auto"
        >
          {hit.title ?? "—"}
        </Link>
        {range && (
          <span>
            {range[0] === range[1]
              ? t("libraryPage", { page: range[0] })
              : t("libraryPages", { start: range[0], end: range[1] })}
          </span>
        )}
      </div>
      <p dir="auto" className="text-sm leading-relaxed">
        {snippetParts(hit.snippet).map((part, i) =>
          part.match ? (
            <mark
              key={i}
              className="rounded bg-yellow-200/70 px-0.5 text-foreground dark:bg-yellow-500/30"
            >
              {part.text}
            </mark>
          ) : (
            <span key={i}>{part.text}</span>
          ),
        )}
      </p>
    </li>
  );
}

function AskBox({ question: initial, hits }: { question: string; hits: LibraryHit[] }) {
  const { t } = useI18n();
  const [question, setQuestion] = useState(initial);
  const [answer, setAnswer] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    setQuestion(initial);
    setAnswer(null);
    setError(false);
  }, [initial, hits]);

  const ask = async (e: FormEvent) => {
    e.preventDefault();
    if (!question.trim() || busy) return;
    setBusy(true);
    setError(false);
    try {
      setAnswer((await askLibrary(question.trim(), hits)).text);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6 rounded-xl border border-dashed border-foreground/25 p-4">
      <form onSubmit={ask} className="flex gap-2">
        <Input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={t("libraryAskPlaceholder")}
          aria-label={t("libraryAskPlaceholder")}
          dir="auto"
          maxLength={500}
          className="h-10 rounded-full text-sm"
        />
        <Button
          type="submit"
          variant="outline"
          className="h-10 rounded-full"
          disabled={busy || !question.trim()}
        >
          {busy ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <MessageSquareText className="size-4" />
          )}
          {t("libraryAsk")}
        </Button>
      </form>
      <p className="mt-2 text-xs text-muted-foreground">{t("libraryAskHint")}</p>
      {error && <p className="mt-3 text-sm text-destructive">{t("libraryAnswerFailed")}</p>}
      {answer && (
        <div className="mt-3">
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {t("libraryAnswerTitle")}
          </h3>
          <p dir="auto" className="whitespace-pre-wrap text-sm leading-relaxed">
            {answer}
          </p>
        </div>
      )}
    </div>
  );
}
