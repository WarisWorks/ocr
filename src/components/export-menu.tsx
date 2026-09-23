import { useState } from "react";
import {
  Braces,
  FileArchive,
  FileDown,
  FileText,
  FileType2,
  Loader2,
  Printer,
  Table2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useI18n } from "@/lib/i18n";
import { exportAs, type ExportFormat, type ExportInput } from "@/lib/export";

/**
 * The "Export" split of the old .md button: same size and place in the result
 * toolbar, with every format behind one menu.
 */
export function ExportMenu({ input, disabled }: { input: ExportInput; disabled?: boolean }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState<ExportFormat | null>(null);

  const run = async (format: ExportFormat) => {
    setBusy(format);
    try {
      const ok = await exportAs(format, input);
      if (!ok && format === "csv") toast.error(t("exportNoTables"));
    } catch (e) {
      toast.error(t("exportFailed"), { description: e instanceof Error ? e.message : undefined });
    } finally {
      setBusy(null);
    }
  };

  const hasImages = Object.keys(input.images ?? {}).length > 0;

  const items: Array<{ format: ExportFormat; label: string; Icon: typeof FileText }> = [
    { format: "md", label: t("exportMarkdown"), Icon: FileText },
    { format: "docx", label: t("exportDocx"), Icon: FileType2 },
    { format: "pdf", label: t("exportPdf"), Icon: Printer },
    { format: "csv", label: t("exportCsv"), Icon: Table2 },
    { format: "json", label: t("exportJson"), Icon: Braces },
    ...(hasImages ? [{ format: "zip" as const, label: t("exportZip"), Icon: FileArchive }] : []),
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 rounded-full px-3 text-xs sm:text-sm"
          disabled={disabled}
        >
          {busy ? (
            <Loader2 className="size-3.5 animate-spin sm:size-4" />
          ) : (
            <FileDown className="size-3.5 sm:size-4" />
          )}
          <span className="hidden xs:inline">{t("exportButton")}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 rounded-2xl p-1.5">
        {items.map(({ format, label, Icon }, i) => (
          <div key={format}>
            {i === 3 && <DropdownMenuSeparator />}
            <DropdownMenuItem
              className="gap-2.5 rounded-xl px-3 py-2 text-sm"
              disabled={busy !== null}
              // The menu closes on select; progress shows on the trigger.
              onSelect={() => void run(format)}
            >
              <Icon className="size-4 text-muted-foreground" />
              <span dir="ltr">{label}</span>
            </DropdownMenuItem>
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
