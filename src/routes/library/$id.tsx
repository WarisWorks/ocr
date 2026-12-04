import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AppFooter } from "@/components/app-footer";
import { useI18n } from "@/lib/i18n";
import type { LibraryDocument, LibraryPage } from "@/lib/library";
import { getBook, LibraryError } from "@/lib/library-client";

type ReaderSearch = { page?: number };

export const Route = createFileRoute("/library/$id")({
  validateSearch: (search: Record<string, unknown>): ReaderSearch => {
    const page = Number(search.page);
    return { page: Number.isInteger(page) && page > 0 ? page : undefined };
  },
  head: () => ({ meta: [{ title: "Library — UyghurAI OCR" }] }),
  component: ReaderPage,
});

const SOURCE_KEY = {
  reviewed: "librarySourceReviewed",
  proofread: "librarySourceProofread",
  ocr: "librarySourceOcr",
} as const;

function ReaderPage() {
  const { t } = useI18n();
  const { id } = Route.useParams();
  const { page } = Route.useSearch();
  const navigate = useNavigate();
  const [book, setBook] = useState<{ document: LibraryDocument; pages: LibraryPage[] } | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setBook(null);
    setError(null);
    getBook(id)
      .then(setBook)
      .catch((e) =>
        setError(
          e instanceof LibraryError && e.code === "not_configured"
            ? t("libraryNotConfigured")
            : e.message || t("libraryError"),
        ),
      );
  }, [id, t]);

  // Jump to the page a search result pointed at.
  useEffect(() => {
    if (book && page) document.getElementById(`page-${page}`)?.scrollIntoView({ block: "start" });
  }, [book, page]);

  const searchBook = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim()) void navigate({ to: "/library", search: { q: query.trim(), book: id } });
  };

  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-16">
        <Link
          to="/library"
          className="mb-6 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:underline"
        >
          <ArrowLeft className="size-3.5 rtl:rotate-180" /> {t("libraryBack")}
        </Link>

        {error && <p className="text-sm text-destructive">{error}</p>}
        {!book && !error && <Loader2 className="size-5 animate-spin text-muted-foreground" />}

        {book && (
          <>
            <header className="mb-6">
              <h1 dir="auto" className="text-xl font-semibold tracking-tight sm:text-2xl">
                {book.document.title ?? "—"}
              </h1>
              <p className="mt-1 text-xs text-muted-foreground">
                {[
                  book.document.author,
                  book.document.year,
                  t("libraryBookPages", { count: book.document.page_count }),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </header>

            <form onSubmit={searchBook} className="mb-8 flex gap-2" role="search">
              <div className="relative min-w-0 flex-1">
                <Search className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("libraryFindInBook")}
                  aria-label={t("libraryFindInBook")}
                  dir="auto"
                  className="h-10 rounded-full ps-9 text-sm"
                />
              </div>
              <Button type="submit" variant="outline" className="h-10 rounded-full">
                {t("librarySearch")}
              </Button>
            </form>

            <div className="space-y-8">
              {book.pages.map((p) => (
                <article
                  key={p.page_number}
                  id={`page-${p.page_number}`}
                  className={`scroll-mt-24 rounded-xl border p-5 ${p.page_number === page ? "border-foreground/50" : "border-foreground/15"}`}
                >
                  <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{t("libraryPage", { page: p.page_number })}</span>
                    <span>{t(SOURCE_KEY[p.text_source] ?? "librarySourceOcr")}</span>
                  </div>
                  <div dir="auto" className="whitespace-pre-wrap text-base leading-loose">
                    {p.text ?? ""}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
      <AppFooter />
    </div>
  );
}
