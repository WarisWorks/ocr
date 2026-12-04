import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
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
  Plus,
  CheckCircle2,
  AlertCircle,
  Database,
  Download,
  FolderOpen,
  Images,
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
import { OCR_LANGUAGES } from "@/lib/ocr-languages";
import type { OcrPage as OcrPageResult } from "@/lib/ocr-types";
import { MAX_INPUT_BYTES, imagesOf, joinPages, ocrFile, type PageStatus } from "@/lib/ocr-client";
import { BrowserOcrError, type ScannerProgress } from "@/lib/browser-ocr";
import { cleanOcrResult } from "@/lib/ocr-cleanup";
import { takeSharedFiles } from "@/lib/pwa";
import { download, toBatchZip } from "@/lib/export";

/** Photos are decoded and downscaled locally; large PDFs are rendered per page. */
const MAX_IMAGE_BYTES = 50 * 1024 * 1024;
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

const SITE_URL = "https://aiocr.idirak.com";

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
        "Free browser OCR that extracts text from images and PDF documents on your device. Supports 17 languages including Uyghur, Arabic, Chinese, Japanese, and more.",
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
        "Support for 17 languages",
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
            text: "UyghurAI OCR is a free AI-powered tool that extracts text from images and PDF documents. It supports 17 languages including Uyghur, Arabic, Chinese, Japanese, Korean, and many European languages.",
          },
        },
        {
          "@type": "Question",
          name: "Is UyghurAI OCR free to use?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes, UyghurAI OCR is completely free to use. No signup or registration required. Choose your document’s language and scan an image or PDF on your device.",
          },
        },
        {
          "@type": "Question",
          name: "What file formats does UyghurAI OCR support?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "UyghurAI OCR supports images (PNG, JPG, JPEG, WebP, GIF, BMP, TIFF, HEIC, AVIF) and PDF documents. Image decoding depends on your browser; images can be up to 50 MB and PDFs up to 200 MB.",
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
      { title: "UyghurAI OCR — Free AI Text Extraction from Images & PDFs | 17 Languages" },
      {
        name: "description",
        content:
          "Extract text from images and PDFs instantly with our free AI-powered OCR. Supports Uyghur, Arabic, Chinese, Japanese, Korean & 12 more languages. No signup required. Works on mobile with camera capture.",
      },
      // Page-specific Open Graph
      { property: "og:title", content: "UyghurAI OCR — Free AI Text Extraction" },
      {
        property: "og:description",
        content:
          "Extract text from images and PDFs instantly. Free AI OCR supporting 17 languages including Uyghur, Arabic, Chinese, Japanese.",
      },
      { property: "og:url", content: SITE_URL },
      // Page-specific Twitter
      { name: "twitter:title", content: "UyghurAI OCR — Free AI Text Extraction" },
      {
        name: "twitter:description",
        content:
          "Extract text from images and PDFs instantly. Free AI OCR supporting 17 languages.",
      },
    ],
    // The canonical lives on each page, not the root route: a root canonical
    // was inherited by /history, which then carried two.
    links: [{ rel: "canonical", href: SITE_URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(structuredData),
      },
    ],
  }),
  component: OcrPage,
});

type JobStatus = "idle" | "queued" | "processing" | "done" | "error";

/**
 * One file in the queue — or, for an entry loaded from history, just its text.
 * Everything a result needs lives on its job, so switching between files in a
 * batch never loses work.
 */
type Job = {
  id: string;
  file: File | null;
  name: string;
  status: JobStatus;
  selectedPages: number[];
  pageCount: number;
  pageStatuses: Record<number, PageStatus>;
  pages: OcrPageResult[];
  text: string;
  detected: DetectedLanguage | null;
  error: string | null;
  scannerProgress: (ScannerProgress & { page: number }) | null;
  cleanupUndo: Pick<Job, "text" | "pages" | "detected"> | null;
};

function makeJob(fields: Partial<Job> & Pick<Job, "name">): Job {
  return {
    id: crypto.randomUUID(),
    file: null,
    status: "idle",
    selectedPages: [],
    pageCount: 0,
    pageStatuses: {},
    pages: [],
    text: "",
    detected: null,
    error: null,
    scannerProgress: null,
    cleanupUndo: null,
    ...fields,
  };
}

