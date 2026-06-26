import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Upload,
  FileText,
  Image as ImageIcon,
  Copy,
  Download,
  Loader2,
  Trash2,
  History,
  Sparkles,
  X,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import { PdfThumbnails } from "@/components/pdf-thumbnails";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { AppFooter } from "@/components/app-footer";
import { useI18n } from "@/lib/i18n";

const MAX_BYTES = 20 * 1024 * 1024;
const ACCEPTED_PREFIXES = ["image/"];
const ACCEPTED_EXACT = ["application/pdf"];
const ACCEPTED_EXTENSIONS = [
  ".pdf",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".bmp",
  ".tiff",
  ".tif",
  ".heic",
  ".heif",
  ".avif",
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lumen OCR — Extract text from images and PDFs" },
      {
        name: "description",
        content:
          "Modern AI-powered OCR. Upload an image or PDF and extract clean, editable text in seconds.",
      },
      { property: "og:title", content: "Lumen OCR" },
      {
        property: "og:description",
        content: "AI-powered OCR for images and PDFs.",
      },
    ],
  }),
  component: OcrPage,
});

type HistoryItem = {
  id: string;
  fileName: string;
  fileType: string;
  language: string;
  text: string;
  createdAt: number;
};

const LANGUAGES: Array<{ value: string; label: string }> = [
  { value: "auto", label: "Auto-detect" },
  { value: "en", label: "English" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "it", label: "Italian" },
  { value: "pt", label: "Portuguese" },
  { value: "nl", label: "Dutch" },
  { value: "ar", label: "Arabic" },
  { value: "zh", label: "Chinese" },
  { value: "ja", label: "Japanese" },
  { value: "ko", label: "Korean" },
  { value: "ru", label: "Russian" },
  { value: "hi", label: "Hindi" },
  { value: "tr", label: "Turkish" },
  { value: "uz", label: "Uzbek" },
  { value: "kk", label: "Kazakh" },
  { value: "ug", label: "Uyghur" },
];

const HISTORY_KEY = "lumen-ocr-history";

type PageStatus = "queued" | "processing" | "done" | "error";

const PAGE_CONCURRENCY = 3;

