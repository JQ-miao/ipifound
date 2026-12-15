import rawAssets from "@/lib/design/inventory-assets.json";

export type ColorSeries =
  | "black"
  | "white"
  | "yellow"
  | "red"
  | "green"
  | "blue"
  | "gold"
  | "orange"
  | "silver"
  | "brown"
  | "purple"
  | "pink"
  | "darkGreen"
  | "burgundy"
  | "champagne";

export type InventoryAsset = {
  id: string;
  kind: "ip" | "trademark";
  src: string;
  colors: ColorSeries[];
  fit: "cover" | "contain";
  bg?: string;
  width: number;
  height: number;
};

export const INVENTORY_ASSETS = rawAssets as InventoryAsset[];

export const COLOR_SWATCHES: Record<ColorSeries, string> = {
  black: "#23242b",
  white: "#f8f8f5",
  yellow: "#f9d73b",
  red: "#dc2e37",
  green: "#38a852",
  blue: "#2474f5",
  gold: "#dfb458",
  orange: "#f58624",
  silver: "#c9cfd6",
  brown: "#8f5630",
  purple: "#7d42c7",
  pink: "#f29db5",
  darkGreen: "#16573b",
  burgundy: "#7a1f2b",
  champagne: "#f2dfc1",
};

/**
 * Exact color-series matching rules from Figma frame 259:8003.
 */
export const PERSONALITY_COLORS: Record<string, readonly ColorSeries[]> = {
  rat: ["black", "white"],
  ox: ["yellow", "red", "white"],
  tiger: ["green", "black"],
  rabbit: ["green", "black"],
  dragon: ["yellow", "red", "black"],
  snake: ["red", "green"],
  horse: ["red", "green"],
  goat: ["yellow", "red", "green"],
  monkey: ["blue", "white"],
  rooster: ["blue", "white"],
  dog: ["yellow", "red"],
  pig: ["black", "white"],
  "1": ["red", "gold"],
  "2": ["orange", "silver"],
  "3": ["yellow", "green"],
  "4": ["green", "brown"],
  "5": ["blue", "purple"],
  "6": ["blue", "purple", "pink"],
  "7": ["purple", "darkGreen"],
  "8": ["burgundy", "gold"],
  "9": ["champagne", "white"],
};

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createPrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: readonly T[], rand: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Mix IP and trademark assets organically across the entire result list
 * so neither type is grouped separately and every row feels staggered.
 */
function interleaveMixed(
  ips: readonly InventoryAsset[],
  trademarks: readonly InventoryAsset[],
  rand: () => number
): InventoryAsset[] {
  if (ips.length === 0) return [...trademarks];
  if (trademarks.length === 0) return [...ips];

  const result: InventoryAsset[] = [];
  let ipIdx = 0;
  let tmIdx = 0;
  let lastKind: "ip" | "trademark" | null = null;
  let streak = 0;

  while (ipIdx < ips.length && tmIdx < trademarks.length) {
    const ipProgress = (ipIdx + 0.5) / ips.length;
    const tmProgress = (tmIdx + 0.5) / trademarks.length;
    const jitter = (rand() - 0.5) * 0.14;

    let pick: "ip" | "trademark";
    if (streak >= 2 && lastKind === "trademark") {
      pick = "ip";
    } else if (streak >= 3 && lastKind === "ip") {
      pick = "trademark";
    } else {
      pick = tmProgress + jitter < ipProgress ? "trademark" : "ip";
    }

    if (pick === "ip") {
      result.push(ips[ipIdx++]);
    } else {
      result.push(trademarks[tmIdx++]);
    }
    if (pick === lastKind) {
      streak++;
    } else {
      lastKind = pick;
      streak = 1;
    }
  }

  while (ipIdx < ips.length) result.push(ips[ipIdx++]);
  while (tmIdx < trademarks.length) result.push(trademarks[tmIdx++]);
  return result;
}

/**
 * Return all matching inventory assets for a zodiac or lucky number,
 * deduplicated and deterministically staggered across IP and trademark items.
 */
export function getInventoryForPersonality(personalityId: string): InventoryAsset[] {
  const colors = PERSONALITY_COLORS[personalityId];
  if (!colors || colors.length === 0) return [];
  const colorSet = new Set<ColorSeries>(colors);
  const matched = INVENTORY_ASSETS.filter((item) =>
    item.colors.some((c) => colorSet.has(c))
  );

  const rand = createPrng(hashSeed(`ipifound-inventory:${personalityId}`));
  const ips = shuffle(
    matched.filter((item) => item.kind === "ip"),
    rand
  );
  const trademarks = shuffle(
    matched.filter((item) => item.kind === "trademark"),
    rand
  );

  return interleaveMixed(ips, trademarks, rand);
}
