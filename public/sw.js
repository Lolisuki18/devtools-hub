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

// Build assets a page needs, found in its HTML as `/_next/static/...` (script tags) or `static/chunks/...` (the payload).
const ASSET_PATTERN = /static\/(?:chunks|css|media)\/[A-Za-z0-9_.~%-]+\.(?:js|css|woff2?)/g;

// Without these a page that was cached as HTML but never opened would show up offline yet never hydrate.
async function warmAssets(html, alreadyRequested) {
  const assets = await caches.open(STATIC_CACHE);
  const urls = [...new Set((html.match(ASSET_PATTERN) || []).map((m) => `/_next/${m}`))].filter((u) => !alreadyRequested.has(u));
  urls.forEach((u) => alreadyRequested.add(u));
  for (const u of urls) {
    try {
      if (await assets.match(u)) continue;
      const response = await fetch(u);
      if (response.ok) await assets.put(u, response);
    } catch {
      // one missing file must not stop the rest
    }
  }
}

// The page asks the worker to warm the cache with every tool route so the whole app works offline.
self.addEventListener("message", (event) => {
  if (!event.data || event.data.type !== "PRECACHE" || !Array.isArray(event.data.urls)) return;
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PAGE_CACHE);
      const requested = new Set();
      // One request at a time: asking for everything at once starved the page itself, and a first click took seconds.
      for (const u of event.data.urls) {
        try {
          let response = await cache.match(u);
          if (!response) {
            response = await fetch(u);
            if (!response.ok) continue;
            await cache.put(u, response.clone());
          }
          await warmAssets(await response.text(), requested);
        } catch {
          // one missing page must not stop the rest
        }
      }
    })()
  );
});
