/**
 * Installable-app support: service worker registration and files shared into
 * the app from another app (Web Share Target, see public/sw.js).
 */

export const SHARE_CACHE = "aiocr-share";

/**
 * Register /sw.js in production builds, on the real site only — not inside an
 * editor preview iframe, where a cached shell would hide new code.
 */
export function registerServiceWorker(): void {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  if (!import.meta.env.PROD) return;
  if (window.self !== window.top) return;
  if (/lovable/i.test(window.location.hostname)) return;
  const register = () => {
    navigator.serviceWorker.register("/sw.js").catch((error) => {
      console.warn("[pwa] service worker registration failed", error);
    });
  };
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
}

/** Turn the parked responses back into Files. Exported for tests. */
export async function responsesToFiles(responses: Response[]): Promise<File[]> {
  const files: File[] = [];
  for (const [i, response] of responses.entries()) {
    const encoded = response.headers.get("X-File-Name");
    let name = `shared-${i + 1}`;
    if (encoded) {
      try {
        name = decodeURIComponent(encoded);
      } catch {
        /* keep the fallback name */
      }
    }
    const type = response.headers.get("Content-Type") ?? "";
    files.push(new File([await response.blob()], name, { type }));
  }
  return files;
}

/**
 * Files the service worker received from a share, in the order shared. The
 * parked copies are removed, so a reload does not add them twice.
 */
export async function takeSharedFiles(): Promise<File[]> {
  if (typeof caches === "undefined") return [];
  const cache = await caches.open(SHARE_CACHE);
  const keys = [...(await cache.keys())].sort((a, b) => sharedIndex(a.url) - sharedIndex(b.url));
  const responses: Response[] = [];
  for (const key of keys) {
    const response = await cache.match(key);
    if (response) responses.push(response);
  }
  const files = await responsesToFiles(responses);
  await Promise.all(keys.map((key) => cache.delete(key)));
  return files;
}

function sharedIndex(url: string): number {
  return Number(new URL(url).pathname.split("/").pop()) || 0;
}
