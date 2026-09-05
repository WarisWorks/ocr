import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Upload,
  FileText,
  Image as ImageIcon,
  Loader2,
  Trash2,
  History,
  Sparkles,
  X,
  ArrowUp,
  ArrowRight,
  ShieldCheck,
  Languages,
  BadgeCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { AppFooter } from "@/components/app-footer";
import { HistoryCard } from "@/components/history-card";
import { CameraCapture } from "@/components/camera-capture";
import { ResultPanel } from "@/components/result-panel";
import { EditorialHeadline } from "@/components/editorial-headline";
import { LanguageMarquee } from "@/components/language-marquee";
import { FaqSection, FeatureSection, HowItWorksSection } from "@/components/landing-sections";
import { useI18n, LOCALES } from "@/lib/i18n";
import { onAppCommand } from "@/lib/app-commands";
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
      name: "UyghurAI OCR",
      url: SITE_URL,
      description:
        "Free AI-powered OCR tool that extracts text from images and PDF documents. Supports 18+ languages including Uyghur, Arabic, Chinese, Japanese, and more.",
      applicationCategory: "UtilityApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript. Requires HTML5.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Extract text from images",
        "Extract text from PDFs",
        "Support for 18+ languages",
        "Camera capture on mobile",
        "Download extracted text",
        "Copy to clipboard",
        "Share via social media",
        "No signup required",
        "Free to use",
      ],
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "UyghurAI",
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "UyghurAI OCR",
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: ["en", "ug", "ar", "ja", "ko", "zh", "tr", "uz", "kk", "ru", "es", "fr", "de"],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What is UyghurAI OCR?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "UyghurAI OCR is a free AI-powered tool that extracts text from images and PDF documents. It supports over 18 languages including Uyghur, Arabic, Chinese, Japanese, Korean, and many European languages.",
          },
        },
        {
          "@type": "Question",
          name: "Is UyghurAI OCR free to use?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes, UyghurAI OCR is completely free to use. No signup or registration required. Simply upload your image or PDF and extract text instantly.",
          },
        },
        {
          "@type": "Question",
          name: "What file formats does UyghurAI OCR support?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "UyghurAI OCR supports images (PNG, JPG, JPEG, WebP, GIF, BMP, TIFF, HEIC, AVIF) and PDF documents up to 20MB in size.",
          },
        },
        {
          "@type": "Question",
          name: "Can I use the camera to capture text?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes! On mobile devices, you can use the camera feature to take a photo and extract text directly from the captured image.",
          },
        },
      ],
    },
  ],
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "UyghurAI OCR — Free AI Text Extraction from Images & PDFs | 18+ Languages" },
      {
        name: "description",
        content:
          "Extract text from images and PDFs instantly with our free AI-powered OCR. Supports Uyghur, Arabic, Chinese, Japanese, Korean & 13 more languages. No signup required. Works on mobile with camera capture.",
      },
      // Page-specific Open Graph
      { property: "og:title", content: "UyghurAI OCR — Free AI Text Extraction" },
      {
        property: "og:description",
        content:
          "Extract text from images and PDFs instantly. Free AI OCR supporting 18+ languages including Uyghur, Arabic, Chinese, Japanese.",
      },
      { property: "og:url", content: SITE_URL },
      // Page-specific Twitter
      { name: "twitter:title", content: "UyghurAI OCR — Free AI Text Extraction" },
      {
        name: "twitter:description",
        content:
          "Extract text from images and PDFs instantly. Free AI OCR supporting 18+ languages.",
      },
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

