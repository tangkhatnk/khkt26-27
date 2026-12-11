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
