import { useMemo, useState } from "react";
import { Check, Copy, Download, Eye, FileDown, Pencil, Volume2, VolumeX } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ShareMenu } from "@/components/share-menu";
import { useI18n } from "@/lib/i18n";
import { useSpeech } from "@/lib/speech";
import { renderMarkdown, textStats } from "@/lib/markdown";
import { speechTagFor, type DetectedLanguage } from "@/lib/lang-detect";
import { cn } from "@/lib/utils";

type Props = {
  text: string;
  onChange: (text: string) => void;
  loading: boolean;
  fileName?: string;
  detectedLanguage: DetectedLanguage | null;
  onCopy: () => void;
  copied: boolean;
};

type View = "text" | "preview";

export function ResultPanel({
  text,
  onChange,
  loading,
  fileName,
  detectedLanguage,
  onCopy,
  copied,
}: Props) {
  const { t, meta } = useI18n();
  const [view, setView] = useState<View>("text");
  const speech = useSpeech(speechTagFor(detectedLanguage?.code, meta.speech));

  const stats = useMemo(() => textStats(text), [text]);
  const preview = useMemo(() => (view === "preview" ? renderMarkdown(text) : null), [view, text]);

  const download = (extension: "txt" | "md") => {
    if (!text) return;
    const mime = extension === "md" ? "text/markdown" : "text/plain";
    const blob = new Blob([text], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(fileName ?? "ocr-result").replace(/\.[^.]+$/, "")}.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const toggleSpeech = () => {
    if (speech.speaking) {
      speech.stop();
      return;
    }
    if (!speech.supported || !speech.speak(text)) {
      toast.error(t("ttsUnsupported"));
    }
  };

  return (
    <section className="panel flex flex-col rounded-3xl p-5 sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="eyebrow">{t("resultTitle")}</h2>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 rounded-full px-3 text-xs sm:text-sm"
            onClick={onCopy}
            disabled={!text}
          >
            {copied ? (
              <Check className="size-3.5 sm:size-4" />
            ) : (
              <Copy className="size-3.5 sm:size-4" />
            )}
            <span className="hidden xs:inline">{copied ? t("copiedButton") : t("copyButton")}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 rounded-full px-3 text-xs sm:text-sm"
            onClick={() => download("txt")}
            disabled={!text}
          >
            <Download className="size-3.5 sm:size-4" />
            <span className="hidden xs:inline" dir="ltr">
              {t("downloadButton")}
            </span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 rounded-full px-3 text-xs sm:text-sm"
            onClick={() => download("md")}
            disabled={!text}
          >
            <FileDown className="size-3.5 sm:size-4" />
            <span className="hidden xs:inline" dir="ltr">
              {t("downloadMdButton")}
            </span>
          </Button>
          <Button
            variant="outline"
            size="icon"
            className={cn("size-9 rounded-full", speech.speaking && "border-ember text-ember")}
            onClick={toggleSpeech}
            disabled={!text}
            aria-label={speech.speaking ? t("listeningButton") : t("listenButton")}
            title={speech.speaking ? t("listeningButton") : t("listenButton")}
          >
            {speech.speaking ? (
              <VolumeX className="size-3.5 sm:size-4" />
            ) : (
              <Volume2 className="size-3.5 sm:size-4" />
            )}
          </Button>
          <ShareMenu text={text} title={fileName} disabled={!text} />
        </div>
      </div>

      {/* Text / rendered-Markdown switch */}
      <div
        className="mb-3 inline-flex w-fit rounded-full border border-foreground/15 bg-muted/60 p-1"
        role="tablist"
      >
        {[
          { id: "text" as const, label: t("tabText"), Icon: Pencil },
          { id: "preview" as const, label: t("tabPreview"), Icon: Eye },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={view === id}
            onClick={() => setView(id)}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
              view === id
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-3.5" />
            {label}
          </button>
        ))}
      </div>

      {view === "text" ? (
        <Textarea
          value={text}
          onChange={(e) => onChange(e.target.value)}
          placeholder={loading ? t("resultPlaceholderLoading") : t("resultPlaceholderEmpty")}
          className="min-h-60 flex-1 resize-y rounded-2xl border-foreground/15 bg-muted/40 text-sm leading-relaxed sm:min-h-80"
        />
      ) : (
        <div className="prose-ocr min-h-60 flex-1 overflow-auto rounded-2xl border border-foreground/15 bg-muted/40 p-4 sm:min-h-80">
          {text ? preview : <p className="text-muted-foreground">{t("previewEmpty")}</p>}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-foreground/10 pt-3">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <span>{t("charactersLabel", { count: stats.characters.toLocaleString() })}</span>
          <span aria-hidden>·</span>
          <span>{t("wordsLabel", { count: stats.words.toLocaleString() })}</span>
          <span aria-hidden>·</span>
          <span>{t("linesLabel", { count: stats.lines.toLocaleString() })}</span>
          {stats.words > 0 && (
            <>
              <span aria-hidden>·</span>
              <span>{t("readingTimeLabel", { minutes: stats.minutes })}</span>
            </>
          )}
        </p>
        {detectedLanguage && (
          <Badge variant="secondary" className="rounded-full text-xs font-semibold">
            {t("detectedLanguageLabel", {
              confidence: detectedLanguage.confidence,
              name: detectedLanguage.name,
            })}
          </Badge>
        )}
      </div>
    </section>
  );
}
