import { readProductImage } from "@/lib/server/uploads";

/** Liefert hochgeladene Produktfotos aus (in Produktion übernimmt nginx das direkt). */
export async function GET(_req: Request, ctx: RouteContext<"/uploads/products/[file]">) {
  const { file } = await ctx.params;
  const data = await readProductImage(file);
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: {
      "content-type": "image/webp",
      // Dateinamen sind zufällig und werden nie überschrieben
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
    },
  });
}
