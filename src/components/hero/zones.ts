import type { CategorySlug } from "@/lib/data/types";

/**
 * نقشه‌ی بخش‌های قابل کلیک خودرو.
 * برای افزودن بخش جدید کافی است یک آیتم اضافه کنید: موقعیت نشانگر، زاویه‌ی دوربین و دسته‌ی محصولات.
 * محورها: +x جلوی خودرو، +y بالا، +z سمت راننده (سمتی که در نمای اولیه دیده می‌شود).
 */
export type Vec3 = [number, number, number];

export type SubZone = {
  id: string;
  title: string;
  category: CategorySlug;
  marker: Vec3;
  camera: View;
};

export type Zone = SubZone & {
  short: string;
  description: string;
  /** جهتی که نشانگر از آن دیده می‌شود؛ پشت خودرو مخفی می‌شود */
  normal: Vec3;
  children?: SubZone[];
};

export type View = { position: Vec3; target: Vec3 };

export const ZONES: Zone[] = [
  {
    id: "engine",
    title: "موتور و زیر کاپوت",
    short: "موتور",
    description: "کاپوت باز شد؛ روی هر قطعه بزنید تا محصولات مخصوص همان قطعه را ببینید.",
    category: "engine",
    marker: [1.5, 0.98, 0.1],
    normal: [0.3, 1, 0.3],
    camera: { position: [4.1, 2.95, 2.4], target: [1.3, 0.5, 0] },
    children: [
      { id: "battery", title: "باتری", category: "battery", marker: [1.74, 0.78, -0.4], camera: { position: [3.21, 2.14, -1.78], target: [1.72, 0.55, -0.4] } },
      { id: "air-filter", title: "فیلتر هوا", category: "filters", marker: [1.05, 0.82, 0.42], camera: { position: [2.5, 2.27, 1.91], target: [1.05, 0.6, 0.42] } },
      { id: "radiator", title: "رادیاتور و خنک‌کاری", category: "cooling", marker: [1.95, 0.84, 0.15], camera: { position: [3.55, 1.98, 1.32], target: [1.93, 0.6, 0.12] } },
      { id: "engine-block", title: "قطعات موتور", category: "engine", marker: [1.38, 0.9, 0.0], camera: { position: [3.08, 2.58, 1.09], target: [1.38, 0.55, 0] } },
      { id: "engine-oil", title: "روغن موتور", category: "oil", marker: [1.22, 0.92, -0.2], camera: { position: [2.77, 2.41, -1.01], target: [1.25, 0.6, -0.18] } },
    ],
  },
  {
    id: "wheel",
    title: "چرخ، ترمز و تعلیق",
    short: "چرخ و ترمز",
    description: "چرخ جدا شد تا ترمز و کمک‌فنر را ببینید. روی هر بخش بزنید.",
    category: "tires",
    marker: [1.35, 0.36, 1.02],
    normal: [0, 0, 1],
    camera: { position: [2.55, 0.85, 3.35], target: [1.35, 0.42, 1.05] },
    children: [
      { id: "tire", title: "لاستیک و رینگ", category: "tires", marker: [1.33, 0.62, 1.3], camera: { position: [2.58, 0.92, 4.03], target: [1.35, 0.38, 1.35] } },
      { id: "brakes", title: "ترمز (لنت و دیسک)", category: "brakes", marker: [1.52, 0.44, 0.95], camera: { position: [2.86, 0.71, 3.17], target: [1.38, 0.36, 0.85] } },
      { id: "suspension", title: "کمک‌فنر و جلوبندی", category: "suspension", marker: [1.35, 0.7, 0.66], camera: { position: [2.8, 1.24, 3.3], target: [1.35, 0.62, 0.72] } },
    ],
  },
  {
    id: "lights",
    title: "چراغ‌ها و روشنایی",
    short: "چراغ",
    description: "چراغ جلو، لامپ‌های هالوژن و LED و چراغ مه‌شکن.",
    category: "lighting",
    marker: [2.12, 0.68, 0.6],
    normal: [1, 0.2, 0.4],
    camera: { position: [4.1, 1.05, 2.05], target: [2.0, 0.62, 0.35] },
  },
  {
    id: "glass",
    title: "شیشه و برف‌پاک‌کن",
    short: "برف‌پاک‌کن",
    description: "تیغه برف‌پاک‌کن، موتور برف‌پاک‌کن و مایع شیشه‌شوی.",
    category: "wipers",
    marker: [0.62, 1.22, 0.3],
    normal: [0.8, 0.6, 0.2],
    camera: { position: [3.4, 2.15, 0.9], target: [0.45, 1.0, 0] },
  },
  {
    id: "exhaust",
    title: "سیستم اگزوز",
    short: "اگزوز",
    description: "منبع اگزوز، کاتالیست و لوله‌ها.",
    category: "exhaust",
    marker: [-2.32, 0.3, 0.45],
    normal: [-0.6, 0, 0.8],
    camera: { position: [-4.3, 0.95, 2.55], target: [-2.1, 0.35, 0.3] },
  },
];

export const zoneById = (id: string | null) => ZONES.find((z) => z.id === id);
export const subZoneById = (zone: Zone | undefined, id: string | null) => zone?.children?.find((c) => c.id === id);

