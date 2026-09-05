import { useState } from "react";
import { Check, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useI18n, LOCALES, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageSwitcher() {
  const { locale, setLocale, meta, t } = useI18n();
  const [open, setOpen] = useState(false);

  const choose = (next: Locale) => {
    setLocale(next);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          role="combobox"
          aria-expanded={open}
          aria-label={t("uiLanguageLabel")}
          className="h-9 gap-1.5 rounded-xl px-2.5 text-xs font-medium"
        >
          <Globe className="size-3.5" />
          <span className="max-w-[9ch] truncate">{meta.nativeLabel}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-60 p-0">
        <Command
          filter={(value, search) =>
            value.toLowerCase().includes(search.toLowerCase().trim()) ? 1 : 0
          }
        >
          <CommandInput placeholder={t("languageSearchPlaceholder")} className="h-10" />
          <CommandList>
            <CommandEmpty>{t("languageNoResults")}</CommandEmpty>
            <CommandGroup>
              {LOCALES.map((l) => (
                <CommandItem
                  key={l.value}
                  // Both names are searchable: "Japanese" and "日本語".
                  value={`${l.label} ${l.nativeLabel} ${l.value}`}
                  onSelect={() => choose(l.value)}
                  className="gap-2"
                >
                  <Check
                    className={cn(
                      "size-3.5 shrink-0",
                      locale === l.value ? "opacity-100" : "opacity-0",
                    )}
                  />
                  <span className={cn("flex-1 truncate", l.value === "ug" && "alkatip-basma")}>
                    {l.nativeLabel}
                  </span>
                  <span className="shrink-0 text-[10px] uppercase tracking-wider text-muted-foreground">
                    {l.value}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
