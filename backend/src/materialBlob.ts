import { createHash, randomUUID } from "node:crypto";
import { del, get } from "@vercel/blob";
import { generateClientTokenFromReadWriteToken } from "@vercel/blob/client";
import { z } from "zod";
import { ApiError } from "./errors.js";
import { MAX_MATERIAL_BYTES, materialReadRequestSchema, type MaterialReadInput } from "./materialReadingSchemas.js";

// Vercel Functions reject request bodies over 4.5 MB, so larger files for AI reading go
// through a private Blob store. The server names every path, scoped to its owner.
const MATERIAL_MIME_TYPES = ["application/pdf", "image/png", "image/jpeg", "image/webp"];
const UPLOAD_TOKEN_TTL_MS = 10 * 60 * 1000;

const ownerPrefix = (ownerId: string) =>
  `materials/${createHash("sha256").update(ownerId).digest("hex").slice(0, 32)}/`;

function readWriteToken() {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (!token) throw new ApiError(503, "service-unavailable", "Tải tệp lớn lên máy chủ chưa được bật.");
  return token;
}

export async function issueMaterialUploadToken(ownerId: string, now = Date.now()) {
  const token = readWriteToken();
  const pathname = `${ownerPrefix(ownerId)}${randomUUID()}`;
  const clientToken = await generateClientTokenFromReadWriteToken({
    token,
    pathname,
    allowedContentTypes: MATERIAL_MIME_TYPES,
    maximumSizeInBytes: MAX_MATERIAL_BYTES,
    validUntil: now + UPLOAD_TOKEN_TTL_MS,
    addRandomSuffix: false,
    allowOverwrite: false,
    ttlDays: 1, // removes uploads whose read request never arrives
  });
  return { pathname, clientToken };
}

export const materialUploadReadRequestSchema = z.object({
  mimeType: z.enum(MATERIAL_MIME_TYPES as [string, ...string[]]),
  upload: z.string().regex(/^materials\/[0-9a-f]{32}\/[0-9a-f-]{36}$/u),
  recoverContext: z.boolean().default(false),
  context: z.string().trim().min(1).max(1000).optional(),
}).strict();

export function isMaterialUploadRead(body: unknown) {
  return typeof body === "object" && body !== null && "upload" in body;
}

/** Turn an uploaded blob into the same validated input as an inline read, then delete it. */
export async function loadUploadedMaterial(body: unknown, ownerId: string, signal?: AbortSignal,
  store = { get, del }): Promise<MaterialReadInput> {
  const { upload, ...rest } = materialUploadReadRequestSchema.parse(body);
  if (!upload.startsWith(ownerPrefix(ownerId)))
    throw new ApiError(404, "not-found", "Không tìm thấy tệp đã tải lên.");
  const token = readWriteToken();
  try {
    const result = await store.get(upload, { access: "private", token, useCache: false, abortSignal: signal });
    if (!result || result.statusCode !== 200)
      throw new ApiError(404, "not-found", "Không tìm thấy tệp đã tải lên.");
    if (result.blob.size > MAX_MATERIAL_BYTES || result.blob.contentType !== rest.mimeType) {
      await result.stream.cancel();
      throw new ApiError(400, "validation-error", "Tệp đã tải lên không khớp loại hoặc vượt 32 MiB.");
    }
    const chunks: Uint8Array[] = [];
    let size = 0;
    for await (const chunk of result.stream) {
      size += chunk.byteLength;
      if (size > MAX_MATERIAL_BYTES)
        throw new ApiError(400, "validation-error", "Tệp đã tải lên vượt 32 MiB.");
      chunks.push(chunk);
    }
    return materialReadRequestSchema.parse({ ...rest, data: Buffer.concat(chunks).toString("base64") });
  } finally {
    await store.del(upload, { token }).catch((error: unknown) => {
      console.error("Deleting an uploaded material failed:", error);
    });
  }
}
