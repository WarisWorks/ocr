import { memo, useEffect, useRef, useState } from "react";
import { FileText, Loader2 } from "lucide-react";
import type { OcrPage } from "@/lib/ocr-types";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { renderMarkdown, type ImageMap } from "@/lib/markdown";
import { isPdfFile, renderPdfPage } from "@/lib/pdf";

type Props = {
  pages: OcrPage[];
  images: ImageMap;
  /** The source file, for rendering each page beside its text. */
  file: File | null;
  highlighted: number | null;
  onHoverPage: (page: number | null) => void;
};

/**
 * Side-by-side proofreading view: each page's image next to the text read
 * from it. Hovering a page highlights its thumbnail in the upload card (and
 * the reverse), so a long PDF can be checked page against page.
 */
export function PagesView({ pages, images, file, highlighted, onHoverPage }: Props) {
  const { t } = useI18n();
  const refs = useRef(new Map<number, HTMLElement>());

  // A page hovered among the thumbnails scrolls into view here.
  useEffect(() => {
    if (!highlighted) return;
    refs.current.get(highlighted)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [highlighted]);

  return (
    <div className="min-h-60 flex-1 space-y-2.5 overflow-auto rounded-2xl border border-foreground/15 bg-muted/40 p-2.5 sm:min-h-80 sm:max-h-[36rem]">
      <p className="px-1 text-[11px] text-muted-foreground">{t("pagesViewHint")}</p>
      {pages.map((page) => (
        <article
          key={page.page}
          ref={(el) => {
            if (el) refs.current.set(page.page, el);
            else refs.current.delete(page.page);
          }}
          onMouseEnter={() => onHoverPage(page.page)}
          onMouseLeave={() => onHoverPage(null)}
          className={cn(
            "grid gap-3 rounded-xl border bg-background/60 p-2.5 transition-colors sm:grid-cols-[132px_minmax(0,1fr)]",
            highlighted === page.page ? "border-ember" : "border-foreground/10",
          )}
        >
          <PageImage file={file} page={page.page} />
          <div className="min-w-0">
            <p className="eyebrow mb-1.5">{t("pageLabel", { page: page.page })}</p>
            <div className="prose-ocr text-[13px]" dir="auto">
              {page.markdown ? (
                renderMarkdown(page.markdown, images)
              ) : (
                <p className="text-muted-foreground">—</p>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

/** One page image, rendered only once it scrolls near the viewport. */
const PageImage = memo(function PageImage({ file, page }: { file: File | null; page: number }) {
  const [src, setSrc] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || !file) return;
    let cancelled = false;
    let objectUrl: string | null = null;
    if (isPdfFile(file)) {
      renderPdfPage(file, page, 360)
        .then((canvas) => {
          if (!cancelled) setSrc(canvas.toDataURL("image/jpeg", 0.8));
        })
        .catch(() => undefined);
    } else {
      objectUrl = URL.createObjectURL(file);
      setSrc(objectUrl);
    }
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [visible, file, page]);

  return (
    <div
      ref={ref}
      className="flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-lg border bg-white sm:w-[132px]"
    >
      {src ? (
        <img src={src} alt="" className="h-full w-full object-contain" />
      ) : file ? (
        <Loader2 className="size-4 animate-spin text-muted-foreground" />
      ) : (
        <FileText className="size-4 text-muted-foreground" />
      )}
    </div>
  );
});
