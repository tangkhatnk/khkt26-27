import type { put } from "@vercel/blob/client";
import { ApiError } from "./api";

/** Base64 of 3 MiB stays under the 4.5 MB request limit of Vercel Functions. */
export const INLINE_MATERIAL_MAX_BYTES = 3 * 1024 * 1024;

type PostJson = <T>(path: string, body: unknown, signal: AbortSignal) => Promise<T>;

/**
 * Upload a file for AI reading to private Blob storage and return its server-issued path.
 * Returns null when the API has no upload route or no store (Docker/Railway), which accept the file inline.
 */
export async function uploadMaterialForReading(file: Blob, mimeType: string, post: PostJson,
  signal: AbortSignal, putBlob?: typeof put): Promise<string | null> {
  let grant: { pathname: string; clientToken: string };
  try {
    grant = await post("/materials/upload-token", {}, signal);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 503)) return null;
    throw error;
  }
  try {
    // Loaded on demand: the Blob client is only needed for files above the inline limit.
    const putFile = putBlob ?? (await import("@vercel/blob/client")).put;
    await putFile(grant.pathname, file, {
      access: "private",
      token: grant.clientToken,
      contentType: mimeType,
      multipart: file.size > 8 * 1024 * 1024,
      abortSignal: signal,
    });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new Error("Không tải được tệp lên để AI đọc. Kiểm tra kết nối rồi thử lại.");
  }
  return grant.pathname;
}
