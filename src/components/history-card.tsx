import { useEffect, useState } from "react";
import { Copy, Eye, FileText, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HistoryDetailDialog } from "@/components/history-detail-dialog";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import type { HistoryItem } from "@/lib/history";
import { getThumbnail } from "@/lib/thumbnails";

type Props = {
  item: HistoryItem;
  onLoad?: (text: string) => void;
  onRemove: (id: string) => void;
  onSave: (id: string, changes: { text: string; note: string }) => void;
};

export function HistoryCard({ item, onLoad, onRemove, onSave }: Props) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [thumb, setThumb] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void getThumbnail(item.id).then((url) => {
      if (!cancelled) setThumb(url ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, [item.id]);

  const copy = async () => {
    await navigator.clipboard.writeText(item.text);
    toast.success(t("toastCopied"));
  };

  return (
    <>
      <li className="group rounded-2xl border bg-background/40 p-4 transition-colors hover:bg-background/70">
        <div className="mb-2 flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-background/60">
              {thumb ? (
                <img
                  src={thumb}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              ) : (
                <FileText className="size-4 text-muted-foreground" />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{item.fileName}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(item.updatedAt).toLocaleString()} · {item.language}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-7 opacity-0 transition-opacity group-hover:opacity-100"
            onClick={() => onRemove(item.id)}
            aria-label={t("historyRemove")}
          >
            <X className="size-3.5" />
          </Button>
        </div>

        {item.detectedLanguage && (
          <Badge variant="secondary" className="mb-2 rounded-full">
            {t("detectedLanguageLabel", {
              confidence: item.detectedLanguage.confidence,
              name: item.detectedLanguage.name,
            })}
          </Badge>
        )}

        <p className="line-clamp-3 text-xs text-muted-foreground">{item.text || "(empty)"}</p>
        {item.note && (
          <p className="mt-1 line-clamp-1 text-xs italic text-muted-foreground/80">{item.note}</p>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          {onLoad && (
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-lg text-xs"
              onClick={() => onLoad(item.text)}
            >
              {t("historyLoad")}
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="h-8 rounded-lg text-xs"
            onClick={() => setOpen(true)}
          >
            <Eye className="size-3.5" />
            {t("historyPreview")}
          </Button>
          <Button variant="ghost" size="sm" className="h-8 rounded-lg text-xs" onClick={copy}>
            <Copy className="size-3.5" />
            {t("historyCopy")}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 rounded-lg text-xs text-destructive hover:text-destructive"
            onClick={() => onRemove(item.id)}
          >
            <Trash2 className="size-3.5" />
            {t("historyRemove")}
          </Button>
        </div>
      </li>

      <HistoryDetailDialog item={item} open={open} onOpenChange={setOpen} onSave={onSave} />
    </>
  );
}
