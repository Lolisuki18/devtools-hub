/* Verdbench service worker — makes the app usable offline. Plain JS, no build step. */
const VERSION = "v2";
const OFFLINE_URL = "/offline.html"; // shown when a page was never cached and there is no network
const STATIC_CACHE = `verdbench-static-${VERSION}`; // hashed build assets: cache-first
const PAGE_CACHE = `verdbench-pages-${VERSION}`; // HTML pages: network-first, cache fallback
const ALL_CACHES = [STATIC_CACHE, PAGE_CACHE];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      try {
        await (await caches.open(PAGE_CACHE)).add(OFFLINE_URL);
      } catch {
        // installing without the offline page is fine; navigation just falls back to the browser error
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => (k.startsWith("verdbench-") || k.startsWith("devforge-")) && !ALL_CACHES.includes(k)).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/vendor/") ||
    url.pathname.startsWith("/workers/") ||
    /\.(?:woff2?|ttf|otf|svg|png|jpg|jpeg|webp|avif|ico|wasm)$/.test(url.pathname)
  );
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

async function networkFirstPage(request) {
  const cache = await caches.open(PAGE_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (err) {
    const hit = (await cache.match(request)) || (await cache.match("/")) || (await cache.match(OFFLINE_URL));
    if (hit) return hit;
    throw err;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // never touch cross-origin (CDN models, analytics...)
  if (url.pathname === "/sw.js") return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request));
  } else if (isStaticAsset(url)) {
    event.respondWith(cacheFirst(request));
  }
});

// The page asks the worker to warm the cache with every tool route so the whole app works offline.
self.addEventListener("message", (event) => {
  if (!event.data || event.data.type !== "PRECACHE" || !Array.isArray(event.data.urls)) return;
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PAGE_CACHE);
      await Promise.allSettled(
        event.data.urls.map(async (u) => {
          if (await cache.match(u)) return;
          const response = await fetch(u);
          if (response.ok) await cache.put(u, response);
        })
      );
    })()
  );
});
