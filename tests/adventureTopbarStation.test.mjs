import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
let vite;
let AdventureTopbar;
let ThemeProvider;

before(async () => {
  vite = await createServer({
    configFile: resolve(projectRoot, "vite.config.ts"),
    cacheDir: resolve(projectRoot, "node_modules/.vite-adventure-topbar-tests"),
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true },
  });
  ({ AdventureTopbar } = await vite.ssrLoadModule("/src/adventure/AdventureFrame.tsx"));
  ({ ThemeProvider } = await vite.ssrLoadModule("/src/adventure/theme.tsx"));
});

after(async () => {
  await vite?.close();
});

function render(props) {
  return renderToStaticMarkup(React.createElement(ThemeProvider, null, React.createElement(AdventureTopbar, {
    firstUseNeedsWorkspace: false,
    user: null,
    online: true,
    authOffline: false,
    needsLogin: false,
    go() {},
    ...props,
  })));
}

test("the topbar sits on night chrome and names the current station away from journey pages", () => {
  const html = render({ view: "journal", station: "Ga Khởi đầu" });

  assert.match(html, /<header class="topbar night-surface">/u);
  assert.match(html, /class="topbar-station"[^>]*aria-label="Ga hiện tại: Ga Khởi đầu\. Mở bản đồ"/u);
  assert.match(html, /<span>Ga Khởi đầu<\/span>/u);
});

test("pages that already show the station, and the first-use guide, leave the chip out", () => {
  for (const view of ["station", "ticket", "map"])
    assert.doesNotMatch(render({ view, station: "Ga Khởi đầu" }), /topbar-station/u, view);
  assert.doesNotMatch(render({ view: "journal" }), /topbar-station/u);
});
