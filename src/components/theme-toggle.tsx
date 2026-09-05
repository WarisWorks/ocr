import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/lib/theme";
import { useI18n } from "@/lib/i18n";

/**
 * The server can't know the visitor's theme, so it always renders light and
 * the blocking init script flips the html class before paint. Picking the
 * icon in JS from that state mismatches on hydration — so the icons are
 * swapped by CSS off the same html class instead, and the label is written
 * as a toggle so it stays true in both states.
 */
export function ThemeToggle() {
  const { toggleTheme } = useTheme();
  const { t } = useI18n();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label={t("cmdkToggleTheme")}
      title={t("cmdkToggleTheme")}
      className="size-9 rounded-full"
    >
      <Sun className="hidden size-4 dark:block" />
      <Moon className="size-4 dark:hidden" />
    </Button>
  );
}
