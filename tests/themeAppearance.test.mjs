import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

const adventureDir = new URL("../src/adventure/", import.meta.url);
const css = await readFile(new URL("theme.css", adventureDir), "utf8");
const experimentCss = await readFile(new URL("experimentResults.css", adventureDir), "utf8");
const adventureCss = await readFile(new URL("adventure.css", adventureDir), "utf8");
const boardingCss = await readFile(new URL("boarding.css", adventureDir), "utf8");

function block(selector) {
  const start = css.indexOf(`${selector} {`);
  assert.notEqual(start, -1, `expected theme block: ${selector}`);
  return css.slice(css.indexOf("{", start) + 1, css.indexOf("}", start));
}

function tokens(body) {
  return Object.fromEntries([...body.matchAll(/(--[a-z0-9-]+):\s*(#[0-9a-f]{6})\b/gu)].map((m) => [m[1], m[2]]));
}

const light = tokens(block(":root"));
const dark = { ...light, ...tokens(block(':root[data-theme="dark"]')) };

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const readablePairs = [
  ["--text", "--bg", 7],
  ["--text", "--surface", 7],
  ["--text-muted", "--surface", 4.5],
  ["--text-muted", "--surface-raised", 4.5],
  ["--text-subtle", "--surface", 4.5],
  ["--primary-text", "--surface", 4.5],
  ["--primary-text", "--primary-soft", 4.5],
  ["--accent-text", "--surface", 4.5],
  ["--on-accent", "--accent", 4.5],
  ["--on-accent", "--accent-strong", 4.5],
  ["--on-fill", "--primary", 4.5],
  ["--danger", "--surface", 4.5],
  ["--success", "--surface", 4.5],
  ["--focus", "--bg", 3],
  ["--rail-text", "--rail-bg", 7],
  ["--rail-muted", "--rail-bg", 4.5],
];

for (const [name, palette] of [["light", light], ["dark", dark]]) {
  test(`${name} theme text and controls meet WCAG contrast`, () => {
    for (const [fg, bg, min] of readablePairs) {
      assert.ok(palette[fg] && palette[bg], `${name} defines ${fg} and ${bg}`);
      const ratio = contrast(palette[fg], palette[bg]);
      assert.ok(ratio >= min, `${name} ${fg} on ${bg} is ${ratio.toFixed(2)}:1, needs ${min}:1`);
    }
  });
}

test("both themes swap the same color roles", () => {
  const darkOnly = tokens(block(':root[data-theme="dark"]'));
  for (const role of ["--bg", "--surface", "--surface-raised", "--surface-inset", "--line", "--text", "--text-muted",
    "--primary-soft", "--primary-text", "--accent-soft", "--accent-text", "--danger", "--success", "--focus", "--quiet-bg"]) {
    assert.ok(light[role], `light theme defines ${role}`);
    assert.ok(darkOnly[role], `dark theme overrides ${role}`);
  }
});

test("component styles read tokens instead of dark-only color overrides", async () => {
  // Illustrations keep their own painted palettes.
  const artwork = new Set(["mapScenery.css", "fog.css", "travelScene.css", "theme.css"]);
  const files = (await readdir(adventureDir)).filter((file) => file.endsWith(".css") && !artwork.has(file));
  for (const file of files) {
    const source = await readFile(new URL(file, adventureDir), "utf8");
    assert.doesNotMatch(source, /\[data-theme="dark"\]/u, `${file} has a dark-only override`);
    assert.doesNotMatch(source, /#[0-9a-f]{3,8}\b/iu, `${file} hard-codes a color`);
  }
});

test("primary actions keep a visible border, readable label and focus ring", () => {
  assert.match(adventureCss, /\.adventure \.primary \{[^}]*background:\s*var\(--accent\)[^}]*border-color:\s*var\(--accent-strong\)[^}]*color:\s*var\(--on-accent\)/u);
  assert.match(adventureCss, /\.adventure \.primary:hover:not\(:disabled\) \{[^}]*background:\s*var\(--accent-strong\)/u);
  assert.match(adventureCss, /\.adventure \.primary:focus-visible \{[^}]*outline:\s*2px solid var\(--focus\)/u);
  assert.match(adventureCss, /\.adventure :focus-visible \{[^}]*outline:\s*2px solid var\(--focus\)/u);
});

test("selected choices stay distinct from ordinary buttons", () => {
  const base = adventureCss.match(/\.adventure button \{([^}]*)\}/u)?.[1] ?? "";
  const selected = adventureCss.match(/\.adventure button\.selected,\s*\.adventure button\[aria-pressed="true"\]:not\(\.theme-toggle\) \{([^}]*)\}/u)?.[1] ?? "";
  assert.match(base, /background:\s*var\(--surface\)/u);
  assert.match(selected, /background:\s*var\(--primary-soft\)/u);
  assert.match(selected, /border-color:\s*var\(--primary\)/u);
  assert.match(selected, /color:\s*var\(--primary-text\)/u);
});

test("boarding ticket landscape stays behind readable content and scales for narrow tickets", () => {
  assert.match(boardingCss, /\.boarding-ticket__main \{[^}]*isolation:\s*isolate/u);
  assert.match(boardingCss, /\.boarding-ticket__landscape \{[^}]*z-index:\s*0/u);
  assert.match(boardingCss, /\.boarding-ticket__details \{[^}]*z-index:\s*1/u);
  assert.match(boardingCss, /\.boarding-ticket__barcode \{[^}]*z-index:\s*1/u);
  assert.match(boardingCss, /@media \(max-width:\s*620px\)[\s\S]*?\.boarding-ticket__landscape \{/u);
  assert.match(boardingCss, /@media \(max-width:\s*380px\)[\s\S]*?\.boarding-ticket__landscape \{/u);
  const phoneRule = boardingCss.match(/@media \(max-width:\s*430px\)\s*\{[^}]*\.boarding-ticket__landscape\s*\{[^}]*\}[^}]*\}/u)?.[0];
  assert.ok(phoneRule, "small phone tickets explicitly suppress the body motif to protect route text");
  assert.match(phoneRule, /\.boarding-ticket__landscape\s*\{[^}]*display:\s*none/u);
  assert.doesNotMatch(phoneRule, /boarding-ticket__ornament/u);
  assert.match(boardingCss, /--ticket-route:\s*var\(--accent\)/u);
});

