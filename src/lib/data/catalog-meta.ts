import type { Car, Category } from "./types";

export const CATEGORIES: Category[] = [
  { slug: "engine", name: "قطعات موتور", short: "موتور", art: "belt", description: "تسمه تایم، شمع، واشر سرسیلندر و قطعات داخلی موتور از برندهای معتبر با ضمانت اصالت." },
  { slug: "filters", name: "فیلترها", short: "فیلتر", art: "filter", description: "فیلتر روغن، فیلتر هوا، فیلتر کابین و فیلتر بنزین مناسب سرویس دوره‌ای خودرو." },
  { slug: "battery", name: "باتری خودرو", short: "باتری", art: "battery", description: "باتری‌های اتمی و سیلد با آمپرهای مختلف، تست‌شده و دارای گارانتی تعویض." },
  { slug: "cooling", name: "سیستم خنک‌کاری", short: "خنک‌کاری", art: "radiator", description: "رادیاتور، ترموستات، واتر پمپ و ضدیخ برای جلوگیری از جوش آوردن موتور." },
  { slug: "oil", name: "روغن و مایعات", short: "روغن", art: "oil", description: "روغن موتور، روغن گیربکس، روغن ترمز و مایعات ضروری خودرو." },
  { slug: "tires", name: "لاستیک و رینگ", short: "لاستیک", art: "tire", description: "لاستیک‌های چهارفصل و رینگ‌های آلومینیومی در سایزهای پرکاربرد." },
  { slug: "brakes", name: "سیستم ترمز", short: "ترمز", art: "brake-disc", description: "لنت، دیسک، کالیپر و قطعات ترمز؛ ایمنی شما اولویت ماست." },
  { slug: "suspension", name: "جلوبندی و تعلیق", short: "جلوبندی", art: "shock", description: "کمک‌فنر، طبق، سیبک و فنر لول برای سواری نرم و پایدار." },
  { slug: "lighting", name: "چراغ و روشنایی", short: "چراغ", art: "headlight", description: "چراغ جلو، چراغ مه‌شکن، لامپ هالوژن و LED با نور استاندارد." },
  { slug: "exhaust", name: "سیستم اگزوز", short: "اگزوز", art: "muffler", description: "منبع اگزوز، کاتالیست و لوله‌ی اگزوز با استاندارد آلایندگی." },
  { slug: "wipers", name: "شیشه و برف‌پاک‌کن", short: "برف‌پاک‌کن", art: "wiper", description: "تیغه برف‌پاک‌کن، موتور برف‌پاک‌کن و مایع شیشه‌شوی." },
  { slug: "other", name: "سایر قطعات", short: "سایر", art: "belt", description: "سایر قطعات و لوازم یدکی خودروهای ایران‌خودرو و سایپا." },
];

export const CARS: Car[] = [
  { slug: "peugeot-206", name: "پژو ۲۰۶", maker: "ایران‌خودرو" },
  { slug: "peugeot-207", name: "پژو ۲۰۷", maker: "ایران‌خودرو" },
  { slug: "peugeot-405", name: "پژو ۴۰۵", maker: "ایران‌خودرو" },
  { slug: "pars", name: "پژو پارس", maker: "ایران‌خودرو" },
  { slug: "samand", name: "سمند", maker: "ایران‌خودرو" },
  { slug: "dena", name: "دنا", maker: "ایران‌خودرو" },
  { slug: "pride", name: "پراید", maker: "سایپا" },
  { slug: "saipa-111", name: "سایپا ۱۱۱", maker: "سایپا" },
  { slug: "tiba", name: "تیبا", maker: "سایپا" },
  { slug: "quick", name: "کوییک", maker: "سایپا" },
  { slug: "l90", name: "رنو ال۹۰", maker: "پارس‌خودرو" },
];

/** خودروسازها برای منوی اصلی و فیلتر «maker» */
export const MAKERS = [
  { slug: "ikco", name: "ایران‌خودرو", latin: "IKCO" },
  { slug: "saipa", name: "سایپا", latin: "SAIPA" },
] as const;
export type MakerSlug = (typeof MAKERS)[number]["slug"];
export const makerBySlug = (slug: string) => MAKERS.find((m) => m.slug === slug);
export const carsOfMaker = (slug: string) => {
  const maker = makerBySlug(slug);
  return maker ? CARS.filter((c) => c.maker === maker.name) : [];
};

export const PROVINCES = [
  "تهران", "البرز", "اصفهان", "فارس", "خراسان رضوی", "آذربایجان شرقی", "آذربایجان غربی", "اردبیل",
  "ایلام", "بوشهر", "چهارمحال و بختیاری", "خراسان جنوبی", "خراسان شمالی", "خوزستان", "زنجان",
  "سمنان", "سیستان و بلوچستان", "قزوین", "قم", "کردستان", "کرمان", "کرمانشاه", "کهگیلویه و بویراحمد",
  "گلستان", "گیلان", "لرستان", "مازندران", "مرکزی", "هرمزگان", "همدان", "یزد",
];

export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
export const carBySlug = (slug: string) => CARS.find((c) => c.slug === slug);
