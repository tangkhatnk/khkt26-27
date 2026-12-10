import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { readFile } from "node:fs/promises";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
let vite;
let JourneyHubNav;

before(async () => {
  vite = await createServer({
    configFile: resolve(projectRoot, "vite.config.ts"),
    configLoader: "runner",
    cacheDir: resolve(projectRoot, "node_modules/.vite-journey-hub-tests"),
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true },
  });
  ({ JourneyHubNav } = await vite.ssrLoadModule("/src/adventure/JourneyHubNav.tsx"));
});

after(async () => {
  await vite?.close();
});

const current = (view) => renderToStaticMarkup(React.createElement(JourneyHubNav, { view, go: () => {} }))
  .match(/aria-current="page"[^>]*>.*?<span>([^<]+)<\/span>/u)?.[1];

test("the journey switcher marks route, map and carriage as the current page", () => {
  assert.equal(current("station"), "Lộ trình");
  assert.equal(current("ticket"), "Lộ trình");
  assert.equal(current("map"), "Bản đồ");
  assert.equal(current("carriage"), "Toa tàu");
});

test("the switcher is a labelled nav of real buttons and the app shows it outside first use", async () => {
  const view = renderToStaticMarkup(React.createElement(JourneyHubNav, { view: "map", go: () => {} }));
  assert.match(view, /<nav class="journey-hub__nav" aria-label="Các phần của hành trình">/u);
  assert.equal(view.match(/<button type="button"/gu)?.length, 3);
  assert.doesNotMatch(view, /role="tab"/u);

  const app = await readFile(resolve(projectRoot, "src/adventure/AdventureApp.tsx"), "utf8");
  assert.match(app, /!firstUseNeedsWorkspace && \(view === "station" \|\| view === "ticket" \|\| view === "map" \|\| view === "carriage"\) && \(\s*<JourneyHubNav view=\{view\} go=\{go\}>/u);
});
