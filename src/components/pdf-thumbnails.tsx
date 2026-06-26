import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  file: File;
  selected: number[];
  onChange: (pages: number[]) => void;
  onPageCount?: (count: number) => void;
};

type Thumb = { page: number; dataUrl: string };

export function PdfThumbnails({ file, selected, onChange, onPageCount }: Props) {
  const [thumbs, setThumbs] = useState<Thumb[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reqId = useRef(0);

  useEffect(() => {
    const id = ++reqId.current;
    setThumbs([]);
    setError(null);
    setLoading(true);

    const run = async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        const workerUrl = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url"))
          .default;
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

        const buf = await file.arrayBuffer();
        if (id !== reqId.current) return;
        const doc = await pdfjs.getDocument({ data: buf }).promise;
        onPageCount?.(doc.numPages);

        const collected: Thumb[] = [];
        const maxPages = Math.min(doc.numPages, 30);
        for (let i = 1; i <= maxPages; i++) {
          if (id !== reqId.current) return;
          const page = await doc.getPage(i);
          const viewport = page.getViewport({ scale: 1 });
          const scale = 220 / viewport.width;
          const v = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(v.width);
          canvas.height = Math.ceil(v.height);
          const ctx = canvas.getContext("2d");
          if (!ctx) continue;
          await page.render({ canvas, canvasContext: ctx, viewport: v }).promise;
          collected.push({ page: i, dataUrl: canvas.toDataURL("image/png") });
          if (id === reqId.current) setThumbs([...collected]);
        }
      } catch (e) {
        if (id === reqId.current) {
          setError(e instanceof Error ? e.message : "Failed to render PDF");
        }
      } finally {
        if (id === reqId.current) setLoading(false);
      }
    };
    void run();
    return () => {
      reqId.current++;
    };
  }, [file, onPageCount]);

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
          {thumbs.length > 0
            ? `${selected.length === 0 ? "All" : selected.length} of ${thumbs.length} page${thumbs.length === 1 ? "" : "s"} selected`
            : "Rendering preview…"}
        </span>
        {selected.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-primary hover:underline"
          >
            Select all
          </button>
        )}
      </div>

      <div className="grid max-h-72 grid-cols-3 gap-2 overflow-y-auto rounded-2xl border bg-background/40 p-2 sm:grid-cols-4">
        {loading && thumbs.length === 0 && (
          <div className="col-span-full flex items-center justify-center py-10 text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
          </div>
        )}
        {thumbs.map((t) => {
          const isOn = selected.length === 0 || selected.includes(t.page);
          return (
            <button
              key={t.page}
              type="button"
              onClick={() => toggle(t.page)}
              className={cn(
                "group relative overflow-hidden rounded-xl border-2 bg-white transition-all",
                isOn
                  ? "border-primary shadow-sm"
                  : "border-transparent opacity-50 hover:opacity-80",
              )}
            >
              <img
                src={t.dataUrl}
                alt={`Page ${t.page}`}
                className="block h-auto w-full"
              />
              <span className="absolute bottom-1 right-1 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
                {t.page}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
