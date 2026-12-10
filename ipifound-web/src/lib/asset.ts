import optimizedAssets from "./design/optimized-assets.json";
import caseImages from "./design/case-images.json";

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const delivery: Record<string, string> = { ...optimizedAssets, ...caseImages.assets };

export function asset(path: string): string {
  if (!path.startsWith("/")) return path;
  return `${BASE_PATH}${delivery[path] ?? path}`;
}

export function link(href: string): string {
  if (!href.startsWith("/")) return href;
  return `${BASE_PATH}${href}`;
}
