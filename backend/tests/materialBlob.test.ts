import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getPayloadFromClientToken } from "@vercel/blob/client";
import { issueMaterialUploadToken, loadUploadedMaterial } from "../src/materialBlob.js";
import { MAX_MATERIAL_BYTES } from "../src/materialReadingSchemas.js";

const pdf = Buffer.from("%PDF-1.7\nsynthetic study sheet\n");
const original = process.env.BLOB_READ_WRITE_TOKEN;
beforeEach(() => { process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_teststore_testsecret"; });
afterEach(() => { process.env.BLOB_READ_WRITE_TOKEN = original; });

function storeWith(blob: { contentType: string; size: number; bytes: Buffer } | null) {
  return {
    get: vi.fn(async () => blob && {
      statusCode: 200 as const,
      headers: new Headers(),
      blob: { contentType: blob.contentType, size: blob.size },
      stream: new Blob([blob.bytes]).stream(),
    }),
    del: vi.fn(async () => undefined),
  };
}

async function uploadFor(owner: string) {
  return (await issueMaterialUploadToken(owner)).pathname;
}

describe("material uploads through Vercel Blob", () => {
  it("issues a short-lived token bound to a server-chosen path and the material limits", async () => {
    const { pathname, clientToken } = await issueMaterialUploadToken("account:user-1", 1_000);
    const payload = getPayloadFromClientToken(clientToken);
    expect(payload.pathname).toBe(pathname);
    expect(pathname).toMatch(/^materials\/[0-9a-f]{32}\/[0-9a-f-]{36}$/u);
    expect(payload.maximumSizeInBytes).toBe(MAX_MATERIAL_BYTES);
    expect(payload.allowedContentTypes).toEqual(["application/pdf", "image/png", "image/jpeg", "image/webp"]);
    expect(payload.validUntil).toBe(1_000 + 10 * 60 * 1000);
  });

  it("returns 503 instead of a token when no Blob store is configured", async () => {
    delete process.env.BLOB_READ_WRITE_TOKEN;
    await expect(issueMaterialUploadToken("guest:g")).rejects.toMatchObject({ status: 503 });
  });

  it("reads the owner's upload as validated base64 input and deletes it", async () => {
    const upload = await uploadFor("guest:g");
    const store = storeWith({ contentType: "application/pdf", size: pdf.length, bytes: pdf });
    const input = await loadUploadedMaterial({ mimeType: "application/pdf", upload, recoverContext: true }, "guest:g", undefined, store as never);
    expect(Buffer.from(input.data, "base64")).toEqual(pdf);
    expect(input.recoverContext).toBe(true);
    expect(store.del).toHaveBeenCalledWith(upload, expect.anything());
  });

  it("refuses another owner's upload without touching the store", async () => {
    const upload = await uploadFor("account:someone-else");
    const store = storeWith({ contentType: "application/pdf", size: pdf.length, bytes: pdf });
    await expect(loadUploadedMaterial({ mimeType: "application/pdf", upload }, "account:me", undefined, store as never))
      .rejects.toMatchObject({ status: 404 });
    expect(store.get).not.toHaveBeenCalled();
  });

  it("rejects a blob whose type differs from the request and still deletes it", async () => {
    const upload = await uploadFor("guest:g");
    const store = storeWith({ contentType: "image/png", size: pdf.length, bytes: pdf });
    await expect(loadUploadedMaterial({ mimeType: "application/pdf", upload }, "guest:g", undefined, store as never))
      .rejects.toMatchObject({ status: 400 });
    expect(store.del).toHaveBeenCalledTimes(1);
  });

  it("rejects paths the server did not issue", async () => {
    const store = storeWith(null);
    await expect(loadUploadedMaterial({ mimeType: "application/pdf", upload: "../../other/file" }, "guest:g", undefined, store as never))
      .rejects.toThrow();
    expect(store.get).not.toHaveBeenCalled();
  });
});
