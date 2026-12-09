import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
let vite;
let upload;
let api;

before(async () => {
  vite = await createServer({
    configFile: resolve(projectRoot, "vite.config.ts"),
    configLoader: "runner",
    cacheDir: resolve(projectRoot, "node_modules/.vite-material-upload-tests"),
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true },
  });
  upload = await vite.ssrLoadModule("/src/services/materialUpload.ts");
  api = await vite.ssrLoadModule("/src/services/api.ts");
});

after(async () => {
  await vite?.close();
});

const file = new Blob(["%PDF-1.7 synthetic"], { type: "application/pdf" });

test("uploads to the server-issued path with the client token and returns that path", async () => {
  const calls = [];
  const post = async (path, body) => {
    calls.push([path, body]);
    return { pathname: "materials/abc/def", clientToken: "client-token" };
  };
  const putBlob = async (pathname, body, options) => { calls.push([pathname, options]); };
  const result = await upload.uploadMaterialForReading(file, "application/pdf", post, new AbortController().signal, putBlob);
  assert.equal(result, "materials/abc/def");
  assert.deepEqual(calls[0], ["/materials/upload-token", {}]);
  assert.equal(calls[1][0], "materials/abc/def");
  assert.equal(calls[1][1].access, "private");
  assert.equal(calls[1][1].token, "client-token");
  assert.equal(calls[1][1].contentType, "application/pdf");
});

test("falls back to inline reading when the API has no upload route or store", async () => {
  for (const status of [404, 503]) {
    const post = async () => { throw new api.ApiError(status, "unavailable"); };
    const putBlob = async () => assert.fail("must not upload");
    assert.equal(await upload.uploadMaterialForReading(file, "application/pdf", post, new AbortController().signal, putBlob), null);
  }
});

test("surfaces other token errors and upload failures", async () => {
  const denied = async () => { throw new api.ApiError(429, "Quá nhiều yêu cầu"); };
  await assert.rejects(upload.uploadMaterialForReading(file, "application/pdf", denied, new AbortController().signal), /Quá nhiều/u);
  const granted = async () => ({ pathname: "materials/abc/def", clientToken: "t" });
  const failing = async () => { throw new Error("network"); };
  await assert.rejects(upload.uploadMaterialForReading(file, "application/pdf", granted, new AbortController().signal, failing), /Không tải được tệp/u);
});

test("keeps inline requests under the Vercel request limit after base64 encoding", () => {
  assert.ok(Math.ceil(upload.INLINE_MATERIAL_MAX_BYTES / 3) * 4 + 2048 < 4.5 * 1000 * 1000);
});
