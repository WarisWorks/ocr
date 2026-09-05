import type { MouseEvent } from "react";
import { Share2, MessageCircle, Send, Twitter, Facebook, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { buildShareUrl, canUseNativeShare, shareNative, type ShareTarget } from "@/lib/share";
import { useI18n } from "@/lib/i18n";

const TARGETS: Array<{
  target: ShareTarget;
  labelKey: "shareWhatsApp" | "shareTelegram" | "shareTwitter" | "shareFacebook" | "shareEmail";
  Icon: typeof MessageCircle;
}> = [
  { target: "whatsapp", labelKey: "shareWhatsApp", Icon: MessageCircle },
  { target: "telegram", labelKey: "shareTelegram", Icon: Send },
  { target: "twitter", labelKey: "shareTwitter", Icon: Twitter },
  { target: "facebook", labelKey: "shareFacebook", Icon: Facebook },
  { target: "email", labelKey: "shareEmail", Icon: Mail },
];

type Props = {
  text: string;
  title?: string;
  disabled?: boolean;
};

export function ShareMenu({ text, title, disabled }: Props) {
  const { t } = useI18n();

  const onTriggerClick = async (e: MouseEvent) => {
    if (canUseNativeShare()) {
      e.preventDefault();
      await shareNative(text, title);
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 rounded-full px-3"
          disabled={disabled || !text}
          onClick={onTriggerClick}
        >
          <Share2 className="size-4" />
          {t("shareButton")}
        </Button>
      </PopoverTrigger>
      {!canUseNativeShare() && (
        <PopoverContent className="w-56 p-2">
          <p className="mb-2 px-2 text-xs font-medium text-muted-foreground">{t("shareVia")}</p>
          <div className="flex flex-col gap-1">
            {TARGETS.map(({ target, labelKey, Icon }) => (
              <a
                key={target}
                href={buildShareUrl(target, text, title)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-accent"
              >
                <Icon className="size-4" />
                {t(labelKey)}
              </a>
            ))}
          </div>
        </PopoverContent>
      )}
    </Popover>
  );
}
