import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageList, LanguageSwitcher } from "@/components/language-switcher";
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
  const closeMenu = () => setMobileMenuOpen(false);

  // Close on navigation, including back/forward.
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // While the menu is open: the page behind must not scroll, Escape closes it,
  // and widening the window past the breakpoint (rotation) closes it too.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    const wide = window.matchMedia("(min-width: 768px)");
    const onWide = () => wide.matches && setMobileMenuOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [mobileMenuOpen]);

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
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
          </div>
        </div>
      </nav>

      {/* Mobile menu — a sheet under the bar that fills the screen and
          scrolls on its own, so the page behind stays put. Outside <nav>:
          the bar's backdrop-filter would make it the sheet's containing block. */}
      {mobileMenuOpen && (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto overscroll-contain border-t border-foreground/15 bg-background md:hidden"
        >
          <div className="mx-auto max-w-7xl px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4">
            <div className="flex flex-col">
              {NAV_LINKS.map((link) => {
                const isActive = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={closeMenu}
                    aria-current={isActive ? "page" : undefined}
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

            <div className="mt-4 border-t border-foreground/15 pt-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  {t("uiLanguageLabel")}
                </span>
                <ThemeToggle />
              </div>
              <LanguageList onSelect={closeMenu} />
            </div>
          </div>
        </div>
      )}

      <CommandPalette open={palette.open} onOpenChange={palette.setOpen} />
    </>
  );
}
