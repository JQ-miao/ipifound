/* Permanent cache for static assets (images, fonts, videos, hashed Next.js bundles).
 * HTML pages and RSC payloads are intentionally not intercepted so deployments take effect immediately.
 */

const CACHE_PREFIX = "ipifound-static-";
const CACHE_NAME = "ipifound-static-v1";

const PERMANENT_PREFIXES = [
  "/optimized/",
  "/_next/static/",
  "/fonts/",
  "/videos/",
  "/design/",
  "/figma/",
];

const PERMANENT_EXT_RE = /\.(?:webp|svg|png|jpe?g|woff2?|mp4|ico)$/i;

const inFlightWarmups = new Map();

function getRelativePath(pathname, scopePathname) {
  const normalizedScope = scopePathname.endsWith("/")
    ? scopePathname.slice(0, -1)
    : scopePathname;
  if (normalizedScope && pathname.startsWith(normalizedScope + "/")) {
    return pathname.slice(normalizedScope.length);
  }
  return pathname;
}

function isPermanentAsset(relPath) {
  if (!relPath || relPath === "/sw.js" || /\.(?:html?|txt)$/i.test(relPath)) {
    return false;
  }
  for (const prefix of PERMANENT_PREFIXES) {
    if (relPath.startsWith(prefix)) return true;
  }
  return PERMANENT_EXT_RE.test(relPath);
}

function isCacheableResponse(response, relPath) {
  if (!response || !response.ok || response.status !== 200) return false;
  if (response.type !== "basic" && response.type !== "default") return false;
  const contentType = (response.headers.get("content-type") || "").toLowerCase();
  // Guard against CloudBase / static host returning 200 OK with 404.html for missing files.
  if (contentType.includes("text/html")) return false;
  if (relPath.toLowerCase().endsWith(".mp4")) {
    return contentType.includes("video/") || contentType.includes("application/octet-stream");
  }
  return true;
}

function parseRangeHeader(rangeHeader, totalSize) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec((rangeHeader || "").trim());
  if (!match) return null;
  const [, startStr, endStr] = match;
  let start;
  let end;
  if (startStr === "" && endStr === "") return null;
  if (startStr === "") {
    const suffix = Number.parseInt(endStr, 10);
    if (!Number.isFinite(suffix) || suffix <= 0) return null;
    start = Math.max(0, totalSize - suffix);
    end = totalSize - 1;
  } else {
    start = Number.parseInt(startStr, 10);
    end = endStr === "" ? totalSize - 1 : Number.parseInt(endStr, 10);
  }
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    end < start ||
    start >= totalSize
  ) {
    return null;
  }
  return { start, end: Math.min(end, totalSize - 1) };
}

async function createRangeResponse(cachedResponse, rangeHeader) {
  const buffer = await cachedResponse.arrayBuffer();
  const totalSize = buffer.byteLength;
  const range = parseRangeHeader(rangeHeader, totalSize);
  if (!range) {
    return new Response(null, {
      status: 416,
      statusText: "Range Not Satisfiable",
      headers: { "Content-Range": `bytes */${totalSize}` },
    });
  }
  const { start, end } = range;
  const chunk = buffer.slice(start, end + 1);
  const headers = new Headers(cachedResponse.headers);
  headers.set("Content-Range", `bytes ${start}-${end}/${totalSize}`);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Content-Length", String(chunk.byteLength));
  return new Response(chunk, {
    status: 206,
    statusText: "Partial Content",
    headers,
  });
}

function warmFullAsset(cacheKey, relPath) {
  if (inFlightWarmups.has(cacheKey)) return inFlightWarmups.get(cacheKey);
  const promise = (async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      const existing = await cache.match(cacheKey);
      if (existing) return;
      const response = await fetch(new Request(cacheKey, { method: "GET" }));
      if (isCacheableResponse(response, relPath)) {
        await cache.put(cacheKey, response);
      }
    } catch {
      // Ignore background warmup failures; next request will retry.
    } finally {
      inFlightWarmups.delete(cacheKey);
    }
  })();
  inFlightWarmups.set(cacheKey, promise);
  return promise;
}

if (typeof self !== "undefined" && typeof self.addEventListener === "function") {
  self.addEventListener("install", (event) => {
    event.waitUntil(self.skipWaiting());
  });

  self.addEventListener("activate", (event) => {
    event.waitUntil(
      (async () => {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        );
        await self.clients.claim();
      })()
    );
  });

  self.addEventListener("fetch", (event) => {
    const { request } = event;
    if (request.method !== "GET" || request.mode === "navigate") return;

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    const scopePathname = new URL(self.registration.scope).pathname;
    const relPath = getRelativePath(url.pathname, scopePathname);
    if (!isPermanentAsset(relPath)) return;

    const cacheKey = url.href;
    const rangeHeader = request.headers.get("range");

    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(cacheKey);
        if (cached) {
          return rangeHeader ? createRangeResponse(cached, rangeHeader) : cached;
        }

        if (rangeHeader) {
          // Stream immediately for faststart playback and cache full 200 copy in background.
          event.waitUntil(warmFullAsset(cacheKey, relPath));
          return fetch(request);
        }

        const networkResponse = await fetch(request);
        if (isCacheableResponse(networkResponse, relPath)) {
          event.waitUntil(cache.put(cacheKey, networkResponse.clone()));
        }
        return networkResponse;
      })()
    );
  });
}
