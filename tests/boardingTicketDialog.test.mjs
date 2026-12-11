import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test, { after, before } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const adventureApp = await readFile(new URL("../src/adventure/AdventureApp.tsx", import.meta.url), "utf8");
let vite;
let BoardingTicketDialog;

before(async () => {
  vite = await createServer({
    configFile: resolve(projectRoot, "vite.config.ts"),
    cacheDir: resolve(projectRoot, "node_modules/.vite-boarding-ticket-dialog-tests"),
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true },
  });
  ({ BoardingTicketDialog } = await vite.ssrLoadModule("/src/adventure/BoardingTicketDialog.tsx"));
});

after(async () => {
  await vite?.close();
});

function render(props = {}) {
  return renderToStaticMarkup(React.createElement(
    BoardingTicketDialog,
    { busy: false, onCancel() {}, onBoard() {}, ...props },
    React.createElement("p", null, "Vé mẫu"),
  ));
}

test("the boarding dialog is a labelled modal with a way back and a way aboard", () => {
  const html = render();

  assert.match(html, /role="dialog"/u);
  assert.match(html, /aria-modal="true"/u);
  assert.match(html, /aria-labelledby="boarding-dialog-title"/u);
  assert.match(html, /<h2 id="boarding-dialog-title">Vé lên tàu<\/h2>/u);
  assert.match(html, /Vé mẫu/u);
  assert.match(html, />Sửa lại<\/button>/u);
  assert.match(html, /class="primary"[^>]*>Lên tàu<\/button>/u);
  assert.doesNotMatch(html, /disabled/u);
  assert.match(render({ busy: true }), /disabled=""[^>]*>Lên tàu<\/button>/u);
});

test("the main start button opens the ticket and only boarding starts the session", () => {
  const dialogStart = adventureApp.indexOf("<BoardingTicketDialog");
  const dialog = adventureApp.slice(dialogStart, adventureApp.indexOf("</BoardingTicketDialog>", dialogStart));
  const cancel = dialog.slice(dialog.indexOf("onCancel="), dialog.indexOf("onBoard="));
  const board = dialog.slice(dialog.indexOf("onBoard="), dialog.indexOf("<BoardingTicket\n"));

  assert.ok(dialogStart >= 0);
  assert.match(adventureApp, /ref=\{boardingStartRef\}[\s\S]{0,900}?onClick=\{\(\) => setBoardingTicketOpen\(true\)\}/u);
  assert.match(adventureApp, /boardingTicketOpen && !active && isStudyWorkspaceView\(view\) && \(\s*<BoardingTicketDialog/u);
  assert.doesNotMatch(cancel, /start\(/u);
  assert.match(cancel, /boardingStartRef\.current\?\.focus\(\)/u);
  assert.match(board, /setBoardingTicketOpen\(false\);\s*start\(\);/u);
});

test("resume, skip-exercise, review and lesson starts do not wait for the ticket", () => {
  assert.match(adventureApp, /autoResumeAttempt\.current = key;\s*start\(\);/u);
  assert.match(adventureApp, /onClick=\{\(\) => start\(true\)\}>Bỏ qua bài tập và bắt đầu phiên học/u);
  assert.match(adventureApp, /onStartReview=\{\(\) => startReviewTrip\(summarySession\)\}/u);
  assert.match(adventureApp, /onStart=\{\(minutesValue\) => startLearningLesson\(selectedPathLesson, minutesValue\)\}/u);
});
