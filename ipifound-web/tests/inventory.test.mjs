import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import ts from "typescript";

const assets = JSON.parse(
  readFileSync(new URL("../src/lib/design/inventory-assets.json", import.meta.url), "utf8")
);
const source = readFileSync(new URL("../src/lib/inventory.ts", import.meta.url), "utf8").replace(
  'import rawAssets from "@/lib/design/inventory-assets.json";',
  `const rawAssets = ${JSON.stringify(assets)};`
);
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
}).outputText;
const { PERSONALITY_COLORS, getInventoryForPersonality } = await import(
  "data:text/javascript;base64," + Buffer.from(js).toString("base64")
);

const ALL_IDS = [
  "rat", "ox", "tiger", "rabbit", "dragon", "snake",
  "horse", "goat", "monkey", "rooster", "dog", "pig",
  "1", "2", "3", "4", "5", "6", "7", "8", "9",
];

test("every extracted inventory asset exists locally with valid metadata", () => {
  assert.equal(assets.length, 90);
  const ids = new Set();
  for (const item of assets) {
    assert.ok(!ids.has(item.id), `duplicate id ${item.id}`);
    ids.add(item.id);
    assert.ok(item.kind === "ip" || item.kind === "trademark", item.id);
    assert.ok(item.colors.length >= 1, item.id);
    assert.ok(existsSync(new URL("../public" + item.src, import.meta.url)), item.src);
  }
});

test("every zodiac and lucky number matches only its configured color series without duplicates", () => {
  for (const id of ALL_IDS) {
    const allowed = new Set(PERSONALITY_COLORS[id]);
    assert.ok(allowed.size >= 2, `${id} should have color rules`);
    const list = getInventoryForPersonality(id);
    assert.ok(list.length >= 11, `${id} expected >= 11 items, got ${list.length}`);
    assert.equal(new Set(list.map((x) => x.id)).size, list.length, `${id} has duplicates`);
    for (const item of list) {
      assert.ok(
        item.colors.some((c) => allowed.has(c)),
        `${id}: item ${item.id} (${item.colors.join(",")}) outside allowed colors`
      );
    }
    // Page 1 mixes IP and trademark items rather than grouping one type first
    const page1 = list.slice(0, 12);
    const hasIp = page1.some((x) => x.kind === "ip");
    const hasTm = page1.some((x) => x.kind === "trademark");
    assert.ok(hasIp && hasTm, `${id}: page 1 should mix IP and trademark items`);
  }
});

test("zodiac pairs sharing the same color rule display distinct initial orderings", () => {
  for (const [a, b] of [
    ["rat", "pig"],
    ["tiger", "rabbit"],
    ["snake", "horse"],
    ["monkey", "rooster"],
  ]) {
    const firstA = getInventoryForPersonality(a).slice(0, 12).map((x) => x.id).join(",");
    const firstB = getInventoryForPersonality(b).slice(0, 12).map((x) => x.id).join(",");
    assert.notEqual(firstA, firstB, `${a} and ${b} should not have identical first page`);
  }
});