export const HERO_CATEGORIES = [
  ...new Set(ZONES.flatMap((z) => [z.category, ...(z.children?.map((c) => c.category) ?? [])])),
] as CategorySlug[];

export const PAINTS = [
  { name: "قرمز آتشین", value: "#a3141c" },
  { name: "مشکی متالیک", value: "#16181d" },
  { name: "سفید صدفی", value: "#e9e9e6" },
  { name: "آبی نفتی", value: "#173a5e" },
  { name: "نقره‌ای", value: "#8d939b" },
];

/* ───────────────────────── خودروهای هیرو ───────────────────────── */

export type CarId = "dena" | "saipa-111";

export type HeroCar = {
  /** همان slug خودرو در کاتالوگ؛ محصولات پنل با آن فیلتر می‌شوند */
  id: CarId;
  name: string;
  maker: string;
  model: {
    url: string;
    /** موادی که با شیشه‌ی تیره‌ی هیرو جایگزین می‌شوند */
    glass: string[];
    /** موادی که در بخش «چراغ‌ها» روشن می‌شوند */
    lamps: string[];
  };
  /** مقیاس مختصات بخش‌ها و موتورخانه نسبت به خودروی مرجع ۴٫۳ متری */
  scale: Vec3;
  /** جای خودرو در صحنه */
  offset: Vec3;
  /** چرخش حول محور عمودی (رادیان) و قرینه شدن در جهت z؛ دو خودرو رو به روی هم هستند */
  rotY: number;
  mirror: boolean;
  paint: string;
  /** جعبه‌ی محدوده در مختصات محلی خودرو (برای کادربندی دوربین) */
  box: { min: Vec3; max: Vec3 };
};

export const HERO_CARS: HeroCar[] = [
  {
    id: "dena",
    name: "دنا",
    maker: "ایران‌خودرو",
    model: { url: "/models/dena.glb", glass: ["Glass.001"], lamps: ["Car light emitter cold", "Material.001", "Material.011"] },
    scale: [1, 1, 1],
    offset: [-2.05, 0, 2.05],
    rotY: 0.44,
    mirror: false,
    paint: PAINTS[0].value,
    box: { min: [-2.3, 0, -0.96], max: [2.28, 1.56, 0.96] },
  },
  {
    id: "saipa-111",
    name: "سایپا ۱۱۱",
    maker: "سایپا",
    model: { url: "/models/saipa-111.glb", glass: ["glass"], lamps: ["lightinside"] },
    scale: [0.86, 0.97, 0.92],
    offset: [2.05, 0, -2.05],
    rotY: -Math.PI / 2 - 0.44,
    mirror: true,
    paint: PAINTS[1].value,
    box: { min: [-1.81, 0, -0.89], max: [1.88, 1.45, 0.89] },
  },
];

export const carById = (id: CarId) => HERO_CARS.find((c) => c.id === id)!;

/** اصلاح دستی چند نقطه برای هر خودرو (مختصات نهایی، بدون مقیاس) */
const OVERRIDES: Partial<Record<CarId, Record<string, { marker?: Vec3; normal?: Vec3; camera?: View }>>> = {
  dena: {
    lights: { marker: [2.14, 0.72, 0.62] },
  },
};

/** تبدیل نقطه (یا بردار) از مختصات محلی خودرو به صحنه */
export function toWorld(car: HeroCar, p: Vec3, vector = false): Vec3 {
  const x = p[0];
  const z = car.mirror ? -p[2] : p[2];
  const c = Math.cos(car.rotY);
  const s = Math.sin(car.rotY);
  const w: Vec3 = [x * c + z * s, p[1], -x * s + z * c];
  return vector ? w : [w[0] + car.offset[0], w[1] + car.offset[1], w[2] + car.offset[2]];
}

export type Placed = { marker: Vec3; normal?: Vec3; camera: View };
const placedCache = new Map<string, Placed>();

/** موقعیت نشانگر و دوربین یک بخش، در مختصات صحنه */
export function place(car: CarId, item: SubZone & { normal?: Vec3 }): Placed {
  const key = `${car}:${item.id}`;
  const hit = placedCache.get(key);
  if (hit) return hit;
  const rig = carById(car);
  const k = rig.scale;
  const sc = (p: Vec3): Vec3 => [p[0] * k[0], p[1] * k[1], p[2] * k[2]];
  // نقطه‌ی هدف دوربین مقیاس می‌شود ولی زاویه و فاصله‌ی دوربین ثابت می‌ماند
  const target = sc(item.camera.target);
  let camera: View = { target, position: [0, 1, 2].map((i) => target[i] + item.camera.position[i] - item.camera.target[i]) as Vec3 };
  let marker = sc(item.marker);
  let normal = item.normal;
  const o = OVERRIDES[car]?.[item.id];
  if (o) {
    marker = o.marker ?? marker;
    normal = o.normal ?? normal;
    camera = o.camera ?? camera;
  }
  const w = (p: Vec3) => toWorld(rig, p);
  const out = {
    marker: w(marker),
    normal: normal && toWorld(rig, normal, true),
    camera: { position: w(camera.position), target: w(camera.target) },
  };
  placedCache.set(key, out);
  return out;
}
