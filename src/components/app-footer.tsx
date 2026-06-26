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
  const { t } = useI18n();

  return (
    <footer className="mt-10 flex flex-col items-center gap-4 text-center text-xs text-muted-foreground">
      <div className="flex items-center gap-3">
        {SOCIAL_LINKS.map(({ href, labelKey, Icon }) => (
          <a
            key={href}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t(labelKey)}
            className="flex size-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <Icon className="size-4" />
          </a>
        ))}
      </div>
      <p>{t("footerText")}</p>
    </footer>
  );
}
