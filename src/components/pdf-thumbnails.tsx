import { memo, useEffect, useMemo, useRef, useState } from "react";
import { ImageOff, Loader2, RotateCw } from "lucide-react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

type Props = {
  file: File;
  selected: number[];
  onChange: (pages: number[]) => void;
  onPageCount?: (count: number) => void;
};

const THUMB_WIDTH = 220;
const MAX_CONCURRENT_RENDERS = 2;

type RenderQueue = { active: number; pending: Array<() => void> };

function acquireSlot(queue: RenderQueue) {
  return new Promise<void>((resolve) => {
    if (queue.active < MAX_CONCURRENT_RENDERS) {
      queue.active++;
      resolve();
    } else {
      queue.pending.push(resolve);
    }
  });
}

function releaseSlot(queue: RenderQueue) {
  queue.active--;
  const next = queue.pending.shift();
  if (next) {
    queue.active++;
    next();
  }
}

/**
 * Renders only the thumbnails near the viewport (IntersectionObserver) and
 * caps concurrent canvas renders, so PDFs with hundreds of pages stay
 * lightweight to load and smooth to scroll.
 */
export function PdfThumbnails({ file, selected, onChange, onPageCount }: Props) {
  const { t } = useI18n();
  const [numPages, setNumPages] = useState(0);
  const [loadingDoc, setLoadingDoc] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const docRef = useRef<PDFDocumentProxy | null>(null);
  const queueRef = useRef<RenderQueue>({ active: 0, pending: [] });
  const reqId = useRef(0);

  useEffect(() => {
    const id = ++reqId.current;
    setNumPages(0);
    setError(null);
    setLoadingDoc(true);
    docRef.current = null;

    const run = async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        const workerUrl = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

        const buf = await file.arrayBuffer();
        if (id !== reqId.current) return;
        const doc = await pdfjs.getDocument({ data: buf }).promise;
        if (id !== reqId.current) {
          void doc.cleanup();
          return;
        }
        docRef.current = doc;
        setNumPages(doc.numPages);
        onPageCount?.(doc.numPages);
      } catch (e) {
        if (id === reqId.current) {
          setError(e instanceof Error ? e.message : "Failed to load PDF");
        }
      } finally {
        if (id === reqId.current) setLoadingDoc(false);
      }
    };
    void run();
    return () => {
      reqId.current++;
      const doc = docRef.current;
      if (doc) void doc.cleanup();
    };
  }, [file, onPageCount]);

  const renderPage = useMemo(
    () =>
      async (pageNumber: number): Promise<string> => {
        const doc = docRef.current;
        if (!doc) throw new Error("PDF not loaded");
        await acquireSlot(queueRef.current);
        try {
          const page = await doc.getPage(pageNumber);
          const viewport = page.getViewport({ scale: 1 });
          const scale = THUMB_WIDTH / viewport.width;
          const v = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(v.width);
          canvas.height = Math.ceil(v.height);
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas unsupported");
          await page.render({ canvas, canvasContext: ctx, viewport: v }).promise;
          return canvas.toDataURL("image/png");
        } finally {
          releaseSlot(queueRef.current);
        }
      },
    [],
  );

  const toggle = (page: number) => {
    if (selected.includes(page)) {
      onChange(selected.filter((p) => p !== page));
    } else {
      onChange([...selected, page].sort((a, b) => a - b));
    }
  };

  if (error) {
    return (
      <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive">
        {error}
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {numPages > 0
            ? selected.length === 0
              ? t("pdfPagesAll", { total: numPages })
              : t("pdfPagesSelected", { selected: selected.length, total: numPages })
            : t("pdfRenderingPreview")}
        </span>
        {selected.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-primary hover:underline"
          >
            {t("pdfSelectAll")}
          </button>
        )}
      </div>

      <div className="grid max-h-72 grid-cols-3 gap-2 overflow-y-auto rounded-2xl border bg-background/40 p-2 sm:grid-cols-4">
        {loadingDoc && numPages === 0 && (
          <div className="col-span-full flex items-center justify-center py-10 text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
          </div>
        )}
        {Array.from({ length: numPages }, (_, i) => i + 1).map((page) => {
          const isOn = selected.length === 0 || selected.includes(page);
          return (
            <ThumbCell
              key={page}
              page={page}
              isOn={isOn}
              onToggle={toggle}
              renderPage={renderPage}
            />
          );
        })}
      </div>
    </div>
  );
}

type ThumbCellProps = {
  page: number;
  isOn: boolean;
  onToggle: (page: number) => void;
  renderPage: (page: number) => Promise<string>;
};

const MAX_RENDER_ATTEMPTS = 3;
const RETRY_DELAYS_MS = [300, 800];

const ThumbCell = memo(function ThumbCell({ page, isOn, onToggle, renderPage }: ThumbCellProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || dataUrl) return;
    let cancelled = false;

    const attempt = async (attemptNumber: number) => {
      try {
        const url = await renderPage(page);
        if (!cancelled) {
          setDataUrl(url);
          setFailed(false);
        }
      } catch {
        if (cancelled) return;
        if (attemptNumber < MAX_RENDER_ATTEMPTS) {
          const delay = RETRY_DELAYS_MS[attemptNumber - 1] ?? RETRY_DELAYS_MS.at(-1)!;
          setTimeout(() => {
            if (!cancelled) void attempt(attemptNumber + 1);
          }, delay);
        } else {
          setFailed(true);
        }
      }
    };

    setFailed(false);
    void attempt(1);
    return () => {
      cancelled = true;
    };
  }, [visible, dataUrl, page, renderPage, retryToken]);

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => {
        if (failed) {
          setFailed(false);
          setRetryToken((n) => n + 1);
          return;
        }
        onToggle(page);
      }}
      className={cn(
        "group relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-xl border-2 bg-white transition-all",
        isOn ? "border-primary shadow-sm" : "border-transparent opacity-50 hover:opacity-80",
      )}
    >
      {dataUrl ? (
        <img src={dataUrl} alt={`Page ${page}`} className="block h-full w-full object-contain" />
      ) : failed ? (
        <div className="flex flex-col items-center gap-1 text-muted-foreground">
          <ImageOff className="size-4" />
          <RotateCw className="size-3" />
        </div>
      ) : (
        <Loader2 className="size-4 animate-spin text-muted-foreground" />
      )}
      <span className="absolute bottom-1 right-1 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
        {page}
      </span>
    </button>
  );
});
