import { Link, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import { CommandPalette, useCommandPalette } from "@/components/command-palette";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { to: "/" as const, labelKey: "navHome" as const },
  { to: "/history" as const, labelKey: "navHistory" as const },
  { to: "/library" as const, labelKey: "navLibrary" as const },
];

export function Navbar() {
  const { t } = useI18n();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const palette = useCommandPalette();

  return (
    <>
      <nav className="sticky top-0 z-50 w-full border-b border-foreground/15 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-5 sm:px-8">
          {/* Wordmark — set in the display face, with the scan chip as the mark. */}
          <Link to="/" className="group flex shrink-0 items-center gap-2.5">
            <span className="specimen size-7 rounded-[8px]" aria-hidden />
            <span className="display text-lg tracking-tight sm:text-xl">
              UyghurAI<span className="text-muted-foreground">/OCR</span>
            </span>
          </Link>

          {/* Desktop navigation — small caps, underline on the active route. */}
          <div className="hidden items-center gap-7 md:flex">
            {NAV_LINKS.map((link) => {
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={cn(
                    "relative py-1 text-xs font-semibold uppercase tracking-[0.16em] transition-colors",
                    isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t(link.labelKey)}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-px h-0.5 bg-ember dark:bg-saffron" />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => palette.setOpen(true)}
              className="hidden h-9 items-center gap-2 rounded-full border border-foreground/20 px-3.5 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground lg:flex"
            >
              <Search className="size-3.5" />
              <span>{t("cmdkButton")}</span>
              <kbd
                dir="ltr"
                className="ms-1.5 rounded border border-foreground/20 px-1.5 py-0.5 font-sans text-[10px] font-semibold"
              >
                ⌘K
              </kbd>
            </button>
            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-full lg:hidden"
              onClick={() => palette.setOpen(true)}
              aria-label={t("cmdkButton")}
            >
              <Search className="size-4" />
            </Button>

            <div className="hidden sm:flex sm:items-center sm:gap-1">
              <ThemeToggle />
              <LanguageSwitcher />
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-full md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? t("navCloseMenu") : t("navOpenMenu")}
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile menu — oversized type, matching the rest of the page. */}
        {mobileMenuOpen && (
          <div className="border-t border-foreground/15 bg-background md:hidden">
            <div className="mx-auto max-w-7xl px-5 py-4">
              <div className="flex flex-col">
                {NAV_LINKS.map((link) => {
                  const isActive = location.pathname === link.to;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "display border-b border-foreground/10 py-4 text-2xl transition-colors last:border-b-0",
                        isActive ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {t(link.labelKey)}
                    </Link>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-foreground/15 pt-4">
                <ThemeToggle />
                <LanguageSwitcher />
              </div>
            </div>
          </div>
        )}
      </nav>

      <CommandPalette open={palette.open} onOpenChange={palette.setOpen} />
    </>
  );
}
