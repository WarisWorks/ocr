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
    <section className="glass flex flex-col rounded-2xl p-4 sm:p-6 lg:p-7">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4">
        <h2 className="text-sm font-semibold sm:text-base">{t("resultTitle")}</h2>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 rounded-xl px-2.5 text-xs sm:h-9 sm:px-3 sm:text-sm"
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
            className="h-8 gap-1.5 rounded-xl px-2.5 text-xs sm:h-9 sm:px-3 sm:text-sm"
            onClick={() => download("txt")}
            disabled={!text}
          >
            <Download className="size-3.5 sm:size-4" />
            <span className="hidden xs:inline">{t("downloadButton")}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 rounded-xl px-2.5 text-xs sm:h-9 sm:px-3 sm:text-sm"
            onClick={() => download("md")}
            disabled={!text}
          >
            <FileDown className="size-3.5 sm:size-4" />
            <span className="hidden xs:inline">{t("downloadMdButton")}</span>
          </Button>
          <Button
            variant="outline"
            size="icon"
            className={cn("size-8 rounded-xl sm:size-9", speech.speaking && "text-ember")}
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
      <div className="mb-2.5 inline-flex w-fit rounded-xl bg-muted/70 p-0.5" role="tablist">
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
              "flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-xs font-medium transition-colors",
              view === id
                ? "bg-background text-foreground shadow-sm"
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
          className="min-h-60 flex-1 resize-y rounded-xl bg-background/60 text-sm leading-relaxed sm:min-h-80"
        />
      ) : (
        <div className="prose-ocr min-h-60 flex-1 overflow-auto rounded-xl border bg-background/60 p-3.5 sm:min-h-80">
          {text ? preview : <p className="text-muted-foreground">{t("previewEmpty")}</p>}
        </div>
      )}

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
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
          <Badge variant="secondary" className="rounded-full text-xs">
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
