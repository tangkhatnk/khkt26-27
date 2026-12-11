import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const app = await readFile(new URL("../src/adventure/AdventureApp.tsx", import.meta.url), "utf8");
const adminCss = await readFile(new URL("../src/adventure/admin.css", import.meta.url), "utf8");

test("the admin access gate titles the page with a focusable h1 outside a card", () => {
  assert.match(app, /<section className="admin-gate">\s*<h1 ref=\{adminNoticeHeading\} tabIndex=\{-1\}>Khu vực quản trị<\/h1>/u);
  assert.doesNotMatch(app, /<h2 ref=\{adminNoticeHeading\}/u);
  assert.match(adminCss, /\.admin-gate\s*\{[^}]*max-width:/u);
});
