import { Link, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X, ScanText, History, Home, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import { CommandPalette, useCommandPalette } from "@/components/command-palette";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { to: "/" as const, labelKey: "navHome" as const, icon: Home },
  { to: "/history" as const, labelKey: "navHistory" as const, icon: History },
];

export function Navbar() {
  const { t } = useI18n();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const palette = useCommandPalette();

  return (
    <>
      <nav className="sticky top-0 z-50 w-full border-b border-border/70 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6">
          {/* Logo */}
          <Link to="/" className="group flex shrink-0 items-center gap-2.5">
            <span className="relative flex size-9 items-center justify-center rounded-2xl bg-gradient-to-br from-lapis via-lapis to-ember text-ivory shadow-sm transition-transform duration-300 group-hover:-rotate-6">
              <ScanText className="size-4.5" />
              <span className="absolute -end-0.5 -top-0.5 size-2 rounded-full bg-saffron ring-2 ring-background" />
            </span>
            <span className="text-base font-semibold tracking-tight sm:text-lg">
              UyghurAI <span className="text-muted-foreground">OCR</span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <div className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => {
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
                  )}
                >
                  <link.icon className="size-4" />
                  {t(link.labelKey)}
                </Link>
              );
            })}
          </div>

          {/* Right section */}
          <div className="flex items-center gap-1">
            {/* Fake search field on desktop, plain icon button on small screens. */}
            <button
              type="button"
              onClick={() => palette.setOpen(true)}
              className="hidden h-9 items-center gap-2 rounded-xl border border-border/80 bg-muted/40 px-3 text-xs text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground lg:flex"
            >
              <Search className="size-3.5" />
              <span>{t("cmdkButton")}</span>
              <kbd
                dir="ltr"
                className="ms-2 rounded-md border border-border bg-background px-1.5 py-0.5 font-sans text-[10px] font-medium"
              >
                ⌘K
              </kbd>
            </button>
            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-xl lg:hidden"
              onClick={() => palette.setOpen(true)}
              aria-label={t("cmdkButton")}
            >
              <Search className="size-4" />
            </Button>

            <div className="hidden sm:flex sm:items-center sm:gap-1">
              <ThemeToggle />
              <LanguageSwitcher />
            </div>

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-xl md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? t("navCloseMenu") : t("navOpenMenu")}
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="border-t border-border bg-background/95 backdrop-blur-xl md:hidden">
            <div className="mx-auto max-w-6xl px-4 py-3">
              <div className="flex flex-col gap-1">
                {NAV_LINKS.map((link) => {
                  const isActive = location.pathname === link.to;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-accent text-accent-foreground"
                          : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
                      )}
                    >
                      <link.icon className="size-5" />
                      {t(link.labelKey)}
                    </Link>
                  );
                })}
              </div>

              {/* Mobile theme and language */}
              <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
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
