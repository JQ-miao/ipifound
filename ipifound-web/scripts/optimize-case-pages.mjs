import { readdir, readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

// Case pages are full Figma frames (2880px wide, ~10MB+ PNG each). Ship them as
// lossy WebP tiles in 1x/2x so the first screen arrives fast and the rest lazy-loads.
const root = path.resolve(import.meta.dirname, "..");
const casesDir = path.join(root, "public/design/project-cases");
const outDir = path.join(root, "public/optimized/cases");
const TILE_CSS_HEIGHT = 800;
const QUALITY = 80;

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

const manifest = { pages: {}, assets: {} };
let before = 0, after = 0;

for (const slug of (await readdir(casesDir)).sort()) {
  const dir = path.join(casesDir, slug);
  const page = path.join(dir, "page.png");
  if (existsSync(page)) {
    const bytes = await readFile(page);
    before += bytes.length;
    const { width, height } = await sharp(bytes).metadata();
    const scale = width / 1440;
    const tileSource = Math.round(TILE_CSS_HEIGHT * scale);
    const tiles = [];
    await mkdir(path.join(outDir, slug), { recursive: true });
    for (let top = 0, i = 0; top < height; top += tileSource, i++) {
      const h = Math.min(tileSource, height - top);
      const tile = sharp(bytes, { limitInputPixels: false }).extract({ left: 0, top, width, height: h });
      const x2 = await tile.clone().webp({ quality: QUALITY, effort: 6 }).toBuffer();
      const x1 = await tile.clone().resize(1440).webp({ quality: QUALITY, effort: 6 }).toBuffer();
      // Left + right edge columns, stretched by the page to fill wide-screen margins.
      const rows = Math.round(h / scale);
      const [left, right] = await Promise.all([0, 1439].map((x) => sharp(x1).extract({ left: x, top: 0, width: 1, height: rows }).toBuffer()));
      const edge = await sharp({ create: { width: 2, height: rows, channels: 3, background: "#fff" } })
        .composite([{ input: left, left: 0, top: 0 }, { input: right, left: 1, top: 0 }])
        .webp({ lossless: true })
        .toBuffer();
      await writeFile(path.join(outDir, slug, `${i}@2x.webp`), x2);
      await writeFile(path.join(outDir, slug, `${i}.webp`), x1);
      await writeFile(path.join(outDir, slug, `${i}-edge.webp`), edge);
      after += x2.length;
      tiles.push({ src: `/optimized/cases/${slug}/${i}.webp`, src2x: `/optimized/cases/${slug}/${i}@2x.webp`, edge: `/optimized/cases/${slug}/${i}-edge.webp`, height: rows });
    }
    manifest.pages[slug] = tiles;
    continue;
  }

  for (const name of (await readdir(dir)).sort()) {
    const svg = name.endsWith(".svg");
    if (!svg && !name.endsWith(".png")) continue;
    const bytes = await readFile(path.join(dir, name));
    if (bytes.length < (svg ? 50_000 : 100_000)) continue;
    let image = sharp(bytes, svg ? { density: 144 } : {});
    if (svg) {
      // Two pixels per design pixel keeps pencil strokes crisp on Retina.
      const { width, height } = await sharp(bytes).metadata();
      image = image.resize(width * 2, height * 2, { fit: "fill" });
    }
    const output = await image.webp({ quality: 85, alphaQuality: 90, effort: 6 }).toBuffer();
    const url = `/design/project-cases/${slug}/${name}`;
    const target = `/optimized/cases/${slug}/${name.replace(/\.(png|svg)$/, ".webp")}`;
    await mkdir(path.join(outDir, slug), { recursive: true });
    await writeFile(path.join(root, "public", target), output);
    manifest.assets[url] = target;
    before += bytes.length;
    after += output.length;
  }
}

await writeFile(path.join(root, "src/lib/design/case-images.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`Case images: ${(before / 1e6).toFixed(1)} MB → ${(after / 1e6).toFixed(1)} MB (2x tiles)`);
