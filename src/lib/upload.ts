import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB (Vercel serverless request limit is 4.5 MB)

const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif" };
const PDF_TYPES: Record<string, string> = { "application/pdf": "pdf" };

/**
 * Stores an uploaded file and returns its public URL.
 * - Production: Vercel Blob (cloud storage) when BLOB_READ_WRITE_TOKEN is set.
 * - Development: falls back to /public/uploads on the local disk.
 */
async function store(file: File, folder: string, types: Record<string, string>, kindLabel: string) {
  const ext = types[file.type];
  if (!ext) throw new Error(`Only ${kindLabel} files are allowed`);
  if (file.size > MAX_BYTES) throw new Error("File must be 4 MB or smaller");

  const name = `${folder}/${randomUUID()}.${ext}`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(name, file, { access: "public", contentType: file.type });
    return blob.url;
  }
  if (process.env.VERCEL) throw new Error("Uploads need BLOB_READ_WRITE_TOKEN on Vercel");

  await mkdir(path.join(process.cwd(), "public", "uploads", folder), { recursive: true });
  await writeFile(path.join(process.cwd(), "public", "uploads", name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}

export const uploadImage = (file: File, folder: string) => store(file, folder, IMAGE_TYPES, "JPG, PNG, WebP, GIF or AVIF image");

export async function uploadPdf(file: File, folder: string) {
  // Check the magic bytes too — the browser-supplied MIME type can be spoofed.
  const head = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  if (String.fromCharCode(...head) !== "%PDF-") throw new Error("That file isn't a valid PDF");
  return store(file, folder, PDF_TYPES, "PDF");
}
