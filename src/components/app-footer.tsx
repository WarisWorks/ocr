import { Instagram, Twitter, Youtube, Globe, Coffee } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const SOCIAL_LINKS = [
  { href: "https://instagram.com/uyghurai", labelKey: "socialInstagram", Icon: Instagram },
  { href: "https://x.com/uyghurai", labelKey: "socialTwitter", Icon: Twitter },
  { href: "https://youtube.com/@UyghurAI", labelKey: "socialYoutube", Icon: Youtube },
  { href: "https://idirak.com", labelKey: "socialWebsite", Icon: Globe },
  { href: "https://ko-fi.com/uyghurAI", labelKey: "socialKofi", Icon: Coffee },
] as const;

export function AppFooter() {
  const { t, locale } = useI18n();

  return (
    <footer className="mt-20 border-t-2 border-foreground pt-8 sm:mt-32">
      {/* Oversized wordmark as the sign-off. */}
      <p className="display text-[13vw] leading-[0.8] text-foreground/10 sm:text-[9vw]" aria-hidden>
        UyghurAI OCR
      </p>

      <div className="mt-8 flex flex-col-reverse items-center justify-between gap-5 sm:flex-row">
        <p className="eyebrow">{t("footerText")}</p>
        <div className="flex items-center gap-1">
          {SOCIAL_LINKS.map(({ href, labelKey, Icon }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t(labelKey)}
              className="flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground hover:text-background"
            >
              <Icon size={18} strokeWidth={1.75} />
            </a>
          ))}
        </div>
      </div>

      <nav aria-label="Idirak network" className="mt-6 flex flex-wrap items-center gap-3 text-sm">
        <strong lang="ug" dir="rtl">ئىدراك تورى</strong>
        <a href="https://www.idirak.com/">Idirak</a>
        <a href={locale === "en" ? "https://www.idirak.com/en/projects" : "https://www.idirak.com/projects"}>
          Projects
        </a>
        <a href="https://lughet.idirak.com/">Lughet</a>
        <a href="https://ogen.idirak.com/">Ogen</a>
        <a href="https://elipbe.idirak.com/">Elipbe</a>
        <a href="https://bilik.idirak.com/">Bilik</a>
      </nav>
    </footer>
  );
}
