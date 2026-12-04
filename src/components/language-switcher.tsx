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

/** Touch screens: opening the list should not pop up the keyboard. */
function isCoarsePointer() {
  return typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
}

export function LanguageSwitcher({ onSelect }: { onSelect?: (locale: Locale) => void } = {}) {
  const { locale, setLocale, meta, t } = useI18n();
  const [open, setOpen] = useState(false);

  const choose = (next: Locale) => {
    setLocale(next);
    setOpen(false);
    onSelect?.(next);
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
      <PopoverContent
        align="end"
        className="w-60 p-0"
        onOpenAutoFocus={(event) => {
          if (isCoarsePointer()) event.preventDefault();
        }}
      >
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

/**
 * Every language as a plain list, for the mobile menu: one tap chooses, with
 * no popover to position and no search box to summon the keyboard.
 */
export function LanguageList({ onSelect }: { onSelect?: (locale: Locale) => void }) {
  const { locale, setLocale, t } = useI18n();

  return (
    <div role="radiogroup" aria-label={t("uiLanguageLabel")} className="grid grid-cols-2 gap-1.5">
      {LOCALES.map((l) => {
        const active = locale === l.value;
        return (
          <button
            key={l.value}
            type="button"
            role="radio"
            aria-checked={active}
            lang={l.value}
            onClick={() => {
              setLocale(l.value);
              onSelect?.(l.value);
            }}
            className={cn(
              "flex min-h-11 items-center gap-2 rounded-xl border px-3 text-start text-sm transition-colors",
              active
                ? "border-foreground/40 bg-foreground/10 text-foreground"
                : "border-foreground/10 text-muted-foreground hover:border-foreground/30 hover:text-foreground",
            )}
          >
            <Check className={cn("size-3.5 shrink-0", active ? "opacity-100" : "opacity-0")} />
            <span className={cn("flex-1 truncate", l.value === "ug" && "alkatip-basma")}>
              {l.nativeLabel}
            </span>
            <span className="shrink-0 text-[10px] uppercase tracking-wider text-muted-foreground">
              {l.value}
            </span>
          </button>
        );
      })}
    </div>
  );
}
