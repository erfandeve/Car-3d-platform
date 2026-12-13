import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp, { type Metadata } from "sharp";
import { IMAGE_ID } from "@/lib/images";

/**
 * Speicherung von Produktfotos auf der Festplatte (UPLOAD_DIR, Standard ./uploads).
 * Jedes Bild wird neu kodiert (WebP, Metadaten entfernt, max. 1600 px) – dadurch werden auch
 * eingebettete Inhalte in hochgeladenen Dateien verworfen.
 */
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const ALLOWED = new Set(["jpeg", "png", "webp", "avif", "heif"]);

const dir = () => path.join(process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads"), "products");

export class UploadError extends Error {}

export async function saveProductImage(file: File): Promise<string> {
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadError(`حجم «${file.name}» بیشتر از ۸ مگابایت است.`);
  const input = Buffer.from(await file.arrayBuffer());
  let meta: Metadata;
  try {
    meta = await sharp(input, { limitInputPixels: 40_000_000 }).metadata();
  } catch {
    throw new UploadError(`«${file.name}» تصویر معتبری نیست.`);
  }
  if (!meta.format || !ALLOWED.has(meta.format)) throw new UploadError(`فرمت «${file.name}» پشتیبانی نمی‌شود (JPG، PNG یا WebP).`);

  const id = randomBytes(8).toString("hex");
  const base = sharp(input, { limitInputPixels: 40_000_000 }).rotate(); // EXIF-Ausrichtung anwenden
  const [lg, sm] = await Promise.all([
    base.clone().resize(1600, 1600, { fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer(),
    base.clone().resize(480, 480, { fit: "inside", withoutEnlargement: true }).webp({ quality: 78 }).toBuffer(),
  ]);
  await mkdir(dir(), { recursive: true });
  await Promise.all([writeFile(path.join(dir(), `${id}.webp`), lg), writeFile(path.join(dir(), `${id}-sm.webp`), sm)]);
  return id;
}

export async function deleteProductImage(id: string) {
  if (!IMAGE_ID.test(id)) return;
  await Promise.all([`${id}.webp`, `${id}-sm.webp`].map((f) => unlink(path.join(dir(), f)).catch(() => {})));
}

/** Liest eine Bilddatei; Dateiname wird strikt geprüft (kein Path-Traversal). */
export async function readProductImage(file: string) {
  if (!/^[a-f0-9]{16}(-sm)?\.webp$/.test(file)) return null;
  return readFile(path.join(dir(), file)).catch(() => null);
}
