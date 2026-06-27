import { createFileRoute, Link } from "@tanstack/react-router";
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
import { Badge } from "@/components/ui/badge";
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
import { AppFooter } from "@/components/app-footer";
import { ShareMenu } from "@/components/share-menu";
import { HistoryCard } from "@/components/history-card";
import { CameraCapture } from "@/components/camera-capture";
import { useI18n } from "@/lib/i18n";
import { detectLanguage, type DetectedLanguage } from "@/lib/lang-detect";
import {
  loadHistory,
  addHistoryItem,
  updateHistoryItem,
  removeHistoryItem,
  clearHistoryItems,
  type HistoryItem,
} from "@/lib/history";
import { generateThumbnail, setThumbnail } from "@/lib/thumbnails";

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

const SITE_URL = "https://aicor.idirak.com";

// JSON-LD Structured Data for SEO
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#webapp`,
      "name": "UyghurAI OCR",
      "url": SITE_URL,
      "description": "Free AI-powered OCR tool that extracts text from images and PDF documents. Supports 18+ languages including Uyghur, Arabic, Chinese, Japanese, and more.",
      "applicationCategory": "UtilityApplication",
      "operatingSystem": "Any",
      "browserRequirements": "Requires JavaScript. Requires HTML5.",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD"
      },
      "featureList": [
        "Extract text from images",
        "Extract text from PDFs",
        "Support for 18+ languages",
        "Camera capture on mobile",
        "Download extracted text",
        "Copy to clipboard",
        "Share via social media",
        "No signup required",
        "Free to use"
      ]
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      "name": "UyghurAI",
      "url": SITE_URL,
      "logo": `${SITE_URL}/logo.png`
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      "url": SITE_URL,
      "name": "UyghurAI OCR",
      "publisher": { "@id": `${SITE_URL}/#organization` },
      "inLanguage": ["en", "ug", "ja", "tr", "uz", "kk"]
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What is UyghurAI OCR?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "UyghurAI OCR is a free AI-powered tool that extracts text from images and PDF documents. It supports over 18 languages including Uyghur, Arabic, Chinese, Japanese, Korean, and many European languages."
          }
        },
        {
          "@type": "Question",
          "name": "Is UyghurAI OCR free to use?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes, UyghurAI OCR is completely free to use. No signup or registration required. Simply upload your image or PDF and extract text instantly."
          }
        },
        {
          "@type": "Question",
          "name": "What file formats does UyghurAI OCR support?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "UyghurAI OCR supports images (PNG, JPG, JPEG, WebP, GIF, BMP, TIFF, HEIC, AVIF) and PDF documents up to 20MB in size."
          }
        },
        {
          "@type": "Question",
          "name": "Can I use the camera to capture text?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes! On mobile devices, you can use the camera feature to take a photo and extract text directly from the captured image."
          }
        }
      ]
    }
  ]
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "UyghurAI OCR — Free AI Text Extraction from Images & PDFs | 18+ Languages" },
      {
        name: "description",
        content: "Extract text from images and PDFs instantly with our free AI-powered OCR. Supports Uyghur, Arabic, Chinese, Japanese, Korean & 13 more languages. No signup required. Works on mobile with camera capture.",
      },
      // Page-specific Open Graph
      { property: "og:title", content: "UyghurAI OCR — Free AI Text Extraction" },
      { property: "og:description", content: "Extract text from images and PDFs instantly. Free AI OCR supporting 18+ languages including Uyghur, Arabic, Chinese, Japanese." },
      { property: "og:url", content: SITE_URL },
      // Page-specific Twitter
      { name: "twitter:title", content: "UyghurAI OCR — Free AI Text Extraction" },
      { name: "twitter:description", content: "Extract text from images and PDFs instantly. Free AI OCR supporting 18+ languages." },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(structuredData),
      },
    ],
  }),
  component: OcrPage,
});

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
  const [detectedLanguage, setDetectedLanguage] = useState<DetectedLanguage | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [pageCount, setPageCount] = useState(0);
  const [pageStatuses, setPageStatuses] = useState<Record<number, PageStatus>>({});
  const [totalPagesToProcess, setTotalPagesToProcess] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setHistory(loadHistory());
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
    setDetectedLanguage(null);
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
    setDetectedLanguage(null);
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
      const detected = detectLanguage(extracted);
      setDetectedLanguage(detected);
      setHistory((prev) => {
        const { items, item } = addHistoryItem(prev, {
          fileName: file.name,
          fileType: file.type || (isPdf ? "application/pdf" : "image"),
          language,
          text: extracted,
          detectedLanguage: detected,
          createdAt: Date.now(),
        });
        // Generate + persist thumbnail in the background.
        void generateThumbnail(file).then((url) => {
          if (url) void setThumbnail(item.id, url);
        });
        return items;
      });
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

  const removeHistory = (id: string) => setHistory((prev) => removeHistoryItem(prev, id));

  const clearHistory = () => setHistory(clearHistoryItems());

  const saveHistory = (id: string, changes: { text: string; note: string }) =>
    setHistory((prev) => updateHistoryItem(prev, id, changes));

  return (
    <div className="w-full">
      <Toaster richColors position="top-center" />
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:py-14">
        <header className="mb-8 text-center sm:mb-10">
          <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-accent px-3 py-1 text-xs font-medium text-accent-foreground sm:mb-5 sm:px-4 sm:py-1.5">
            <Sparkles className="size-3 sm:size-3.5" />
            {t("appBadge")}
          </div>
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {t("title")}
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-pretty text-sm text-muted-foreground sm:mt-3 sm:text-base">
            {t("subtitle")}
          </p>
        </header>

        <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
          {/* Upload card */}
          <section className="glass rounded-2xl p-4 sm:p-6 lg:p-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4 sm:gap-3">
              <h2 className="text-sm font-semibold sm:text-base">{t("uploadTitle")}</h2>
              <div className="flex items-center gap-2">
                <CameraCapture onCapture={onSelectFile} disabled={loading} />
                <Label htmlFor="lang" className="sr-only">
                  {t("ocrLanguageLabel")}
                </Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger id="lang" className="h-8 w-[120px] rounded-xl text-xs sm:h-9 sm:w-[160px] sm:text-sm">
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
                "relative flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-4 text-center transition-colors sm:min-h-[220px] sm:p-6",
                dragOver ? "border-primary bg-primary/5" : "border-border hover:bg-accent/40",
              )}
            >
              <input
                ref={inputRef}
                type="file"
                accept="image/*,application/pdf"
                capture="environment"
                className="hidden"
                onChange={(e) => onSelectFile(e.target.files?.[0] ?? null)}
              />
              <div className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary sm:size-12">
                <Upload className="size-4 sm:size-5" />
              </div>
              <p className="mt-3 text-sm font-medium sm:mt-4">{t("dropzoneTitle")}</p>
              <p className="mt-1 text-xs text-muted-foreground">{t("dropzoneSubtitle")}</p>
            </div>

            {file && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border bg-muted/50 p-2.5 sm:mt-4 sm:gap-3 sm:p-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground sm:size-10">
                  {isPdf ? <FileText className="size-4 sm:size-5" /> : <ImageIcon className="size-4 sm:size-5" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium sm:text-sm">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 shrink-0 sm:size-9"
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
              <div className="mt-3 overflow-hidden rounded-xl border bg-muted/50 sm:mt-4">
                <img src={previewUrl} alt="Preview" className="max-h-56 w-full object-contain sm:max-h-72" />
              </div>
            )}
            {file && isPdf && (
              <div className="mt-3 sm:mt-4">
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
              <div className="mt-3 space-y-2 rounded-xl border bg-muted/50 p-2.5 sm:mt-4 sm:p-3">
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

            <div className="mt-4 flex gap-2 sm:mt-5 sm:gap-3">
              <Button
                onClick={runOcr}
                disabled={!file || loading}
                className="h-10 flex-1 rounded-xl text-sm sm:h-11 sm:text-base"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span className="ml-2">{t("extractingButton")}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4" />
                    <span className="ml-2">{t("extractButton")}</span>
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
          <section className="glass rounded-2xl p-4 sm:p-6 lg:p-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4">
              <h2 className="text-sm font-semibold sm:text-base">{t("resultTitle")}</h2>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1.5 rounded-xl px-2.5 text-xs sm:h-9 sm:gap-2 sm:px-3 sm:text-sm"
                  onClick={copyText}
                  disabled={!text}
                >
                  {copied ? <Check className="size-3.5 sm:size-4" /> : <Copy className="size-3.5 sm:size-4" />}
                  <span className="hidden xs:inline">{copied ? t("copiedButton") : t("copyButton")}</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1.5 rounded-xl px-2.5 text-xs sm:h-9 sm:gap-2 sm:px-3 sm:text-sm"
                  onClick={downloadTxt}
                  disabled={!text}
                >
                  <Download className="size-3.5 sm:size-4" />
                  <span className="hidden xs:inline">{t("downloadButton")}</span>
                </Button>
                <ShareMenu text={text} title={file?.name} disabled={!text} />
              </div>
            </div>

            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={loading ? t("resultPlaceholderLoading") : t("resultPlaceholderEmpty")}
              className="min-h-60 resize-y rounded-xl bg-background text-sm leading-relaxed sm:min-h-80"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                {t("charactersLabel", { count: text.length.toLocaleString() })}
              </p>
              {detectedLanguage && (
                <Badge variant="secondary" className="rounded-full text-xs">
                  {t("detectedLanguageLabel", {
                    confidence: detectedLanguage.confidence,
                    name: detectedLanguage.name,
                  })}
                </Badge>
              )}
            </div>
          </section>
        </div>

        {/* History */}
        <section className="glass mt-4 rounded-2xl p-4 sm:mt-6 sm:p-6 lg:p-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4">
            <div className="flex items-center gap-2">
              <History className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold sm:text-base">{t("historyTitle")}</h2>
              <span className="text-xs text-muted-foreground">({history.length})</span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                to="/history"
                className="text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                {t("historyViewAll")}
              </Link>
              {history.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearHistory}
                  className="h-7 gap-1.5 rounded-lg px-2 text-xs sm:h-8 sm:px-2.5"
                >
                  <Trash2 className="size-3.5" />
                  <span className="hidden sm:inline">{t("historyClearAll")}</span>
                </Button>
              )}
            </div>
          </div>

          {history.length === 0 ? (
            <p className="rounded-2xl border border-dashed p-4 text-center text-sm text-muted-foreground sm:p-6">
              {t("historyEmpty")}
            </p>
          ) : (
            <ul className="grid gap-2 sm:gap-3 sm:grid-cols-2">
              {history.slice(0, 8).map((h) => (
                <HistoryCard
                  key={h.id}
                  item={h}
                  onLoad={setText}
                  onRemove={removeHistory}
                  onSave={saveHistory}
                />
              ))}
            </ul>
          )}
        </section>

        <AppFooter />
      </div>
    </div>
  );
}
