import type { PartArt } from "@/lib/data/types";

export const PART_ARTS = [
  "battery", "filter", "air-filter", "spark-plug", "belt", "radiator", "coolant", "oil", "tire", "rim",
  "brake-pad", "brake-disc", "shock", "arm", "headlight", "bulb", "muffler", "wiper", "pump",
] as const satisfies readonly PartArt[];
