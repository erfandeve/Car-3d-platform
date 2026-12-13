/** Produktfotos: IDs sind 16 Hex-Zeichen; jede ID hat eine große und eine kleine WebP-Datei. */
export const IMAGE_ID = /^[a-f0-9]{16}$/;
export const MAX_IMAGES = 8;

export function imageUrl(id: string, size: "lg" | "sm" = "lg") {
  return `/uploads/products/${id}${size === "sm" ? "-sm" : ""}.webp`;
}
