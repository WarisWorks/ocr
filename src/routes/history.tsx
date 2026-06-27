import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Download, History as HistoryIcon, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import { HistoryCard } from "@/components/history-card";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import { AppFooter } from "@/components/app-footer";
import { useI18n } from "@/lib/i18n";
import {
  loadHistory,
  removeHistoryItem,
  updateHistoryItem,
  clearHistoryItems,
  downloadHistoryAsJson,
  type HistoryItem,
} from "@/lib/history";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [{ title: "History — Lumen OCR" }],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [query, setQuery] = useState("");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const languageOptions = useMemo(
    () => Array.from(new Set(history.map((h) => h.language))).sort(),
    [history],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return history.filter((h) => {
      const matchesQuery =
        !q ||
        h.fileName.toLowerCase().includes(q) ||
        h.text.toLowerCase().includes(q) ||
        h.note.toLowerCase().includes(q);
      const matchesLanguage = languageFilter === "all" || h.language === languageFilter;
      const isPdf = h.fileType === "application/pdf" || h.fileName.toLowerCase().endsWith(".pdf");
      const matchesType = typeFilter === "all" || (typeFilter === "pdf" ? isPdf : !isPdf);
      return matchesQuery && matchesLanguage && matchesType;
    });
  }, [history, query, languageFilter, typeFilter]);

  const remove = (id: string) => setHistory((prev) => removeHistoryItem(prev, id));

  const save = (id: string, changes: { text: string; note: string }) =>
    setHistory((prev) => updateHistoryItem(prev, id, changes));

  const clearAll = () => setHistory(clearHistoryItems());

  const exportJson = () => downloadHistoryAsJson(history);

  const rerun = (item: HistoryItem) => {
    void navigate({
      to: "/",
      search: {
        rerunLanguage: item.language,
        rerunPages: item.selectedPages.length > 0 ? item.selectedPages.join(",") : undefined,
      },
    });
  };

  return (
    <div className="min-h-screen w-full">
      <Toaster richColors position="top-center" />
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-4 flex items-center justify-between gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            {t("historyBackHome")}
          </Link>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <LanguageSwitcher />
          </div>
        </div>

        <header className="mb-8">
          <div className="mb-3 flex items-center gap-2">
            <HistoryIcon className="size-5 text-muted-foreground" />
            <h1 className="text-2xl font-semibold tracking-tight">{t("historyPageTitle")}</h1>
          </div>
          <p className="text-sm text-muted-foreground">{t("historyPageSubtitle")}</p>
        </header>

        <div className="mb-6 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("historySearchPlaceholder")}
              className="h-10 rounded-xl pl-9"
            />
          </div>
          <Select value={languageFilter} onValueChange={setLanguageFilter}>
            <SelectTrigger className="h-10 w-[150px] rounded-xl">
              <SelectValue placeholder={t("historyFilterAllLanguages")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("historyFilterAllLanguages")}</SelectItem>
              {languageOptions.map((lang) => (
                <SelectItem key={lang} value={lang}>
                  {lang}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="h-10 w-[150px] rounded-xl">
              <SelectValue placeholder={t("historyFilterAllTypes")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("historyFilterAllTypes")}</SelectItem>
              <SelectItem value="pdf">{t("historyFilterPdf")}</SelectItem>
              <SelectItem value="image">{t("historyFilterImages")}</SelectItem>
            </SelectContent>
          </Select>
          {history.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-9 rounded-lg text-xs"
              onClick={exportJson}
            >
              <Download className="size-3.5" />
              {t("historyExportJson")}
            </Button>
          )}
          {history.length > 0 && (
            <Button variant="ghost" size="sm" className="h-9 rounded-lg text-xs" onClick={clearAll}>
              <Trash2 className="size-3.5" />
              {t("historyClearAll")}
            </Button>
          )}
        </div>

        {filtered.length === 0 ? (
          <p className="rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground">
            {history.length === 0 ? t("historyEmpty") : t("historyNoResults")}
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {filtered.map((item) => (
              <HistoryCard
                key={item.id}
                item={item}
                onRemove={remove}
                onSave={save}
                onRerun={rerun}
              />
            ))}
          </ul>
        )}

        <AppFooter />
      </div>
    </div>
  );
}
