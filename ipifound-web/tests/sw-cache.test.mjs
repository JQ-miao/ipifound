import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

const root = new URL("..", import.meta.url).pathname;

function loadSwHelpers() {
  const code = readFileSync(join(root, "public/sw.js"), "utf8");
  const context = {
    Response,
    Headers,
    Request,
    URL,
    Map,
    Promise,
    Number,
    Math,
    String,
  };
  vm.createContext(context);
  vm.runInContext(
    `${code}\n;globalThis.__sw = { getRelativePath, isPermanentAsset, isCacheableResponse, parseRangeHeader, createRangeResponse };`,
    context
  );
  return context.__sw;
}

test("matches all permanent static asset paths and extensions under root and subpath scopes", () => {
  const sw = loadSwHelpers();

  const shouldCache = [
    "/optimized/540b25c99c087ab7a1bf.webp",
    "/_next/static/chunks/main-e8f86f6fe24b5741.js",
    "/_next/static/css/fa3c5b1e7502de3f.css",
    "/fonts/hand.woff2",
    "/videos/hero.mp4",
    "/videos/hero-poster.jpg",
    "/design/text/subtitle-advantage.svg",
    "/figma/zodiacs/rat.png",
    "/icon.svg",
    "/favicon.ico",
  ];

  for (const path of shouldCache) {
    assert.equal(sw.isPermanentAsset(sw.getRelativePath(path, "/")), true, `root should cache ${path}`);
    assert.equal(
      sw.isPermanentAsset(sw.getRelativePath(`/ipifound${path}`, "/ipifound/")),
      true,
      `subpath should cache ${path}`
    );
  }

  const shouldSkip = [
    "/",
    "/index.html",
    "/service/",
    "/projects/kugou-tom/",
    "/__next._full.txt",
    "/sw.js",
    "/404.html",
  ];

  for (const path of shouldSkip) {
    assert.equal(sw.isPermanentAsset(sw.getRelativePath(path, "/")), false, `should skip ${path}`);
  }
});

test("refuses to cache CloudBase 200 OK HTML fallback or partial responses", () => {
  const sw = loadSwHelpers();

  const htmlFallback = new Response("<html>404</html>", {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
  assert.equal(sw.isCacheableResponse(htmlFallback, "/videos/hero.mp4"), false);
  assert.equal(sw.isCacheableResponse(htmlFallback, "/optimized/test.webp"), false);

  const partial = new Response("ab", {
    status: 206,
    headers: { "content-type": "video/mp4" },
  });
  assert.equal(sw.isCacheableResponse(partial, "/videos/hero.mp4"), false);

  const validMp4 = new Response("video-bytes", {
    status: 200,
    headers: { "content-type": "video/mp4" },
  });
  assert.equal(sw.isCacheableResponse(validMp4, "/videos/hero.mp4"), true);

  const validWebp = new Response("webp-bytes", {
    status: 200,
    headers: { "content-type": "image/webp" },
  });
  assert.equal(sw.isCacheableResponse(validWebp, "/optimized/a.webp"), true);
});

test("synthesizes accurate 206 Partial Content responses for cached videos", async () => {
  const sw = loadSwHelpers();
  const payload = "0123456789abcdefghij"; // 20 bytes
  const cached = new Response(payload, {
    status: 200,
    headers: { "content-type": "video/mp4" },
  });

  // Safari probe: bytes=0-1
  const probe = await sw.createRangeResponse(cached.clone(), "bytes=0-1");
  assert.equal(probe.status, 206);
  assert.equal(probe.headers.get("content-range"), "bytes 0-1/20");
  assert.equal(probe.headers.get("content-length"), "2");
  assert.equal(probe.headers.get("accept-ranges"), "bytes");
  assert.equal(await probe.text(), "01");

  // Open-ended range: bytes=10-
  const openEnded = await sw.createRangeResponse(cached.clone(), "bytes=10-");
  assert.equal(openEnded.status, 206);
  assert.equal(openEnded.headers.get("content-range"), "bytes 10-19/20");
  assert.equal(await openEnded.text(), "abcdefghij");

  // Suffix range: bytes=-4
  const suffix = await sw.createRangeResponse(cached.clone(), "bytes=-4");
  assert.equal(suffix.status, 206);
  assert.equal(suffix.headers.get("content-range"), "bytes 16-19/20");
  assert.equal(await suffix.text(), "ghij");

  // Out-of-bounds range: 416
  const invalid = await sw.createRangeResponse(cached.clone(), "bytes=50-60");
  assert.equal(invalid.status, 416);
  assert.equal(invalid.headers.get("content-range"), "bytes */20");
});
