/*
 * UyghurAI OCR service worker: offline use, faster repeat visits, and the
 * "share to app" target. Plain JS, served as-is from /sw.js.
 *
 * - Pages: network first, so a deploy is visible immediately; the last copy
 *   (or the home page) is shown offline.
 * - Hashed build assets (/assets/*) and pinned CDN files (the OCR engine core
 *   and the smart-search runtime, versioned in their URL): cache first.
 * - /lexicon/*: stale-while-revalidate.
 * - /api/*: never cached — results are user content.
 * - POST /share-target: files shared from another app are parked in Cache
 *   Storage and the page picks them up from /?shared=N.
 *
 * Bump VERSION when this file's caching rules change.
 */

const VERSION = "v1";
const PAGES = `aiocr-pages-${VERSION}`;
const ASSETS = `aiocr-assets-${VERSION}`;
const SHARE = "aiocr-share";
const KEEP = new Set([PAGES, ASSETS, SHARE]);
const MAX_PAGES = 30;
const MAX_ASSETS = 300;

// CDN files whose URL pins an exact version are immutable.
const PINNED_CDN = /^https:\/\/cdn\.jsdelivr\.net\/npm\/[^/]+@\d+\.\d+\.\d+/;

// Only the shared animation assets belong in the cache. iOS chooses one startup image.
const launchFiles = [
  "/idirak-launch/launch-field.svg",
  "/idirak-launch/launch-ring.svg",
  "/idirak-launch/mark.png",
].map(path => new URL(path, self.location.origin).href);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(ASSETS).then(store => Promise.allSettled(
      launchFiles.map(url => store.add(new Request(url, { cache: "reload" })))
    )).catch(() => undefined)
  );
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => cache.add(new Request("/", { cache: "reload" })))
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            // transformers.js keeps its own model cache; leave other owners alone.
            .filter((key) => key.startsWith("aiocr-") && !KEEP.has(key))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (const key of keys.slice(0, Math.max(0, keys.length - max))) await cache.delete(key);
}

async function cacheFirst(request) {
  const cache = await caches.open(ASSETS);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) {
    await cache.put(request, response.clone());
    void trim(ASSETS, MAX_ASSETS);
  }
  return response;
}

async function staleWhileRevalidate(request, event) {
  const cache = await caches.open(ASSETS);
  const hit = await cache.match(request);
  const refresh = fetch(request).then((response) => {
    if (response.ok) void cache.put(request, response.clone());
    return response;
  });
  if (hit) {
    event.waitUntil(refresh.catch(() => undefined));
    return hit;
  }
  return refresh;
}

async function networkFirstPage(request) {
  const cache = await caches.open(PAGES);
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      await cache.put(request, response.clone());
      void trim(PAGES, MAX_PAGES);
    }
    return response;
  } catch (error) {
    const hit = (await cache.match(request, { ignoreSearch: true })) ?? (await cache.match("/"));
    if (hit) return hit;
    throw error;
  }
}

async function receiveShare(request) {
  let count = 0;
  try {
    const form = await request.formData();
    const cache = await caches.open(SHARE);
    for (const key of await cache.keys()) await cache.delete(key);
    const files = form.getAll("files").filter((f) => typeof f === "object" && f && f.size > 0);
    for (const file of files.slice(0, 20)) {
      await cache.put(
        `/__shared/${count}`,
        new Response(file, {
          headers: {
            "Content-Type": file.type || "application/octet-stream",
            "X-File-Name": encodeURIComponent(file.name || `shared-${count + 1}`),
          },
        }),
      );
      count++;
    }
  } catch {
    count = 0;
  }
  return Response.redirect(`/?shared=${count}`, 303);
}

self.addEventListener("fetch", (event) => {
  if (event.request.method === "GET" && launchFiles.includes(event.request.url)) {
    event.respondWith(
      caches.open(ASSETS).then(store => store.match(event.request))
        .catch(() => undefined).then(hit => hit || fetch(event.request))
    );
    return;
  }

  const { request } = event;
  const url = new URL(request.url);

  if (
    request.method === "POST" &&
    url.origin === self.location.origin &&
    url.pathname === "/share-target"
  ) {
    event.respondWith(receiveShare(request));
    return;
  }
  if (request.method !== "GET") return;

  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/__shared/")) return;
    if (url.pathname.startsWith("/assets/")) {
      event.respondWith(cacheFirst(request));
      return;
    }
    if (url.pathname.startsWith("/lexicon/")) {
      event.respondWith(staleWhileRevalidate(request, event));
      return;
    }
    if (request.mode === "navigate") {
      event.respondWith(networkFirstPage(request));
    }
    return;
  }

  if (PINNED_CDN.test(request.url)) event.respondWith(cacheFirst(request));
});
