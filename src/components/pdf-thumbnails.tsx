import { memo, useEffect, useMemo, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { useVirtualizer } from "@tanstack/react-virtual";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";
import { useIsMobile } from "@/hooks/use-mobile";
import { openPdf } from "@/lib/pdf";

type Props = {
  file: File;
  selected: number[];
  onChange: (pages: number[]) => void;
  onPageCount?: (count: number) => void;
  /** Page to ring and scroll into view — driven by hovering its text. */
  highlighted?: number | null;
  /** Report the page under the pointer, so its text can be highlighted. */
  onHoverPage?: (page: number | null) => void;
};

const THUMB_WIDTH = 220;
const MAX_CONCURRENT_RENDERS = 2;
const GAP = 8;
const ROW_ASPECT = 4 / 3; // height = width * 4/3 (cells are aspect-[3/4])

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
 * Virtualized PDF thumbnail grid: only rows in (or near) the viewport are
 * mounted, and only those rows render canvases. Caps concurrent renders to
 * keep large PDFs (hundreds of pages) smooth.
 */
export function PdfThumbnails({
  file,
  selected,
  onChange,
  onPageCount,
  highlighted = null,
  onHoverPage,
}: Props) {
  const { t } = useI18n();
  const isMobile = useIsMobile();
  const columns = isMobile ? 3 : 4;
  const [numPages, setNumPages] = useState(0);
  const [loadingDoc, setLoadingDoc] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const docRef = useRef<PDFDocumentProxy | null>(null);
  const queueRef = useRef<RenderQueue>({ active: 0, pending: [] });
  const scrollerRef = useRef<HTMLDivElement>(null);
  const reqId = useRef(0);

  useEffect(() => {
    const id = ++reqId.current;
    setNumPages(0);
    setError(null);
    setLoadingDoc(true);
    docRef.current = null;

    const run = async () => {
      try {
        const doc = await openPdf(file);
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

  // Observe scroller width to compute thumb size and row height.
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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

  const rowCount = Math.ceil(numPages / columns);
  const effectiveWidth = containerWidth || THUMB_WIDTH * columns;
  const cellWidth = Math.max(40, (effectiveWidth - GAP * (columns + 1)) / columns);
  const rowHeight = Math.round(cellWidth * ROW_ASPECT) + GAP;

  const virtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => scrollerRef.current,
    estimateSize: () => rowHeight,
    overscan: 3,
  });

  // Bring a highlighted page into view inside the (virtualised) grid.
  useEffect(() => {
    if (!highlighted || highlighted > numPages) return;
    virtualizer.scrollToIndex(Math.floor((highlighted - 1) / columns), { align: "auto" });
  }, [highlighted, numPages, columns, virtualizer]);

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

      <div
        ref={scrollerRef}
        className="relative max-h-72 overflow-y-auto rounded-2xl border bg-background/40 p-2"
      >
        {loadingDoc && numPages === 0 ? (
          <div className="flex items-center justify-center py-10 text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
          </div>
        ) : (
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: "100%",
              position: "relative",
            }}
          >
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const startIdx = virtualRow.index * columns;
              const pages: number[] = [];
              for (let i = 0; i < columns && startIdx + i < numPages; i++) {
                pages.push(startIdx + i + 1);
              }
              return (
                <div
                  key={virtualRow.key}
                  className="absolute left-0 top-0 grid w-full"
                  style={{
                    transform: `translateY(${virtualRow.start}px)`,
                    height: `${rowHeight}px`,
                    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                    gap: `${GAP}px`,
                    paddingBottom: `${GAP}px`,
                  }}
                >
                  {pages.map((page) => {
                    const isOn = selected.length === 0 || selected.includes(page);
                    return (
                      <ThumbCell
                        key={page}
                        page={page}
                        isOn={isOn}
                        highlighted={highlighted === page}
                        onToggle={toggle}
                        onHover={onHoverPage}
                        renderPage={renderPage}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

type ThumbCellProps = {
  page: number;
  isOn: boolean;
  highlighted: boolean;
  onToggle: (page: number) => void;
  onHover?: (page: number | null) => void;
  renderPage: (page: number) => Promise<string>;
};

const ThumbCell = memo(function ThumbCell({
  page,
  isOn,
  highlighted,
  onToggle,
  onHover,
  renderPage,
}: ThumbCellProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    renderPage(page)
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        /* swallow individual page render errors, keep placeholder */
      });
    return () => {
      cancelled = true;
    };
  }, [page, renderPage]);

  return (
    <button
      type="button"
      onClick={() => onToggle(page)}
      onMouseEnter={() => onHover?.(page)}
      onMouseLeave={() => onHover?.(null)}
      className={cn(
        "group relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-xl border-2 bg-white transition-all",
        isOn ? "border-primary shadow-sm" : "border-transparent opacity-50 hover:opacity-80",
        highlighted && "border-ember opacity-100 ring-2 ring-ember/40",
      )}
    >
      {dataUrl ? (
        <img src={dataUrl} alt={`Page ${page}`} className="block h-full w-full object-contain" />
      ) : (
        <Loader2 className="size-4 animate-spin text-muted-foreground" />
      )}
      <span className="absolute bottom-1 right-1 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
        {page}
      </span>
    </button>
  );
});
