/* eslint-disable @next/next/no-img-element -- eigene WebP-Dateien in fester Größe; next/image brächte hier keinen Vorteil */
import type { PartArt as Art } from "@/lib/data/types";
import { imageUrl } from "@/lib/images";
import { cn } from "@/lib/utils";
import { PartArt } from "./PartArt";

/** Produktbild: hochgeladenes Foto, sonst das gezeichnete Symbol der Kategorie. */
export function ProductThumb({
  image,
  art,
  name,
  size = "sm",
  className,
  priority,
}: {
  image?: string;
  art: Art;
  name: string;
  size?: "sm" | "lg";
  className?: string;
  priority?: boolean;
}) {
  if (!image) return <PartArt art={art} title={name} className={className} />;
  return (
    <img
      src={imageUrl(image, size)}
      alt={name}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={cn("size-full rounded-[inherit] object-contain mix-blend-multiply", className)}
    />
  );
}