const NO_PAGES: OcrPageResult[] = [];

/** True when a drag carries actual files, not just selected text. */
function dragHasFiles(event: DragEvent): boolean {
  return Array.from(event.dataTransfer?.types ?? []).includes("Files");
}

function isPdf(file: File | null | undefined): boolean {
  return !!file && (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
}

function OcrPage() {
  const { t } = useI18n();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [language, setLanguage] = useState<string>("ug");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [windowDrag, setWindowDrag] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [hoveredPage, setHoveredPage] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const photosInputRef = useRef<HTMLInputElement>(null);
  const filesInputRef = useRef<HTMLInputElement>(null);
  const addInputRef = useRef<HTMLInputElement>(null);
  const toolRef = useRef<HTMLDivElement>(null);
  /** Latest jobs, for the async batch loop. */
  const jobsRef = useRef(jobs);
  useEffect(() => {
    jobsRef.current = jobs;
  }, [jobs]);

  useEffect(() => {
    void loadHistory().then(setHistory);
  }, []);

  const active = jobs.find((j) => j.id === activeId) ?? null;
  const file = active?.file ?? null;
  const text = active?.text ?? "";
  const error = active?.error ?? null;
  const detectedLanguage = active?.detected ?? null;
  const selectedPages = active?.selectedPages ?? [];
  const pageStatuses = active?.pageStatuses ?? {};
  const activePages = active?.pages ?? NO_PAGES;
  const activeIsPdf = isPdf(file);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const updateJob = useCallback(
    (id: string, patch: Partial<Job> | ((job: Job) => Partial<Job>)) => {
      setJobs((prev) =>
        prev.map((j) =>
          j.id === id ? { ...j, ...(typeof patch === "function" ? patch(j) : patch) } : j,
        ),
      );
    },
    [],
  );

  const setText = useCallback(
    (value: string) => {
      if (activeId) updateJob(activeId, { text: value, cleanupUndo: null });
    },
    [activeId, updateJob],
  );
  const cleanSymbols = () => {
    if (!active || loading) return;
    const cleaned = cleanOcrResult(active.text, active.pages);
    if (cleaned.text === active.text && cleaned.pages.every((p, i) => p === active.pages[i])) {
      toast.info(t("cleanupNoChanges"));
      return;
    }
    updateJob(active.id, {
      ...cleaned,
      detected: detectLanguage(cleaned.text),
      cleanupUndo: { text: active.text, pages: active.pages, detected: active.detected },
    });
    toast.success(t("cleanupDone"));
  };
  const undoCleanup = () => {
    if (!active?.cleanupUndo || loading) return;
    updateJob(active.id, { ...active.cleanupUndo, cleanupUndo: null });
    toast.info(t("cleanupRestored"));
  };
  const setSelectedPages = useCallback(
    (pages: number[]) => {
      if (activeId) updateJob(activeId, { selectedPages: pages });
    },
    [activeId, updateJob],
  );
  const setPageCount = useCallback(
    (count: number) => {
      if (activeId) updateJob(activeId, { pageCount: count });
    },
    [activeId, updateJob],
  );

  const images = useMemo(() => imagesOf(activePages), [activePages]);

  const statusValues = Object.values(pageStatuses);
  const totalPagesToProcess = statusValues.length;
  const completedCount = statusValues.filter(
    (s) => s === "done" || s === "error" || s === "cached",
  ).length;
  const processingPages = Object.entries(pageStatuses)
    .filter(([, status]) => status === "processing")
    .map(([page]) => Number(page))
    .sort((a, b) => a - b);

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
    // Large PDFs are rendered and uploaded page by page, and large photos are
    // downscaled first, so neither is bound by the 20 MB upload limit.
    const limit = isPdf(f) ? MAX_INPUT_BYTES : MAX_IMAGE_BYTES;
    if (f.size > limit) {
      const mb = (f.size / (1024 * 1024)).toFixed(1);
      return t("toastFileTooLarge", { size: mb, max: Math.round(limit / (1024 * 1024)) });
    }
    return null;
  };

  /** Queue files: replace the queue, or add to it. */
  const onSelectFiles = (list: File[] | FileList | null, { append = false } = {}) => {
    const files = Array.from(list ?? []);
    if (!files.length) {
      if (!append) {
        setJobs([]);
        setActiveId(null);
      }
      return;
    }
    const accepted: Job[] = [];
    for (const f of files) {
      const problem = validateFile(f);
      if (problem) {
        toast.error(t("toastCantUseFileTitle"), { description: `${f.name}: ${problem}` });
        continue;
      }
      accepted.push(makeJob({ file: f, name: f.name }));
    }
    if (inputRef.current) inputRef.current.value = "";
    if (addInputRef.current) addInputRef.current.value = "";
    if (!accepted.length) return;
    setJobs((prev) => (append ? [...prev, ...accepted] : accepted));
    setActiveId(accepted[0].id);
  };

  const onSelectFile = (f: File | null) => onSelectFiles(f ? [f] : null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) onSelectFiles(e.dataTransfer.files);
  };

  /** Read one job's file, streaming each page into the job as it lands. */
  const processJob = async (job: Job): Promise<boolean> => {
    if (!job.file) return false;
    const id = job.id;
    updateJob(id, {
      status: "processing",
      pages: [],
      text: "",
      error: null,
      pageStatuses: {},
      scannerProgress: null,
      cleanupUndo: null,
    });

    const result = await ocrFile(job.file, {
      language,
      pages: job.selectedPages,
      pageCount: job.pageCount || undefined,
      onProgress: (scannerProgress) => updateJob(id, { scannerProgress }),
      errorMessage: (error) =>
        error instanceof BrowserOcrError
          ? t(error.code)
          : error instanceof Error
            ? error.message
            : t("toastSomethingWentWrong"),
      onPageStatus: (page, status) =>
        updateJob(id, (j) => ({ pageStatuses: { ...j.pageStatuses, [page]: status } })),
      onPageResult: (page) =>
        updateJob(id, (j) => {
          const pages = [...j.pages.filter((p) => p.page !== page.page), page].sort(
            (a, b) => a.page - b.page,
          );
          return { pages, text: joinPages(pages) };
        }),
    }).catch((e: unknown) => ({
      pages: [] as OcrPageResult[],
      errors: [e instanceof Error ? e.message : t("toastSomethingWentWrong")],
      fromCache: 0,
    }));

    if (!result.pages.length) {
      const message = result.errors.join("; ") || t("toastSomethingWentWrong");
      updateJob(id, { status: "error", error: message });
      toast.error(message);
      return false;
    }

    const extracted = joinPages(result.pages);
    if (!extracted) {
      const message = result.errors.length
        ? `${t("ocrNoText")} ${t("toastSomePagesFailed", { pages: result.errors.join("; ") })}`
        : t("ocrNoText");
      updateJob(id, {
        status: result.errors.length ? "error" : "done",
        pages: result.pages,
        error: message,
      });
      toast.info(message);
      return false;
    }
    const detected = detectLanguage(extracted);
    updateJob(id, {
      status: "done",
      pages: result.pages,
      text: extracted,
      detected,
      error: result.errors.length
        ? t("toastSomePagesFailed", { pages: result.errors.join("; ") })
        : null,
    });
    if (result.errors.length)
      toast.warning(t("toastSomePagesFailed", { pages: result.errors.join("; ") }));
    if (result.fromCache > 0) toast.info(t("toastFromCache", { count: result.fromCache }));

    const { items, item } = await addHistoryItem({
      fileName: job.file.name,
      fileType: job.file.type || (isPdf(job.file) ? "application/pdf" : "image"),
      language,
      text: extracted,
      detectedLanguage: detected,
      createdAt: Date.now(),
      pages:
        result.pages.length > 1
          ? result.pages.map((p) => ({ page: p.page, markdown: p.markdown }))
          : undefined,
    });
    setHistory(items);
    // Generate + persist thumbnail in the background.
    void generateThumbnail(job.file).then((url) => {
      if (url) void setThumbnail(item.id, url);
    });
    return true;
  };

  const runOcr = async () => {
    const current = jobsRef.current;
    if (!current.some((j) => j.file)) {
      toast.error(t("toastChooseFileFirst"));
      return;
    }
    // A single file always re-runs; in a batch, everything not yet done runs,
    // or the file on screen when the whole batch is already done.
    let toRun = current.filter((j) => j.file && j.status !== "done");
    if (current.length === 1 || !toRun.length) {
      toRun = current.filter((j) => j.file && (j.id === activeId || current.length === 1));
    }
    if (!toRun.length) return;

    setLoading(true);
    toRun.forEach((j) => updateJob(j.id, { status: "queued" }));
    let succeeded = 0;
    try {
      for (const job of toRun) {
        // The job may have been edited (page selection) since it was queued.
        const latest = jobsRef.current.find((j) => j.id === job.id);
        if (!latest) continue;
        if (await processJob(latest)) succeeded++;
      }
      if (succeeded > 0) {
        toast.success(
          toRun.length > 1 ? t("toastBatchDone", { count: succeeded }) : t("toastTextExtracted"),
        );
      }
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
    setJobs([]);
    setActiveId(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const removeJob = (id: string) => {
    const next = jobs.filter((j) => j.id !== id);
    setJobs(next);
    if (id === activeId) setActiveId(next[0]?.id ?? null);
  };

  /** Open a history entry in the result panel, as a text-only job. */
  const loadFromHistory = (item: HistoryItem) => {
    const job = makeJob({
      name: item.fileName,
      status: "done",
      text: item.text,
      detected: item.detectedLanguage,
      pages: (item.pages ?? []).map((p) => ({
        page: p.page,
        markdown: p.markdown,
        images: [],
        dimensions: null,
      })),
    });
    setJobs((prev) => [job, ...prev]);
    setActiveId(job.id);
    toolRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Keep the newest handlers reachable from window-level listeners without
  // re-subscribing on every render.
  const handlersRef = useRef({ runOcr, copyText, clearAll, onSelectFiles });
  useEffect(() => {
    handlersRef.current = { runOcr, copyText, clearAll, onSelectFiles };
  });

  // Files shared into the installed app arrive via the service worker as ?shared=N.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("shared")) return;
    url.searchParams.delete("shared");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    void takeSharedFiles()
      .then((files) => {
        if (!files.length) return;
        handlersRef.current.onSelectFiles(files);
        toast.success(t("toastSharedFiles", { count: files.length }));
        toolRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      })
      .catch((error) => console.warn("[pwa] could not read shared files", error));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, []);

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

  // Drop files anywhere on the page, not just on the dropzone.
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
      const dropped = e.dataTransfer?.files;
      if (dropped?.length) handlersRef.current.onSelectFiles(dropped);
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
      handlersRef.current.onSelectFiles([
        new File([pasted], pasted.name || `pasted-${Date.now()}.${extension}`, {
          type: pasted.type,
        }),
      ]);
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

  const removeHistory = (id: string) => void removeHistoryItem(id).then(setHistory);

  const clearHistory = () => void clearHistoryItems().then(setHistory);

  const saveHistory = useCallback(
    (id: string, changes: { text: string; note: string }) =>
      void updateHistoryItem(id, changes).then(setHistory),
    [],
  );

  const heroStats = [
    { Icon: Languages, label: t("heroStatLanguages", { count: LOCALES.length }) },
    { Icon: BadgeCheck, label: t("heroStatFree") },
    { Icon: ShieldCheck, label: t("heroStatPrivate") },
  ];

  const queuedFiles = jobs.filter((j) => j.file);
  const isBatch = queuedFiles.length > 1;
  const doneJobs = jobs.filter((j) => j.file && j.status === "done" && j.text.trim());
  const downloadAll = () =>
    download(
      toBatchZip(doneJobs.map((j) => ({ name: j.name, text: j.text }))),
      `uyghurai-ocr-${new Date().toISOString().slice(0, 10)}.zip`,
      "application/zip",
    );
  const pendingCount = queuedFiles.filter((j) => j.status !== "done").length;

  const statusLabel: Record<JobStatus, string> = {
    idle: t("queueStatusIdle"),
    queued: t("queueStatusQueued"),
    processing: t("queueStatusProcessing"),
    done: t("queueStatusDone"),
    error: t("queueStatusError"),
  };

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
                <Select value={language} onValueChange={setLanguage} disabled={loading}>
                  <SelectTrigger
                    id="lang"
                    className="h-9 w-[130px] rounded-full text-xs sm:w-[165px] sm:text-sm"
                  >
                    <SelectValue placeholder={t("ocrLanguageLabel")} />
                  </SelectTrigger>
                  <SelectContent>
                    {OCR_LANGUAGES.map((l) => (
                      <SelectItem key={l.value} value={l.value}>
                        {l.value === "auto" ? t("ocrCombinedLanguage") : l.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <p className="mb-4 text-xs leading-relaxed text-muted-foreground">
              {t("ocrLocalHint")}
            </p>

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
                multiple
                className="hidden"
                onChange={(e) => onSelectFiles(e.target.files)}
              />
              <span
                className="specimen h-12 w-16 rounded-[14px] transition-transform duration-500 group-hover:rotate-3 group-hover:scale-105"
                aria-hidden
              />
              <p className="display mt-5 text-lg">{t("dropzoneTitle")}</p>
              <p className="mt-1.5 text-xs text-muted-foreground">{t("dropzoneSubtitle")}</p>
            </div>
            {/* Explicit sources. Phones otherwise decide for the user: a
                capture attribute jumps straight to the camera, and some
                browsers open only one of library or files. */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => photosInputRef.current?.click()}
                disabled={loading}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-foreground/20 text-sm font-medium transition-colors hover:border-foreground/45 disabled:opacity-50"
              >
                <Images className="size-4" />
                {t("uploadFromPhotos")}
              </button>
              <button
                type="button"
                onClick={() => filesInputRef.current?.click()}
                disabled={loading}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-foreground/20 text-sm font-medium transition-colors hover:border-foreground/45 disabled:opacity-50"
              >
                <FolderOpen className="size-4" />
                {t("uploadFromFiles")}
              </button>
            </div>
            <input
              ref={photosInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                onSelectFiles(e.target.files);
                e.target.value = "";
              }}
            />
            <input
              ref={filesInputRef}
              type="file"
              accept="image/*,application/pdf,.pdf"
              multiple
              className="hidden"
              onChange={(e) => {
                onSelectFiles(e.target.files);
                e.target.value = "";
              }}
            />
            <input
              ref={addInputRef}
              type="file"
              accept="image/*,application/pdf"
              multiple
              className="hidden"
              onChange={(e) => onSelectFiles(e.target.files, { append: true })}
            />

            {jobs.length > 0 && (
              <div className="mt-4 space-y-2">
                {isBatch && (
                  <div className="flex items-center justify-between px-1">
                    <p className="eyebrow">
                      {t("queueTitle")} · {queuedFiles.length}
                    </p>
                    {doneJobs.length > 1 && (
                      <button
                        type="button"
                        onClick={downloadAll}
                        className="ms-auto me-3 flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                        disabled={loading}
                      >
                        <Download className="size-3.5" />
                        {t("queueDownloadAll")}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => addInputRef.current?.click()}
                      className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                      disabled={loading}
                    >
                      <Plus className="size-3.5" />
                      {t("queueAddFiles")}
                    </button>
                  </div>
                )}
                <ul className={cn("space-y-2", isBatch && "max-h-64 overflow-y-auto")}>
                  {jobs.map((job) => {
                    const statuses = Object.values(job.pageStatuses);
                    const finished = statuses.filter(
                      (s) => s === "done" || s === "error" || s === "cached",
                    ).length;
                    const isActive = job.id === activeId;
                    return (
                      <li key={job.id}>
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => setActiveId(job.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") setActiveId(job.id);
                          }}
                          className={cn(
                            "flex cursor-pointer items-center gap-3 rounded-2xl border bg-muted/60 p-3 transition-colors",
                            isActive && jobs.length > 1
                              ? "border-ember"
                              : "border-foreground/15 hover:border-foreground/30",
                          )}
                        >
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-foreground text-background">
                            {job.status === "processing" ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : !job.file ? (
                              <History className="size-4 sm:size-5" />
                            ) : isPdf(job.file) ? (
                              <FileText className="size-4 sm:size-5" />
                            ) : (
                              <ImageIcon className="size-4 sm:size-5" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium sm:text-sm">{job.name}</p>
                            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              {job.file && <span>{(job.file.size / 1024).toFixed(1)} KB</span>}
                              {(isBatch || job.status !== "idle") && job.file && (
                                <>
                                  <span aria-hidden>·</span>
                                  <span
                                    className={cn(
                                      job.status === "done" &&
                                        "text-emerald-600 dark:text-emerald-400",
                                      job.status === "error" && "text-destructive",
                                    )}
                                  >
                                    {job.status === "processing" && statuses.length > 1
                                      ? t("queuePagesProgress", {
                                          done: finished,
                                          total: statuses.length,
                                        })
                                      : statusLabel[job.status]}
                                  </span>
                                </>
                              )}
                            </p>
                          </div>
                          {job.status === "done" && isBatch && (
                            <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          )}
                          {job.status === "error" && (
                            <AlertCircle className="size-4 shrink-0 text-destructive" />
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-9 shrink-0 rounded-full"
                            disabled={loading && job.status === "processing"}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (jobs.length === 1) clearAll();
                              else removeJob(job.id);
                            }}
                            aria-label={jobs.length === 1 ? t("removeFile") : t("queueRemove")}
                          >
                            <X className="size-4" />
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                {!isBatch && queuedFiles.length === 1 && (
                  <button
                    type="button"
                    onClick={() => addInputRef.current?.click()}
                    className="flex items-center gap-1 px-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                    disabled={loading}
                  >
                    <Plus className="size-3.5" />
                    {t("queueAddFiles")}
                  </button>
                )}
              </div>
            )}

            {previewUrl && file && !activeIsPdf && (
              <div className="mt-4 overflow-hidden rounded-2xl border border-foreground/15 bg-muted/60">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="max-h-56 w-full object-contain sm:max-h-72"
                />
              </div>
            )}
            {file && activeIsPdf && (
              <div className="mt-3 sm:mt-4">
                <PdfThumbnails
                  file={file}
                  selected={selectedPages}
                  onChange={setSelectedPages}
                  onPageCount={setPageCount}
                  highlighted={hoveredPage}
                  onHoverPage={setHoveredPage}
                />
                {(active?.pageCount ?? 0) > 0 && (
                  <p className="mt-2 text-xs text-muted-foreground">{t("pdfPagesHint")}</p>
                )}
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Database className="size-3.5" />
                  {t("largePdfHint")}
                </p>
              </div>
            )}

            {active?.status === "processing" && (
              <div
                role="status"
                aria-live="polite"
                className="mt-4 space-y-2 rounded-2xl border border-foreground/15 bg-muted/60 p-3"
              >
                {active.scannerProgress && (
                  <>
                    <p className="text-xs">
                      {t(
                        active.scannerProgress.stage === "loading"
                          ? "ocrLoading"
                          : "ocrRecognizing",
                        {
                          page: active.scannerProgress.page,
                          progress: Math.round(active.scannerProgress.progress * 100),
                        },
                      )}
                    </p>
                    <Progress value={active.scannerProgress.progress * 100} className="h-1.5" />
                  </>
                )}
                {totalPagesToProcess > 0 && (
                  <>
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
                    <Progress
                      value={(completedCount / totalPagesToProcess) * 100}
                      className="h-1.5"
                    />
                    {processingPages.length > 0 && (
                      <p className="text-xs text-muted-foreground">
                        {t("progressProcessingPages", { pages: processingPages.join(", ") })}
                      </p>
                    )}
                  </>
                )}
              </div>
            )}

            <div className="mt-4 flex gap-2 sm:mt-5 sm:gap-3">
              <Button
                onClick={runOcr}
                disabled={queuedFiles.length === 0 || loading}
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
                    <span className="ms-2">
                      {isBatch && pendingCount > 0
                        ? t("extractAllButton", { count: pendingCount })
                        : t("extractButton")}
                    </span>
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
            onCleanSymbols={cleanSymbols}
            onUndoCleanup={undoCleanup}
            canUndoCleanup={!!active?.cleanupUndo}
            loading={loading}
            fileName={active?.name}
            detectedLanguage={detectedLanguage}
            onCopy={copyText}
            copied={copied}
            pages={activePages}
            images={images}
            file={file}
            language={language}
            highlightedPage={hoveredPage}
            onHoverPage={setHoveredPage}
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
                  onLoad={loadFromHistory}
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
