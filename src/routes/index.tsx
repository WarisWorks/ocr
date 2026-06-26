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
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import { PdfThumbnails } from "@/components/pdf-thumbnails";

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
  { value: "ug", label: "Uyghur" },
];

const HISTORY_KEY = "lumen-ocr-history";

function OcrPage() {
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
    () =>
      file?.type === "application/pdf" ||
      (file?.name.toLowerCase().endsWith(".pdf") ?? false),
    [file],
  );

  const validateFile = (f: File): string | null => {
    const name = f.name.toLowerCase();
    const type = f.type;
    const extOk = ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));
    const typeOk =
      ACCEPTED_EXACT.includes(type) ||
      ACCEPTED_PREFIXES.some((p) => type.startsWith(p));
    if (!extOk && !typeOk) {
      return `Unsupported file type${type ? ` (${type})` : ""}. Upload an image or PDF.`;
    }
    if (f.size === 0) return "This file is empty.";
    if (f.size > MAX_BYTES) {
      const mb = (f.size / (1024 * 1024)).toFixed(1);
      return `File is ${mb} MB. Maximum size is 20 MB.`;
    }
    return null;
  };

  const onSelectFile = (f: File | null) => {
    setError(null);
    setText("");
    setSelectedPages([]);
    setPageCount(0);
    if (!f) {
      setFile(null);
      return;
    }
    const problem = validateFile(f);
    if (problem) {
      toast.error("Can't use this file", { description: problem });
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

  const runOcr = async () => {
    if (!file) {
      toast.error("Please choose a file first.");
      return;
    }
    setLoading(true);
    setError(null);
    setText("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("language", language);
      if (isPdf && selectedPages.length > 0) {
        // Mistral OCR uses 0-based page indices
        fd.append("pages", selectedPages.map((p) => p - 1).join(","));
      }
      const res = await fetch("/api/ocr", { method: "POST", body: fd });
      const data = (await res.json()) as { text?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? `Request failed (${res.status})`);
      }
      const extracted = data.text ?? "";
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
      toast.success("Text extracted");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Something went wrong.";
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
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Failed to copy");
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
        <header className="mb-10 text-center sm:mb-14">
          <div className="glass mx-auto mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-muted-foreground">
            <Sparkles className="size-3.5" />
            AI-powered OCR
          </div>
          <h1 className="text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Extract text from anything
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-pretty text-sm text-muted-foreground sm:text-base">
            Drop an image or PDF and get clean, editable text in seconds.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Upload card */}
          <section className="glass rounded-3xl p-5 sm:p-7">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold">Upload</h2>
              <div className="flex items-center gap-2">
                <Label htmlFor="lang" className="sr-only">
                  Language
                </Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger id="lang" className="h-9 w-[160px] rounded-xl">
                    <SelectValue placeholder="Language" />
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
                dragOver
                  ? "border-primary bg-primary/5"
                  : "border-border hover:bg-accent/40",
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
              <p className="mt-4 text-sm font-medium">
                Drag & drop or click to upload
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Images or PDF · up to 20 MB
              </p>
            </div>

            {file && (
              <div className="mt-4 flex items-center gap-3 rounded-2xl border bg-background/40 p-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                  {isPdf ? (
                    <FileText className="size-5" />
                  ) : (
                    <ImageIcon className="size-5" />
                  )}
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
                  aria-label="Remove file"
                >
                  <X className="size-4" />
                </Button>
              </div>
            )}

            {previewUrl && !isPdf && (
              <div className="mt-4 overflow-hidden rounded-2xl border bg-background/40">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="max-h-72 w-full object-contain"
                />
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
                  <p className="mt-2 text-xs text-muted-foreground">
                    Tap a page to extract only selected pages. Leave all
                    highlighted to extract the entire document.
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
                    Extracting…
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4" />
                    Extract text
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
              <h2 className="text-base font-semibold">Result</h2>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-xl"
                  onClick={copyText}
                  disabled={!text}
                >
                  {copied ? (
                    <Check className="size-4" />
                  ) : (
                    <Copy className="size-4" />
                  )}
                  Copy
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-xl"
                  onClick={downloadTxt}
                  disabled={!text}
                >
                  <Download className="size-4" />
                  .txt
                </Button>
              </div>
            </div>

            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={
                loading
                  ? "Reading your file…"
                  : "Extracted text will appear here. You can edit it freely."
              }
              className="min-h-[320px] resize-y rounded-2xl bg-background/50 text-sm leading-relaxed"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              {text.length.toLocaleString()} characters
            </p>
          </section>
        </div>

        {/* History */}
        <section className="glass mt-6 rounded-3xl p-5 sm:p-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="size-4 text-muted-foreground" />
              <h2 className="text-base font-semibold">History</h2>
              <span className="text-xs text-muted-foreground">
                ({history.length})
              </span>
            </div>
            {history.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearHistory}
                className="h-8 rounded-lg text-xs"
              >
                <Trash2 className="size-3.5" />
                Clear all
              </Button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              Your recent extractions will appear here.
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
                      <p className="truncate text-sm font-medium">
                        {h.fileName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(h.createdAt).toLocaleString()} · {h.language}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7 opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={() => removeHistory(h.id)}
                      aria-label="Remove from history"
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
                      Load
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 rounded-lg text-xs"
                      onClick={async () => {
                        await navigator.clipboard.writeText(h.text);
                        toast.success("Copied");
                      }}
                    >
                      <Copy className="size-3.5" />
                      Copy
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="mt-10 text-center text-xs text-muted-foreground">
          Powered by Mistral AI OCR
        </footer>
      </div>
    </div>
  );
}
