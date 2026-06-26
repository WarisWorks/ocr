import { useEffect, useState } from "react";
import { Copy, Download, Save } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ShareMenu } from "@/components/share-menu";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import type { HistoryItem } from "@/lib/history";

type Props = {
  item: HistoryItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (id: string, changes: { text: string; note: string }) => void;
};

export function HistoryDetailDialog({ item, open, onOpenChange, onSave }: Props) {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (item) {
      setText(item.text);
      setNote(item.note);
    }
  }, [item]);

  if (!item) return null;

  const save = () => {
    onSave(item.id, { text, note });
    toast.success(t("historySaved"));
  };

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    toast.success(t("toastCopied"));
  };

  const download = () => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${item.fileName.replace(/\.[^.]+$/, "")}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="truncate">{item.fileName}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>{new Date(item.updatedAt).toLocaleString()}</span>
          {item.detectedLanguage && (
            <Badge variant="secondary" className="rounded-full">
              {t("detectedLanguageLabel", {
                confidence: item.detectedLanguage.confidence,
                name: item.detectedLanguage.name,
              })}
            </Badge>
          )}
        </div>

        <div>
          <Label htmlFor="history-text" className="mb-1.5 block text-xs text-muted-foreground">
            {t("resultTitle")}
          </Label>
          <Textarea
            id="history-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[260px] resize-y rounded-2xl bg-background/50 text-sm leading-relaxed"
          />
        </div>

        <div>
          <Label htmlFor="history-note" className="mb-1.5 block text-xs text-muted-foreground">
            {t("historyNoteLabel")}
          </Label>
          <Textarea
            id="history-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t("historyNotePlaceholder")}
            className="min-h-[72px] resize-y rounded-xl bg-background/50 text-sm"
          />
        </div>

        <DialogFooter className="flex-row items-center justify-between sm:justify-between">
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="h-9 rounded-xl" onClick={copy}>
              <Copy className="size-4" />
              {t("copyButton")}
            </Button>
            <Button variant="outline" size="sm" className="h-9 rounded-xl" onClick={download}>
              <Download className="size-4" />
              {t("downloadButton")}
            </Button>
            <ShareMenu text={text} title={item.fileName} />
          </div>
          <Button size="sm" className="h-9 rounded-xl" onClick={save}>
            <Save className="size-4" />
            {t("historySave")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