/** True when a drag carries actual files, not just selected text. */
function dragHasFiles(event: DragEvent): boolean {
  return Array.from(event.dataTransfer?.types ?? []).includes("Files");
}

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
  const [windowDrag, setWindowDrag] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [pageCount, setPageCount] = useState(0);
  const [pageStatuses, setPageStatuses] = useState<Record<number, PageStatus>>({});
  const [totalPagesToProcess, setTotalPagesToProcess] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const toolRef = useRef<HTMLDivElement>(null);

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

  const clearAll = () => {
    setFile(null);
    setText("");
    setError(null);
    setPageStatuses({});
    setTotalPagesToProcess(0);
    if (inputRef.current) inputRef.current.value = "";
  };

  const scrollToTool = () =>
    toolRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  // Keep the newest handlers reachable from window-level listeners without
  // re-subscribing on every render.
  const handlersRef = useRef({ runOcr, copyText, clearAll, onSelectFile });
  useEffect(() => {
    handlersRef.current = { runOcr, copyText, clearAll, onSelectFile };
  });

  // Command palette actions.
  useEffect(
    () =>
      onAppCommand((command) => {
        const handlers = handlersRef.current;
        if (command === "upload") inputRef.current?.click();
        else if (command === "extract") void handlers.runOcr();
        else if (command === "copy") void handlers.copyText();
        else if (command === "clear") handlers.clearAll();
      }),
    [],
  );

  // Drop a file anywhere on the page, not just on the dropzone.
  useEffect(() => {
    let depth = 0;
    const onDragEnter = (e: DragEvent) => {
      if (!dragHasFiles(e)) return;
      depth += 1;
      setWindowDrag(true);
    };
    const onDragOver = (e: DragEvent) => {
      if (dragHasFiles(e)) e.preventDefault();
    };
    const onDragLeave = () => {
      depth = Math.max(0, depth - 1);
      if (depth === 0) setWindowDrag(false);
    };
    const onDrop = (e: DragEvent) => {
      if (!dragHasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setWindowDrag(false);
      const dropped = e.dataTransfer?.files?.[0];
      if (dropped) handlersRef.current.onSelectFile(dropped);
    };
    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, []);

  // Paste a screenshot straight from the clipboard.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = Array.from(e.clipboardData?.items ?? []).find((i) =>
        i.type.startsWith("image/"),
      );
      const pasted = item?.getAsFile();
      if (!pasted) return;
      const extension = pasted.type.split("/")[1] ?? "png";
      handlersRef.current.onSelectFile(
        new File([pasted], pasted.name || `pasted-${Date.now()}.${extension}`, {
          type: pasted.type,
        }),
      );
      toast.success(t("toastPastedImage"));
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [t]);

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const removeHistory = (id: string) => setHistory((prev) => removeHistoryItem(prev, id));

  const clearHistory = () => setHistory(clearHistoryItems());

  const saveHistory = useCallback(
    (id: string, changes: { text: string; note: string }) =>
      setHistory((prev) => updateHistoryItem(prev, id, changes)),
    [],
  );

  const heroStats = [
    { Icon: Languages, label: t("heroStatLanguages", { count: LOCALES.length }) },
    { Icon: BadgeCheck, label: t("heroStatFree") },
    { Icon: ShieldCheck, label: t("heroStatPrivate") },
  ];

  return (
    <div className="w-full">
      <Toaster richColors position="top-center" />

      {/* Full-window drop target */}
      {windowDrag && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="mx-4 flex flex-col items-center gap-4 rounded-[2rem] border-2 border-dashed border-ember bg-card px-12 py-14 text-center">
            <span className="specimen pulse-ring h-16 w-20 rounded-[18px]" aria-hidden />
            <p className="display text-3xl">{t("dropOverlayTitle")}</p>
            <p className="text-sm text-muted-foreground">{t("dropOverlaySubtitle")}</p>
          </div>
        </div>
      )}

      <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-16">
        <header className="fade-up mb-12 sm:mb-16">
          <div className="mb-6 flex items-center gap-3">
            <span className="ikat-rule w-14 rounded-full" aria-hidden />
            <span className="eyebrow">{t("appBadge")}</span>
          </div>

          <EditorialHeadline />

          <div className="mt-8 grid gap-8 border-t border-foreground/15 pt-8 sm:grid-cols-[1fr_auto] sm:items-end sm:gap-12">
            <p className="max-w-md text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
              {t("subtitle")}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="group inline-flex h-13 items-center gap-3 rounded-full bg-foreground ps-6 pe-2 text-sm font-semibold text-background transition-colors hover:bg-ember"
              >
                {t("heroCtaPrimary")}
                <span className="flex size-9 items-center justify-center rounded-full bg-background/15 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
                  <ArrowRight className="size-4 rtl:rotate-180" />
                </span>
              </button>
              <button
                type="button"
                onClick={() =>
                  document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })
                }
                className="inline-flex h-13 items-center rounded-full border border-foreground/25 px-6 text-sm font-semibold transition-colors hover:border-foreground"
              >
                {t("heroCtaSecondary")}
              </button>
            </div>
          </div>

          <ul className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
            {heroStats.map(({ Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-xs font-medium">
                <Icon className="size-4 text-ember dark:text-saffron" />
                {label}
              </li>
            ))}
          </ul>
        </header>

        <div ref={toolRef} className="grid scroll-mt-24 gap-3 sm:gap-4 lg:grid-cols-2">
          {/* Upload card */}
          <section className="panel rounded-3xl p-5 sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
              <h2 className="eyebrow">{t("uploadTitle")}</h2>
              <div className="flex items-center gap-2">
                <CameraCapture onCapture={onSelectFile} disabled={loading} />
                <Label htmlFor="lang" className="sr-only">
                  {t("ocrLanguageLabel")}
                </Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger
                    id="lang"
                    className="h-9 w-[130px] rounded-full text-xs sm:w-[165px] sm:text-sm"
                  >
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
                "group relative flex min-h-[210px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed p-5 text-center transition-colors sm:min-h-[250px]",
                dragOver
                  ? "border-ember bg-ember/5"
                  : "border-foreground/20 hover:border-foreground/45 hover:bg-muted/50",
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
              <span
                className="specimen h-12 w-16 rounded-[14px] transition-transform duration-500 group-hover:rotate-3 group-hover:scale-105"
                aria-hidden
              />
              <p className="display mt-5 text-lg">{t("dropzoneTitle")}</p>
              <p className="mt-1.5 text-xs text-muted-foreground">{t("dropzoneSubtitle")}</p>
            </div>

            {file && (
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-foreground/15 bg-muted/60 p-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-foreground text-background">
                  {isPdf ? (
                    <FileText className="size-4 sm:size-5" />
                  ) : (
                    <ImageIcon className="size-4 sm:size-5" />
                  )}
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
                  className="size-9 shrink-0 rounded-full"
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
              <div className="mt-4 overflow-hidden rounded-2xl border border-foreground/15 bg-muted/60">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="max-h-56 w-full object-contain sm:max-h-72"
                />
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
              <div className="mt-4 space-y-2 rounded-2xl border border-foreground/15 bg-muted/60 p-3">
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
                className="h-13 flex-1 rounded-full text-sm font-semibold sm:text-base"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span className="ms-2">{t("extractingButton")}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4" />
                    <span className="ms-2">{t("extractButton")}</span>
                  </>
                )}
              </Button>
            </div>

            {error && (
              <p className="mt-4 rounded-2xl border border-destructive/40 bg-destructive/5 p-3.5 text-xs text-destructive">
                {error}
              </p>
            )}
          </section>

          {/* Result card */}
          <ResultPanel
            text={text}
            onChange={setText}
            loading={loading}
            fileName={file?.name}
            detectedLanguage={detectedLanguage}
            onCopy={copyText}
            copied={copied}
          />
        </div>

        {/* History */}
        <section className="panel mt-3 rounded-3xl p-5 sm:mt-4 sm:p-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4">
            <div className="flex items-center gap-2.5">
              <History className="size-4 text-muted-foreground" />
              <h2 className="eyebrow">{t("historyTitle")}</h2>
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
            <p className="rounded-2xl border-2 border-dashed border-foreground/15 p-6 text-center text-sm text-muted-foreground">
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

        <div className="mt-20 sm:mt-32">
          <LanguageMarquee />
        </div>

        <FeatureSection />
        <HowItWorksSection />
        <FaqSection />

        <AppFooter />
      </div>

      {/* Back to top */}
      <Button
        variant="outline"
        size="icon"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label={t("backToTop")}
        className={cn(
          "fixed bottom-6 end-6 z-40 size-11 rounded-full border-foreground/25 bg-background shadow-lg transition-all duration-300",
          showBackToTop ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0",
        )}
      >
        <ArrowUp className="size-4" />
      </Button>
    </div>
  );
}
