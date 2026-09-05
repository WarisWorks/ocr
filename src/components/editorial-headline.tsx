import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * The hero headline, with a miniature "scan" chip set inline in the type —
 * the editorial signature of the page.
 *
 * Placement adapts to the script: languages that use spaces get the chip
 * after the opening word, the way a magazine would break the line. CJK
 * titles have no word boundaries to break on, so the chip leads instead.
 */
export function EditorialHeadline({ className }: { className?: string }) {
  const { t } = useI18n();
  const title = t("title");
  const words = title.split(" ").filter(Boolean);
  const breaksOnSpaces = words.length >= 3;

  const chip = (
    <span
      aria-hidden
      className="specimen mx-[0.14em] h-[0.66em] w-[1.3em] rounded-[0.1em] align-middle"
    />
  );

  return (
    <h1 className={cn("display-xl text-balance", className)}>
      {breaksOnSpaces ? (
        <>
          {words[0]} {chip} {words.slice(1).join(" ")}
        </>
      ) : (
        <>
          {chip} {title}
        </>
      )}
    </h1>
  );
}
