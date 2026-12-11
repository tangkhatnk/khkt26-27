import assert from "node:assert/strict";
import test from "node:test";
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const adventure = resolve(fileURLToPath(new URL("..", import.meta.url)), "src/adventure");
// SceneFallback draws the carriage window as SVG artwork, not UI icons.
const artwork = new Set(["SceneFallback.tsx"]);

test("components use SVG icons instead of Unicode symbol glyphs", async () => {
  const offenders = [];
  for (const name of await readdir(adventure)) {
    if (!name.endsWith(".tsx") || artwork.has(name)) continue;
    const lines = (await readFile(resolve(adventure, name), "utf8")).split("\n");
    lines.forEach((line, index) => {
      const glyphs = line.match(/\p{So}/gu);
      if (glyphs) offenders.push(`${name}:${index + 1} ${glyphs.join("")}`);
    });
  }
  assert.deepEqual(offenders, []);
});
