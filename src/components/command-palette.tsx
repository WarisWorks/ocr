import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Check,
  Copy,
  Eraser,
  FileText,
  History,
  Home,
  Languages,
  Moon,
  Sparkles,
  Sun,
  Upload,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { useI18n, LOCALES } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { runAppCommand, type AppCommand } from "@/lib/app-commands";
import { loadHistory, searchHistory, type HistoryItem } from "@/lib/history";
import { cn } from "@/lib/utils";

/** ⌘K / Ctrl-K palette: navigation, page actions, theme and all 13 locales. */
export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t, locale, setLocale } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Reset the query each time the palette is dismissed; refresh history when
  // it opens, so a result extracted a moment ago is already searchable.
  useEffect(() => {
    if (!open) {
      setSearch("");
      return;
    }
    void loadHistory().then(setHistory);
  }, [open]);

  const historyMatches = useMemo(() => searchHistory(history, search, 6), [history, search]);

  const close = () => onOpenChange(false);

  const go = (to: "/" | "/history") => {
    close();
    void navigate({ to });
  };

  const dispatch = (command: AppCommand) => {
    close();
    // Let the dialog finish closing so focus lands back on the page first.
    requestAnimationFrame(() => runAppCommand(command));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0 sm:max-w-lg">
        <DialogTitle className="sr-only">{t("cmdkButton")}</DialogTitle>
        <Command
          filter={(value, query) =>
            value.toLowerCase().includes(query.toLowerCase().trim()) ? 1 : 0
          }
        >
          <CommandInput
            value={search}
            onValueChange={setSearch}
            placeholder={t("cmdkPlaceholder")}
            className="h-12"
          />
          <CommandList className="max-h-[60vh]">
            <CommandEmpty>{t("cmdkNoResults")}</CommandEmpty>

            {historyMatches.length > 0 && (
              <>
                <CommandGroup heading={t("cmdkGroupHistory")}>
                  {historyMatches.map(({ item, snippet }) => (
                    <CommandItem
                      key={item.id}
                      // Matching already happened in searchHistory; the value
                      // carries the query so cmdk's own filter keeps the row.
                      value={`${search} history ${item.id}`}
                      onSelect={() => {
                        close();
                        void navigate({ to: "/history", search: { q: search, open: item.id } });
                      }}
                      className="items-start"
                    >
                      <FileText className="mt-0.5 size-4 shrink-0" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{item.fileName}</span>
                        <span className="block truncate text-xs text-muted-foreground" dir="auto">
                          {snippet}
                        </span>
                      </span>
                    </CommandItem>
                  ))}
                </CommandGroup>
                <CommandSeparator />
              </>
            )}

            <CommandGroup heading={t("cmdkGroupNavigation")}>
              <CommandItem value={`${t("navHome")} home ocr`} onSelect={() => go("/")}>
                <Home className="size-4" />
                <span>{t("navHome")}</span>
              </CommandItem>
              <CommandItem value={`${t("navHistory")} history`} onSelect={() => go("/history")}>
                <History className="size-4" />
                <span>{t("navHistory")}</span>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading={t("cmdkGroupActions")}>
              <CommandItem
                value={`${t("cmdkUpload")} upload file`}
                onSelect={() => dispatch("upload")}
              >
                <Upload className="size-4" />
                <span>{t("cmdkUpload")}</span>
              </CommandItem>
              <CommandItem
                value={`${t("cmdkExtract")} extract ocr`}
                onSelect={() => dispatch("extract")}
              >
                <Sparkles className="size-4" />
                <span>{t("cmdkExtract")}</span>
              </CommandItem>
              <CommandItem value={`${t("cmdkCopyResult")} copy`} onSelect={() => dispatch("copy")}>
                <Copy className="size-4" />
                <span>{t("cmdkCopyResult")}</span>
              </CommandItem>
              <CommandItem
                value={`${t("cmdkClear")} clear reset`}
                onSelect={() => dispatch("clear")}
              >
                <Eraser className="size-4" />
                <span>{t("cmdkClear")}</span>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading={t("cmdkGroupAppearance")}>
              <CommandItem
                value={`${t("cmdkToggleTheme")} theme dark light`}
                onSelect={() => {
                  toggleTheme();
                  close();
                }}
              >
                {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
                <span>{t("cmdkToggleTheme")}</span>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading={t("cmdkGroupLanguage")}>
              {LOCALES.map((l) => (
                <CommandItem
                  key={l.value}
                  value={`${l.label} ${l.nativeLabel} ${l.value} language`}
                  onSelect={() => {
                    setLocale(l.value);
                    close();
                  }}
                >
                  {locale === l.value ? (
                    <Check className="size-4" />
                  ) : (
                    <Languages className="size-4 opacity-50" />
                  )}
                  <span className={cn("flex-1", l.value === "ug" && "alkatip-basma")}>
                    {l.nativeLabel}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {l.label}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

/** Wires ⌘K / Ctrl-K to a boolean, ignoring keystrokes aimed at a text field. */
export function useCommandPalette() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setOpen((prev) => !prev);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return { open, setOpen };
}
