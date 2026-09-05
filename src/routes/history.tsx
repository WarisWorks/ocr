import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { History as HistoryIcon, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toaster } from "@/components/ui/sonner";
import { HistoryCard } from "@/components/history-card";
import { AppFooter } from "@/components/app-footer";
import { useI18n } from "@/lib/i18n";
import {
  loadHistory,
  removeHistoryItem,
  updateHistoryItem,
  clearHistoryItems,
  type HistoryItem,
} from "@/lib/history";

const SITE_URL = "https://aicor.idirak.com";

export const Route = createFileRoute("/history")({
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
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (h) =>
        h.fileName.toLowerCase().includes(q) ||
        h.text.toLowerCase().includes(q) ||
        h.note.toLowerCase().includes(q),
    );
  }, [history, query]);

  const remove = (id: string) => setHistory((prev) => removeHistoryItem(prev, id));

  const save = (id: string, changes: { text: string; note: string }) =>
    setHistory((prev) => updateHistoryItem(prev, id, changes));

  const clearAll = () => setHistory(clearHistoryItems());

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
          {history.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-11 shrink-0 gap-1.5 rounded-full px-4 text-xs"
              onClick={clearAll}
            >
              <Trash2 className="size-3.5" />
              <span className="hidden sm:inline">{t("historyClearAll")}</span>
            </Button>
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

        <AppFooter />
      </div>
    </div>
  );
}
