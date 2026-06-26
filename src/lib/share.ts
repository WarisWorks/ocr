export type ShareTarget = "whatsapp" | "telegram" | "twitter" | "facebook" | "email";

const MAX_SHARE_LENGTH = 1800;

function clip(text: string): string {
  return text.length > MAX_SHARE_LENGTH ? `${text.slice(0, MAX_SHARE_LENGTH)}…` : text;
}

export function buildShareUrl(target: ShareTarget, text: string, title?: string): string {
  const body = clip(text);
  switch (target) {
    case "whatsapp":
      return `https://wa.me/?text=${encodeURIComponent(body)}`;
    case "telegram":
      return `https://t.me/share/url?url=&text=${encodeURIComponent(body)}`;
    case "twitter":
      return `https://twitter.com/intent/tweet?text=${encodeURIComponent(body)}`;
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?u=&quote=${encodeURIComponent(body)}`;
    case "email":
      return `mailto:?subject=${encodeURIComponent(title ?? "OCR result")}&body=${encodeURIComponent(body)}`;
  }
}

export function canUseNativeShare(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.share === "function";
}

export async function shareNative(text: string, title?: string): Promise<boolean> {
  if (!canUseNativeShare()) return false;
  try {
    await navigator.share({ text, title });
    return true;
  } catch {
    return false;
  }
}
