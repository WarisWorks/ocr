import { LOCALES } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Endless ticker of every interface language, written in its own script.
 * The track holds the list twice so the -50% translation loops seamlessly.
 */
export function LanguageMarquee() {
  const run = [...LOCALES, ...LOCALES];

  return (
    <div className="marquee-mask select-none overflow-hidden border-y border-border py-4">
      <div className="marquee gap-8 sm:gap-12">
        {run.map((locale, index) => (
          <span
            key={`${locale.value}-${index}`}
            className="flex shrink-0 items-center gap-8 sm:gap-12"
            aria-hidden={index >= LOCALES.length}
          >
            <span
              className={cn(
                "display text-2xl text-foreground/70 sm:text-3xl",
                locale.value === "ug" && "alkatip-basma",
              )}
            >
              {locale.nativeLabel}
            </span>
            <span className="size-1.5 rounded-full bg-saffron" />
          </span>
        ))}
      </div>
    </div>
  );
}
