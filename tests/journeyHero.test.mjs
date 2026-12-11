import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
let vite;
let JourneyHero;
let stations;
let stationStories;

before(async () => {
  vite = await createServer({
    configFile: resolve(projectRoot, "vite.config.ts"),
    cacheDir: resolve(projectRoot, "node_modules/.vite-journey-hero-tests"),
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true },
  });
  ({ JourneyHero } = await vite.ssrLoadModule("/src/adventure/JourneyHero.tsx"));
  ({ stations, stationStories } = await vite.ssrLoadModule("/src/adventure/adventureFormat.ts"));
});

after(async () => {
  await vite?.close();
});

function render(progress) {
  return renderToStaticMarkup(React.createElement(JourneyHero, {
    progress: { thresholdSeconds: 1800, ...progress },
    scene: React.createElement("div", { "data-scene": "parked" }),
  }));
}

test("the first station leads with its name, story and minutes to the next stop", () => {
  const html = render({ station: 0, fraction: 0.4, remainingSeconds: 720 });

  assert.match(html, /class="journey-hero night-surface"/u);
  assert.match(html, /data-scene="parked"/u);
  assert.match(html, /Ga 1 trên 5/u);
  assert.match(html, new RegExp(`<h2 id="journey-hero-station">${stations[0]}</h2>`, "u"));
  assert.match(html, new RegExp(stationStories[0], "u"));
  assert.match(html, /<strong>12\/30 phút<\/strong> tới ga kế tiếp/u);
  assert.match(html, /role="progressbar"[^>]*aria-valuenow="40"/u);
  assert.match(html, /class="is-current"/u);
  assert.doesNotMatch(html, /class="is-passed"/u);
});

test("a mid-route station marks passed stops and never names stations not yet reached", () => {
  const html = render({ station: 2, fraction: 0.5, remainingSeconds: 900 });

  assert.match(html, new RegExp(`<h2 id="journey-hero-station">${stations[2]}</h2>`, "u"));
  assert.equal((html.match(/class="is-passed"/gu) ?? []).length, 2);
  for (const unreached of stations.slice(3)) assert.doesNotMatch(html, new RegExp(unreached, "u"));
  assert.match(html, /<strong>15\/30 phút<\/strong> tới ga kế tiếp/u);
});

test("the final station shows the kept minutes instead of a next stop", () => {
  const html = render({ station: 4, fraction: 1, remainingSeconds: 2520 });

  assert.match(html, new RegExp(`<h2 id="journey-hero-station">${stations[4]}</h2>`, "u"));
  assert.match(html, /Bạn đã tới ga cuối\. <strong>42 phút<\/strong> học thêm vẫn được giữ\./u);
  assert.doesNotMatch(html, /tới ga kế tiếp/u);
  assert.match(html, /aria-valuenow="100"/u);
});

test("the station name is the largest heading on the home page", async () => {
  const { readFile } = await import("node:fs/promises");
  const heroCss = await readFile(resolve(projectRoot, "src/adventure/journeyHero.css"), "utf8");
  const workspaceCss = await readFile(resolve(projectRoot, "src/adventure/studyPlanWorkspace.css"), "utf8");
  const themeCss = await readFile(resolve(projectRoot, "src/adventure/theme.css"), "utf8");
  const px = (token) => Number(themeCss.match(new RegExp(`--text-${token}:\\s*(\\d+)px`, "u"))[1]);
  // adventure.css loads last, so a bare .journey-hero h2 loses to .adventure h2.
  const hero = heroCss.match(/\.adventure \.journey-hero h2\s*\{[^}]*font-size:\s*clamp\(var\(--text-(\w+)\),[^,]+,\s*var\(--text-(\w+)\)\)/u);
  const goal = workspaceCss.match(/\.adventure \.study-plan-workspace__goal h1\s*\{[^}]*font-size:\s*clamp\(var\(--text-(\w+)\),[^,]+,\s*var\(--text-(\w+)\)\)/u);
  assert.ok(hero, "hero station name is sized under .adventure");
  assert.ok(goal, "goal heading is sized under .adventure");
  assert.ok(px(hero[1]) >= px(goal[2]), "smallest station name is never below the largest goal heading");
});