function OcrPage() {
  const { t } = useI18n();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [language, setLanguage] = useState<string>("auto");
  const [text, setText] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [pageCount, setPageCount] = useState(0);
  const [pageStatuses, setPageStatuses] = useState<Record<number, PageStatus>>({});
  const [totalPagesToProcess, setTotalPagesToProcess] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) setHistory(JSON.parse(raw) as HistoryItem[]);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const isPdf = useMemo(
    () => file?.type === "application/pdf" || (file?.name.toLowerCase().endsWith(".pdf") ?? false),
    [file],
  );

  const completedCount = useMemo(
    () => Object.values(pageStatuses).filter((s) => s === "done" || s === "error").length,
    [pageStatuses],
  );

  const processingPages = useMemo(
    () =>
      Object.entries(pageStatuses)
        .filter(([, status]) => status === "processing")
        .map(([page]) => Number(page))
        .sort((a, b) => a - b),
    [pageStatuses],
  );

  const validateFile = (f: File): string | null => {
    const name = f.name.toLowerCase();
    const type = f.type;
    const extOk = ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));
    const typeOk =
      ACCEPTED_EXACT.includes(type) || ACCEPTED_PREFIXES.some((p) => type.startsWith(p));
    if (!extOk && !typeOk) {
      return t("toastUnsupportedFileType", { type: type ? ` (${type})` : "" });
    }
    if (f.size === 0) return t("toastFileEmpty");
    if (f.size > MAX_BYTES) {
      const mb = (f.size / (1024 * 1024)).toFixed(1);
      return t("toastFileTooLarge", { size: mb });
    }
    return null;
  };

  const onSelectFile = (f: File | null) => {
    setError(null);
    setText("");
    setSelectedPages([]);
    setPageCount(0);
    setPageStatuses({});
    setTotalPagesToProcess(0);
    if (!f) {
      setFile(null);
      return;
    }
    const problem = validateFile(f);
    if (problem) {
      toast.error(t("toastCantUseFileTitle"), { description: problem });
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    setFile(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0] ?? null;
    if (f) onSelectFile(f);
  };

  const ocrSinglePage = async (targetFile: File, page: number | null): Promise<string> => {
    const fd = new FormData();
    fd.append("file", targetFile);
    fd.append("language", language);
    if (page !== null) fd.append("pages", String(page - 1));
    const res = await fetch("/api/ocr", { method: "POST", body: fd });
    const data = (await res.json()) as { text?: string; error?: string };
    if (!res.ok) {
      throw new Error(data.error ?? `Request failed (${res.status})`);
    }
    return data.text ?? "";
  };

  const processPdfWithProgress = async (targetFile: File, pages: number[]): Promise<string> => {
    const results: Record<number, string> = {};
    const errors: string[] = [];
    setPageStatuses(Object.fromEntries(pages.map((p) => [p, "queued" as const])));
    setTotalPagesToProcess(pages.length);

    let cursor = 0;
    const worker = async () => {
      while (true) {
        const myIndex = cursor++;
        if (myIndex >= pages.length) return;
        const page = pages[myIndex];
        setPageStatuses((prev) => ({ ...prev, [page]: "processing" }));
        try {
          results[page] = await ocrSinglePage(targetFile, page);
          setPageStatuses((prev) => ({ ...prev, [page]: "done" }));
        } catch (e) {
          errors.push(`p.${page}: ${e instanceof Error ? e.message : "failed"}`);
          setPageStatuses((prev) => ({ ...prev, [page]: "error" }));
        }
      }
    };

    await Promise.all(
      Array.from({ length: Math.min(PAGE_CONCURRENCY, pages.length) }, () => worker()),
    );

    if (Object.keys(results).length === 0 && errors.length > 0) {
      throw new Error(errors.join("; "));
    }

    return pages
      .map((p) => results[p] ?? "")
      .join("\n\n")
      .trim();
  };

  const runOcr = async () => {
    if (!file) {
      toast.error(t("toastChooseFileFirst"));
      return;
    }
    setLoading(true);
    setError(null);
    setText("");
    setPageStatuses({});
    setTotalPagesToProcess(0);
    try {
      let extracted: string;
      if (isPdf && pageCount > 1) {
        const pagesToProcess =
          selectedPages.length > 0
            ? selectedPages
            : Array.from({ length: pageCount }, (_, i) => i + 1);
        extracted = await processPdfWithProgress(file, pagesToProcess);
      } else {
        const onlyPage = isPdf && selectedPages.length === 1 ? selectedPages[0] : null;
        extracted = await ocrSinglePage(file, onlyPage);
      }
      setText(extracted);
      const item: HistoryItem = {
        id: crypto.randomUUID(),
        fileName: file.name,
        fileType: file.type || (isPdf ? "application/pdf" : "image"),
        language,
        text: extracted,
        createdAt: Date.now(),
      };
      const next = [item, ...history].slice(0, 20);
      setHistory(next);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      toast.success(t("toastTextExtracted"));
    } catch (e) {
      const msg = e instanceof Error ? e.message : t("toastSomethingWentWrong");
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const copyText = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
      toast.success(t("toastCopiedToClipboard"));
    } catch {
      toast.error(t("toastCopyFailed"));
    }
  };

  const downloadTxt = () => {
    if (!text) return;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(file?.name ?? "ocr-result").replace(/\.[^.]+$/, "")}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const clearAll = () => {
    setFile(null);
    setText("");
    setError(null);
    setPageStatuses({});
    setTotalPagesToProcess(0);
    if (inputRef.current) inputRef.current.value = "";
  };

  const removeHistory = (id: string) => {
    const next = history.filter((h) => h.id !== id);
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const clearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="min-h-screen w-full">
      <Toaster richColors position="top-center" />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:py-20">
        <div className="mb-4 flex justify-end gap-1">
          <ThemeToggle />
          <LanguageSwitcher />
        </div>
        <header className="mb-10 text-center sm:mb-14">
          <div className="glass mx-auto mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-muted-foreground">
            <Sparkles className="size-3.5" />
            {t("appBadge")}
          </div>
          <h1 className="text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            {t("title")}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-pretty text-sm text-muted-foreground sm:text-base">
            {t("subtitle")}
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Upload card */}
          <section className="glass rounded-3xl p-5 sm:p-7">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold">{t("uploadTitle")}</h2>
              <div className="flex items-center gap-2">
                <Label htmlFor="lang" className="sr-only">
                  {t("ocrLanguageLabel")}
                </Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger id="lang" className="h-9 w-[160px] rounded-xl">
                    <SelectValue placeholder={t("ocrLanguageLabel")} />
                  </SelectTrigger>
                  <SelectContent>
                    {LANGUAGES.map((l) => (
                      <SelectItem key={l.value} value={l.value}>
                        {l.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              className={cn(
                "relative flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-6 text-center transition-colors",
                dragOver ? "border-primary bg-primary/5" : "border-border hover:bg-accent/40",
              )}
            >
              <input
                ref={inputRef}
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => onSelectFile(e.target.files?.[0] ?? null)}
              />
              <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Upload className="size-5" />
              </div>
              <p className="mt-4 text-sm font-medium">{t("dropzoneTitle")}</p>
              <p className="mt-1 text-xs text-muted-foreground">{t("dropzoneSubtitle")}</p>
            </div>

            {file && (
              <div className="mt-4 flex items-center gap-3 rounded-2xl border bg-background/40 p-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                  {isPdf ? <FileText className="size-5" /> : <ImageIcon className="size-5" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    clearAll();
                  }}
                  aria-label={t("removeFile")}
                >
                  <X className="size-4" />
                </Button>
              </div>
            )}

            {previewUrl && !isPdf && (
              <div className="mt-4 overflow-hidden rounded-2xl border bg-background/40">
                <img src={previewUrl} alt="Preview" className="max-h-72 w-full object-contain" />
              </div>
            )}
            {file && isPdf && (
              <div className="mt-4">
                <PdfThumbnails
                  file={file}
                  selected={selectedPages}
                  onChange={setSelectedPages}
                  onPageCount={setPageCount}
                />
                {pageCount > 0 && (
                  <p className="mt-2 text-xs text-muted-foreground">{t("pdfPagesHint")}</p>
                )}
              </div>
            )}

            {loading && totalPagesToProcess > 0 && (
              <div className="mt-4 space-y-2 rounded-2xl border bg-background/40 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span>
                    {t("progressPagesDone", {
                      done: completedCount,
                      total: totalPagesToProcess,
                    })}
                  </span>
                  <span className="text-muted-foreground">
                    {Math.round((completedCount / totalPagesToProcess) * 100)}%
                  </span>
                </div>
                <Progress value={(completedCount / totalPagesToProcess) * 100} className="h-1.5" />
                {processingPages.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {t("progressProcessingPages", { pages: processingPages.join(", ") })}
                  </p>
                )}
              </div>
            )}

            <div className="mt-5 flex gap-3">
              <Button
                onClick={runOcr}
                disabled={!file || loading}
                className="h-11 flex-1 rounded-xl"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    {t("extractingButton")}
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4" />
                    {t("extractButton")}
                  </>
                )}
              </Button>
            </div>

            {error && (
              <p className="mt-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive">
                {error}
              </p>
            )}
          </section>

          {/* Result card */}
          <section className="glass rounded-3xl p-5 sm:p-7">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold">{t("resultTitle")}</h2>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-xl"
                  onClick={copyText}
                  disabled={!text}
                >
                  {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                  {copied ? t("copiedButton") : t("copyButton")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-xl"
                  onClick={downloadTxt}
                  disabled={!text}
                >
                  <Download className="size-4" />
                  {t("downloadButton")}
                </Button>
              </div>
            </div>

            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={loading ? t("resultPlaceholderLoading") : t("resultPlaceholderEmpty")}
              className="min-h-[320px] resize-y rounded-2xl bg-background/50 text-sm leading-relaxed"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              {t("charactersLabel", { count: text.length.toLocaleString() })}
            </p>
          </section>
        </div>

        {/* History */}
        <section className="glass mt-6 rounded-3xl p-5 sm:p-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="size-4 text-muted-foreground" />
              <h2 className="text-base font-semibold">{t("historyTitle")}</h2>
              <span className="text-xs text-muted-foreground">({history.length})</span>
            </div>
            {history.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearHistory}
                className="h-8 rounded-lg text-xs"
              >
                <Trash2 className="size-3.5" />
                {t("historyClearAll")}
              </Button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              {t("historyEmpty")}
            </p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {history.map((h) => (
                <li
                  key={h.id}
                  className="group rounded-2xl border bg-background/40 p-4 transition-colors hover:bg-background/70"
                >
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{h.fileName}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(h.createdAt).toLocaleString()} · {h.language}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7 opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={() => removeHistory(h.id)}
                      aria-label={t("historyRemove")}
                    >
                      <X className="size-3.5" />
                    </Button>
                  </div>
                  <p className="line-clamp-3 text-xs text-muted-foreground">
                    {h.text || "(empty)"}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-lg text-xs"
                      onClick={() => setText(h.text)}
                    >
                      {t("historyLoad")}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 rounded-lg text-xs"
                      onClick={async () => {
                        await navigator.clipboard.writeText(h.text);
                        toast.success(t("toastCopied"));
                      }}
                    >
                      <Copy className="size-3.5" />
                      {t("historyCopy")}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <AppFooter />
      </div>
    </div>
  );
}
