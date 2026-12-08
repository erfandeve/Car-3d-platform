import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "لوازم یدکی مرادی",
    short_name: "مرادی",
    description: "فروشگاه اینترنتی لوازم یدکی خودرو",
    lang: "fa",
    dir: "rtl",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f4f1",
    theme_color: "#15161a",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