test("single-span public goal summaries read the theme text color", () => {
  assert.match(experimentCss, /\.experiment-results \.experiment-goal-summary\s*\{[^}]*color:\s*var\(--text\)/u);
  assert.doesNotMatch(experimentCss, /experiment-goal-summary span:(?:first|last)-child/u);
});

test("expanded trip details fit the table row and use readable controls", () => {
  assert.match(experimentCss, /\.experiment-details-row\s*>\s*td\s*\{[^}]*background:\s*var\(--surface-raised/u);
  assert.match(experimentCss, /\.experiment-trip-code\s*\{[^}]*overflow-wrap:\s*anywhere/u);
  assert.match(experimentCss, /\.experiment-trip-code\s*\{[^}]*white-space:\s*normal/u);
  assert.match(experimentCss, /\.experiment-details-toggle:focus-visible\s*\{[^}]*outline:/u);
  assert.match(experimentCss, /@media \(max-width:\s*820px\)[\s\S]*?\.experiment-results \.experiment-table-wrap\s*\{[^}]*display:\s*none/u);
  assert.match(experimentCss, /@media \(max-width:\s*820px\)[\s\S]*?\.experiment-results \.experiment-run-cards\s*\{[^}]*display:\s*grid/u);
  assert.match(experimentCss, /\.experiment-results \.experiment-details\s*\{[^}]*font-size:\s*13px/u);
  assert.match(experimentCss, /\.experiment-results \.experiment-details dl\s*\{[^}]*min-width:\s*0/u);
  assert.match(experimentCss, /\.experiment-results \.experiment-details-layout\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1\.6fr\) minmax\(240px,\s*0\.8fr\)/u);
  assert.match(experimentCss, /\.experiment-results \.experiment-details-art\s*\{[^}]*min-height:/u);
  assert.match(experimentCss, /\.experiment-results \.experiment-details dl\s*>\s*div\s*\{[^}]*grid-template-columns:\s*minmax\(180px,\s*240px\) minmax\(0,\s*1fr\)/u);
  assert.match(experimentCss, /\.experiment-results \.experiment-details \.experiment-goal-summary\s*\{[^}]*min-width:\s*0[^}]*max-width:\s*100%/u);
  assert.match(experimentCss, /@media \(max-width:\s*820px\)[\s\S]*?\.experiment-results \.experiment-details dl\s*>\s*div\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/u);
  assert.match(experimentCss, /@media \(max-width:\s*820px\)[\s\S]*?\.experiment-results \.experiment-details-art\s*\{[^}]*display:\s*none/u);
  assert.match(experimentCss, /\.experiment-results \.experiment-code-actions\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/u);
  assert.match(experimentCss, /\.experiment-results \.experiment-code-actions \.experiment-trip-code\s*\{[^}]*max-width:\s*100%/u);
});
