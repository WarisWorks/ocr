import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Download, History as HistoryIcon, Search, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toaster } from "@/components/ui/sonner";
import { HistoryCard } from "@/components/history-card";
import { HistoryDetailDialog } from "@/components/history-detail-dialog";
import { AppFooter } from "@/components/app-footer";
import { useI18n } from "@/lib/i18n";
import {
  loadHistory,
  removeHistoryItem,
  updateHistoryItem,
  clearHistoryItems,
  exportHistory,
  importHistory,
  searchHistory,
  type HistoryItem,
} from "@/lib/history";
import { download } from "@/lib/export";

const SITE_URL = "https://aiocr.idirak.com";

type HistorySearch = { q?: string; open?: string };

export const Route = createFileRoute("/history")({
  validateSearch: (search: Record<string, unknown>): HistorySearch => ({
    q: typeof search.q === "string" && search.q ? search.q : undefined,
    open: typeof search.open === "string" && search.open ? search.open : undefined,
  }),
  head: () => ({
    meta: [
      { title: "OCR History — UyghurAI OCR | View Past Text Extractions" },
      {
        name: "description",
        content:
          "View and manage your OCR history. Search, edit, and share previously extracted text from images and PDFs.",
      },
      { property: "og:title", content: "OCR History — UyghurAI OCR" },
      {
        property: "og:description",
        content: "View and manage your previously extracted text from images and PDFs.",
      },
      { property: "og:url", content: `${SITE_URL}/history` },
      { name: "robots", content: "noindex, follow" }, // Don't index personal history page
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/history` }],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const { t } = useI18n();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [query, setQuery] = useState(search.q ?? "");
  const importRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void loadHistory().then(setHistory);
  }, []);

  // A search typed in the command palette arrives as ?q=.
  useEffect(() => {
    if (search.q !== undefined) setQuery(search.q);
  }, [search.q]);

  const filtered = useMemo(
    () => (query.trim() ? searchHistory(history, query, Infinity).map((m) => m.item) : history),
    [history, query],
  );

  // An entry picked in the command palette arrives as ?open=<id>.
  const opened = search.open ? (history.find((h) => h.id === search.open) ?? null) : null;
  const closeOpened = () =>
    void navigate({ to: "/history", search: { q: search.q }, replace: true });

  const remove = (id: string) => void removeHistoryItem(id).then(setHistory);

  const save = (id: string, changes: { text: string; note: string }) =>
    void updateHistoryItem(id, changes).then(setHistory);

  const clearAll = () => void clearHistoryItems().then(setHistory);

  const exportAll = async () => {
    const json = await exportHistory();
    download(
      json,
      `uyghurai-ocr-history-${new Date().toISOString().slice(0, 10)}.json`,
      "application/json",
    );
  };

  const importFile = async (file: File | undefined) => {
    if (importRef.current) importRef.current.value = "";
    if (!file) return;
    try {
      const { items, added, total } = await importHistory(await file.text());
      setHistory(items);
      toast.success(t("toastHistoryImported", { added, total }));
    } catch (e) {
      toast.error(t("toastHistoryImportFailed"), {
        description: e instanceof Error ? e.message : undefined,
      });
    }
  };

  return (
    <div className="w-full">
      <Toaster richColors position="top-center" />
      <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-16">
        <header className="mb-6 sm:mb-8">
          <div className="mb-2 flex items-center gap-2 sm:mb-3">
            <HistoryIcon className="size-4 text-muted-foreground sm:size-5" />
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
              {t("historyPageTitle")}
            </h1>
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">{t("historyPageSubtitle")}</p>
        </header>

        <div className="mb-4 flex flex-wrap items-center gap-2 sm:mb-6 sm:gap-3">
          <div className="relative min-w-0 flex-1">
            <Search className="absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("historySearchPlaceholder")}
              className="h-11 rounded-full border-foreground/20 ps-10 text-sm"
            />
          </div>
          <input
            ref={importRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => void importFile(e.target.files?.[0])}
          />
          <Button
            variant="ghost"
            size="sm"
            className="h-11 shrink-0 gap-1.5 rounded-full px-4 text-xs"
            onClick={() => importRef.current?.click()}
          >
            <Upload className="size-3.5" />
            <span className="hidden sm:inline">{t("historyImport")}</span>
          </Button>
          {history.length > 0 && (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="h-11 shrink-0 gap-1.5 rounded-full px-4 text-xs"
                onClick={() => void exportAll()}
              >
                <Download className="size-3.5" />
                <span className="hidden sm:inline">{t("historyExport")}</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-11 shrink-0 gap-1.5 rounded-full px-4 text-xs"
                onClick={clearAll}
              >
                <Trash2 className="size-3.5" />
                <span className="hidden sm:inline">{t("historyClearAll")}</span>
              </Button>
            </>
          )}
        </div>

        {filtered.length === 0 ? (
          <p className="rounded-3xl border-2 border-dashed border-foreground/15 p-10 text-center text-sm text-muted-foreground">
            {history.length === 0 ? t("historyEmpty") : t("historyNoResults")}
          </p>
        ) : (
          <ul className="grid gap-2 sm:gap-3 sm:grid-cols-2">
            {filtered.map((item) => (
              <HistoryCard key={item.id} item={item} onRemove={remove} onSave={save} />
            ))}
          </ul>
        )}

        <HistoryDetailDialog
          item={opened}
          open={opened !== null}
          onOpenChange={(open) => {
            if (!open) closeOpened();
          }}
          onSave={save}
        />

        <AppFooter />
      </div>
    </div>
  );
}
