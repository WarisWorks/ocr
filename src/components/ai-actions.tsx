import { Fragment, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Languages,
  ListChecks,
  Loader2,
  Replace,
  Sparkles,
  Table2,
  Wand2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { renderMarkdown, type ImageMap } from "@/lib/markdown";
import type { DetectedLanguage } from "@/lib/lang-detect";
import { MAX_AI_INPUT, type AiAction, type AiResponse } from "@/lib/ai-actions";
import { TRANSLATION_TARGETS, languageName } from "@/lib/ocr-languages";
import { download } from "@/lib/export";
import {
  analyze,
  describeNormalization,
  ensureFullLexicon,
  normalize,
} from "@/lib/uyghur-correction";

type Props = {
  text: string;
  detectedLanguage: DetectedLanguage | null;
  images: ImageMap;
  onReplace: (text: string) => void;
};

type Result = { action: AiAction; response: AiResponse; note?: string };

/** Letters used by Uyghur but not by Arabic or Persian. */
const UYGHUR_LETTERS = /[\u06D5\u06D0\u06C7\u06C6\u06C8\u06CB\u06AD]/;

/**
 * AI tools for the extracted text: summarise, translate, fix OCR errors,
 * extract fields. A row of pills under the view switch, and a result card
 * that offers to replace the text (fix, translate) or export the fields.
 */
export function AiActions({ text, detectedLanguage, images, onReplace }: Props) {
  const { t, locale } = useI18n();
  const [running, setRunning] = useState<AiAction | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [target, setTarget] = useState<string>(() => (locale === "en" ? "ug" : locale));
  const [fields, setFields] = useState("");
  const [showExtractOptions, setShowExtractOptions] = useState(false);
  const [copied, setCopied] = useState(false);

  const run = async (action: AiAction) => {
    if (!text.trim() || running) return;
    if (text.length > MAX_AI_INPUT) {
      toast.error(t("aiTextTooLong", { max: MAX_AI_INPUT.toLocaleString() }));
      return;
    }

    let payload = text;
    let hints: string | undefined;
    let note: string | undefined;

    // Set before the (possibly first-time) lexicon fetch below, so the button
    // shows progress and cannot be clicked twice. ensureFullLexicon never throws.
    setRunning(action);

    // Uyghur text gets the shared correction engine first: lossless cleanup
    // is applied here, and its judgement calls go to the model as hints.
    const isUyghur = detectedLanguage?.code === "uig" || UYGHUR_LETTERS.test(text);
    if (action === "fix" && isUyghur) {
      const fixes = describeNormalization(text).reduce((n, c) => n + c.count, 0);
      payload = normalize(text, { collapseWhitespace: false });
      // The full word list makes these hints far more precise than the seed
      // list (see uyghur-ocr bench/). Fetched once; seed list if it fails.
      await ensureFullLexicon();
      const flagged = analyze(payload, { maxIssues: 60 }).issues.filter(
        (i) => i.suggestions.length > 0,
      );
      hints = flagged
        .slice(0, 40)
        .map((i) => `${i.original} [${i.suggestions[0].text}]`)
        .join(", ");
      note = t("aiLocalCleanup", { fixes, flags: flagged.length });
    }

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          text: payload,
          sourceLanguage: detectedLanguage?.name,
          targetLanguage: action === "translate" ? languageName(target) : undefined,
          fields: action === "extract" ? fields : undefined,
          hints,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<AiResponse> & { error?: string };
      if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
      setResult({
        action,
        response: { text: data.text ?? "", data: data.data ?? null, model: data.model ?? "" },
        note,
      });
    } catch (e) {
      toast.error(t("aiFailed"), { description: e instanceof Error ? e.message : undefined });
    } finally {
      setRunning(null);
    }
  };

  const fieldRows = useMemo(() => {
    const data = result?.action === "extract" ? result.response.data : null;
    if (!data) return null;
    return Object.entries(data).map(([key, value]) => [
      key,
      value === null || value === undefined
        ? ""
        : Array.isArray(value)
          ? value.map(String).join(", ")
          : typeof value === "object"
            ? JSON.stringify(value)
            : String(value),
    ]);
  }, [result]);

  const copyResult = async () => {
    if (!result) return;
    const value =
      result.action === "extract" && result.response.data
        ? JSON.stringify(result.response.data, null, 2)
        : result.response.text;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error(t("toastCopyFailed"));
    }
  };

  const downloadCsv = () => {
    if (!fieldRows) return;
    const cell = (v: string) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const csv = [["field", "value"], ...fieldRows].map((r) => r.map(cell).join(",")).join("\r\n");
    download(`${String.fromCharCode(0xfeff)}${csv}\r\n`, "fields.csv", "text/csv;charset=utf-8");
  };

  const actions: Array<{ id: AiAction; label: string; Icon: typeof Sparkles }> = [
    { id: "summarize", label: t("aiSummarize"), Icon: Sparkles },
    { id: "translate", label: t("aiTranslate"), Icon: Languages },
    { id: "fix", label: t("aiFix"), Icon: Wand2 },
    { id: "extract", label: t("aiExtract"), Icon: ListChecks },
  ];

  const titles: Record<AiAction, string> = {
    summarize: t("aiTitleSummarize"),
    translate: t("aiTitleTranslate"),
    fix: t("aiTitleFix"),
    extract: t("aiTitleExtract"),
    answer: t("libraryAnswerTitle"),
  };

  const disabled = !text.trim() || running !== null;

  return (
    <div className="mb-3 space-y-2">
      <div
        role="toolbar"
        className="flex flex-wrap items-center gap-1.5"
        aria-label={t("aiActionsLabel")}
      >
        {actions.map(({ id, label, Icon }) => (
          <Fragment key={id}>
            <button
              type="button"
              disabled={disabled}
              onClick={() =>
                id === "extract" && !showExtractOptions ? setShowExtractOptions(true) : run(id)
              }
              className={cn(
                "flex items-center gap-1.5 rounded-full border border-foreground/15 px-3 py-1.5 text-xs font-semibold transition-colors",
                "hover:border-foreground/40 disabled:pointer-events-none disabled:opacity-50",
                running === id && "border-ember text-ember",
              )}
            >
              {running === id ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Icon className="size-3.5" />
              )}
              {label}
            </button>
            {id === "translate" && (
              <Select value={target} onValueChange={setTarget}>
                <SelectTrigger
                  className="h-8 w-[130px] rounded-full text-xs"
                  aria-label={t("aiTranslateTo")}
                >
                  <SelectValue placeholder={t("aiTranslateTo")} />
                </SelectTrigger>
                <SelectContent>
                  {TRANSLATION_TARGETS.map((l) => (
                    <SelectItem key={l.value} value={l.value}>
                      → {l.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </Fragment>
        ))}
      </div>

      {showExtractOptions && (
        <div className="flex items-center gap-2">
          <Input
            value={fields}
            onChange={(e) => setFields(e.target.value)}
            placeholder={t("aiFieldsPlaceholder")}
            className="h-9 rounded-full text-xs"
            onKeyDown={(e) => {
              if (e.key === "Enter") void run("extract");
            }}
          />
          <Button
            size="sm"
            className="h-9 rounded-full px-4 text-xs"
            disabled={disabled}
            onClick={() => void run("extract")}
          >
            {running === "extract" ? <Loader2 className="size-3.5 animate-spin" /> : t("aiRun")}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-9 rounded-full"
            onClick={() => setShowExtractOptions(false)}
            aria-label={t("aiClose")}
          >
            <X className="size-4" />
          </Button>
        </div>
      )}

      {result && (
        <div className="rounded-2xl border border-ember/40 bg-ember/5 p-3.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="eyebrow">{titles[result.action]}</p>
            <div className="flex items-center gap-1.5">
              {(result.action === "fix" || result.action === "translate") && (
                <Button
                  size="sm"
                  className="h-8 gap-1.5 rounded-full px-3 text-xs"
                  onClick={() => {
                    onReplace(result.response.text);
                    setResult(null);
                  }}
                >
                  <Replace className="size-3.5" />
                  {t("aiReplace")}
                </Button>
              )}
              {fieldRows && (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1.5 rounded-full px-3 text-xs"
                  onClick={downloadCsv}
                >
                  <Table2 className="size-3.5" />
                  {t("aiDownloadCsv")}
                </Button>
              )}
              <Button
                variant="outline"
                size="icon"
                className="size-8 rounded-full"
                onClick={copyResult}
                aria-label={t("copyButton")}
              >
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 rounded-full"
                onClick={() => setResult(null)}
                aria-label={t("aiClose")}
              >
                <X className="size-3.5" />
              </Button>
            </div>
          </div>

          {result.note && <p className="mb-2 text-xs text-muted-foreground">{result.note}</p>}

          {fieldRows ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <tbody>
                  {fieldRows.map(([key, value]) => (
                    <tr key={key} className="border-t border-foreground/10 first:border-t-0">
                      <th className="py-1.5 pe-3 text-start align-top text-xs font-semibold text-muted-foreground">
                        {key}
                      </th>
                      <td className="py-1.5 align-top" dir="auto">
                        {value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="prose-ocr max-h-80 overflow-auto" dir="auto">
              {renderMarkdown(result.response.text, images)}
            </div>
          )}
        </div>
      )}

      <p className="text-[11px] text-muted-foreground">{t("aiPrivacyNote")}</p>
    </div>
  );
}
