import type { Product } from "./types";

/**
 * داده‌ی نمونه‌ی کاتالوگ.
 * در اتصال به بک‌اند، این فایل با فراخوانی API جایگزین می‌شود و امضای توابع
 * در `src/lib/catalog.ts` ثابت می‌ماند.
 */
const ALL_IKCO = ["peugeot-206", "peugeot-207", "peugeot-405", "pars", "samand", "dena"];
const TU5 = ["peugeot-206", "peugeot-207", "pars", "dena"];
const SAIPA = ["pride", "saipa-111", "tiba", "quick"];

type Seed = Omit<Product, "id" | "tags" | "createdAt" | "reviews" | "rating"> &
  Partial<Pick<Product, "tags" | "createdAt" | "reviews" | "rating">>;

let seq = 0;
const p = (s: Seed): Product => {
  seq += 1;
  return {
    id: `p${String(seq).padStart(3, "0")}`,
    tags: [],
    rating: 4.4,
    reviews: 18,
    createdAt: `2026-${String(((seq * 7) % 11) + 1).padStart(2, "0")}-${String(((seq * 5) % 27) + 1).padStart(2, "0")}`,
    ...s,
  };
};

export const PRODUCTS: Product[] = [
  // ───────── فیلترها
  p({ slug: "oil-filter-sakura-c1809", name: "فیلتر روغن ساکورا C-1809", brand: "Sakura", category: "filters", price: 420000, compareAt: 480000, stock: 64, partNumber: "C-1809", cars: ALL_IKCO, origin: "اندونزی", warranty: "ضمانت اصالت", art: "filter", rating: 4.8, reviews: 212, tags: ["bestseller", "original"],
    specs: [["نوع", "فیلتر روغن پیچی"], ["ارتفاع", "۷۶ میلی‌متر"], ["قطر بیرونی", "۷۶ میلی‌متر"], ["رزوه", "M20×1.5"], ["دریچه‌ی آنتی‌درین", "دارد"]],
    description: "فیلتر روغن ساکورا با کاغذ سلولزی چندلایه، ذرات ریز فلزی و دوده را از روغن جدا می‌کند و با دریچه‌ی آنتی‌درین از خشک‌کار شدن موتور در لحظه‌ی استارت جلوگیری می‌کند." }),
  p({ slug: "air-filter-mann-c2201", name: "فیلتر هوا مان C-2201", brand: "MANN-FILTER", category: "filters", price: 690000, stock: 31, partNumber: "C 2201", cars: TU5, origin: "آلمان", warranty: "ضمانت اصالت", art: "air-filter", rating: 4.7, reviews: 96, tags: ["original"],
    specs: [["نوع", "پنلی"], ["طول", "۲۸۸ میلی‌متر"], ["عرض", "۲۱۶ میلی‌متر"], ["جنس", "کاغذ مصنوعی چندلایه"]],
    description: "فیلتر هوای مان با بازدهی جذب بالای ۹۹٪، جریان هوای پایدار به موتور می‌رساند و مصرف سوخت را بهینه نگه می‌دارد." }),
  p({ slug: "cabin-filter-bosch-carbon", name: "فیلتر کابین کربنی بوش", brand: "Bosch", category: "filters", price: 540000, compareAt: 620000, stock: 22, partNumber: "1 987 432 397", cars: ["peugeot-206", "peugeot-207", "dena"], origin: "آلمان", warranty: "ضمانت اصالت", art: "air-filter", tags: ["new"],
    specs: [["نوع", "کربن فعال"], ["حذف بو", "دارد"], ["حذف گرده", "تا ۹۸٪"]],
    description: "فیلتر کابین کربن فعال بوش علاوه بر گردوغبار، بو و گازهای آلاینده را هم جذب می‌کند؛ مناسب رانندگی در شهرهای آلوده." }),
  p({ slug: "fuel-filter-isaco-405", name: "فیلتر بنزین ایساکو", brand: "ISACO", category: "filters", price: 310000, stock: 80, partNumber: "1640101399", cars: ["peugeot-405", "pars", "samand"], origin: "ایران", warranty: "ضمانت اصالت", art: "filter",
    specs: [["نوع", "داخل خطی"], ["فشار کاری", "تا ۶ بار"]],
    description: "فیلتر بنزین اصلی ایساکو برای حفاظت از انژکتورها و پمپ بنزین در برابر ناخالصی‌های سوخت." }),
  p({ slug: "oil-filter-mahle-oc1", name: "فیلتر روغن ماهله OC 1", brand: "MAHLE", category: "filters", price: 560000, stock: 15, partNumber: "OC 1", cars: SAIPA, origin: "آلمان", warranty: "ضمانت اصالت", art: "filter", rating: 4.9, reviews: 41,
    specs: [["نوع", "فیلتر روغن پیچی"], ["ارتفاع", "۸۶ میلی‌متر"], ["رزوه", "M20×1.5"]],
    description: "فیلتر روغن ماهله با بدنه‌ی فلزی مقاوم و کاغذ فیلتر با ظرفیت نگهداری بالا برای سرویس‌های طولانی." }),

  // ───────── باتری
  p({ slug: "battery-varta-60ah", name: "باتری واریان ۶۰ آمپر سیلد", brand: "Varta", category: "battery", price: 6850000, compareAt: 7400000, stock: 12, partNumber: "D24-60", cars: [...ALL_IKCO, "l90"], origin: "آلمان", warranty: "۱۸ ماه گارانتی تعویض", art: "battery", rating: 4.8, reviews: 134, tags: ["bestseller"],
    specs: [["ظرفیت", "۶۰ آمپر ساعت"], ["CCA", "۵۴۰ آمپر"], ["ولتاژ", "۱۲ ولت"], ["نوع", "سیلد (بدون نیاز به آب)"], ["ابعاد", "۲۴۲×۱۷۵×۱۹۰"]],
    description: "باتری سیلد واریان با فناوری کلسیم-کلسیم، استارت مطمئن در هوای سرد و عمر طولانی؛ بدون نیاز به سرویس و افزودن آب مقطر." }),
  p({ slug: "battery-atlas-45ah", name: "باتری اطلس ۴۵ آمپر", brand: "Atlas BX", category: "battery", price: 4950000, stock: 20, partNumber: "BX-45", cars: SAIPA, origin: "کره جنوبی", warranty: "۱۲ ماه گارانتی", art: "battery", rating: 4.6, reviews: 77,
    specs: [["ظرفیت", "۴۵ آمپر ساعت"], ["CCA", "۴۱۰ آمپر"], ["ولتاژ", "۱۲ ولت"]],
    description: "باتری اطلس بی‌ایکس با شاخص شارژ چشمی، مناسب خودروهای سواری کوچک و مصرف روزانه‌ی شهری." }),
  p({ slug: "battery-saba-74ah", name: "باتری صبا ۷۴ آمپر اتمی", brand: "Saba Battery", category: "battery", price: 7650000, stock: 6, partNumber: "SB-74", cars: ["samand", "pars", "peugeot-405"], origin: "ایران", warranty: "۱۸ ماه گارانتی", art: "battery", tags: ["new"],
    specs: [["ظرفیت", "۷۴ آمپر ساعت"], ["CCA", "۶۸۰ آمپر"], ["ولتاژ", "۱۲ ولت"]],
    description: "باتری اتمی صبا با جریان راه‌اندازی بالا، انتخابی مطمئن برای خودروهای با مصرف برق زیاد." }),

  // ───────── موتور
  p({ slug: "spark-plug-ngk-bkr6e", name: "شمع موتور NGK BKR6E (بسته ۴ عددی)", brand: "NGK", category: "engine", price: 980000, compareAt: 1150000, stock: 48, partNumber: "BKR6E", cars: [...ALL_IKCO, ...SAIPA], origin: "ژاپن", warranty: "ضمانت اصالت", art: "spark-plug", rating: 4.9, reviews: 301, tags: ["bestseller", "original"],
    specs: [["نوع الکترود", "نیکل"], ["درجه‌ی حرارتی", "۶"], ["فاصله‌ی دهانه", "۰٫۸ میلی‌متر"], ["تعداد در بسته", "۴ عدد"]],
    description: "شمع‌های NGK با جرقه‌ی قوی و پایدار، احتراق کامل‌تر، شتاب بهتر و مصرف سوخت کمتر را به همراه دارند." }),
  p({ slug: "timing-belt-kit-gates-tu5", name: "کیت تسمه تایم گیتس موتور TU5", brand: "Gates", category: "engine", price: 3450000, stock: 9, partNumber: "K015603XS", cars: TU5, origin: "بلژیک", warranty: "۲۰٬۰۰۰ کیلومتر", art: "belt", rating: 4.8, reviews: 58, tags: ["original"],
    specs: [["محتویات", "تسمه + بلبرینگ هرزگرد + سفت‌کن"], ["تعداد دندانه", "۱۳۴"], ["عرض", "۲۵ میلی‌متر"]],
    description: "کیت کامل تسمه تایم گیتس؛ تعویض به‌موقع تسمه تایم از برخورد سوپاپ و پیستون و هزینه‌ی سنگین تعمیر موتور جلوگیری می‌کند." }),
  p({ slug: "head-gasket-elring-xu7", name: "واشر سرسیلندر الرینگ XU7", brand: "Elring", category: "engine", price: 1850000, stock: 14, partNumber: "268.920", cars: ["peugeot-405", "pars", "samand"], origin: "آلمان", warranty: "ضمانت اصالت", art: "belt",
    specs: [["جنس", "چندلایه فلزی (MLS)"], ["ضخامت", "۱٫۲ میلی‌متر"]],
    description: "واشر سرسیلندر چندلایه‌ی فلزی الرینگ با آب‌بندی کامل در دما و فشار بالا." }),
  p({ slug: "coil-pack-bosch", name: "کوئل دوبل بوش", brand: "Bosch", category: "engine", price: 2650000, compareAt: 2900000, stock: 11, partNumber: "0 221 503 485", cars: ["peugeot-206", "peugeot-405", "pars"], origin: "آلمان", warranty: "۶ ماه گارانتی", art: "spark-plug", tags: ["new"],
    specs: [["ولتاژ خروجی", "تا ۳۰ کیلوولت"], ["تعداد خروجی", "۴"]],
    description: "کوئل بوش با سیم‌پیچی دقیق، جرقه‌ی یکنواخت در همه‌ی سیلندرها و رفع لرزش و ریپ زدن موتور." }),
  p({ slug: "engine-mount-isaco", name: "دسته موتور ایساکو", brand: "ISACO", category: "engine", price: 1250000, stock: 25, partNumber: "1806.47", cars: ["peugeot-206", "peugeot-207"], origin: "ایران", warranty: "۶ ماه گارانتی", art: "arm",
    specs: [["محل نصب", "سمت راست"], ["جنس", "لاستیک تقویت‌شده + فلز"]],
    description: "دسته موتور اصلی ایساکو برای کاهش لرزش موتور و انتقال کمتر صدا به داخل کابین." }),

  // ───────── خنک‌کاری
  p({ slug: "radiator-valeo-206", name: "رادیاتور آب والئو", brand: "Valeo", category: "cooling", price: 5400000, stock: 7, partNumber: "732 907", cars: ["peugeot-206", "peugeot-207"], origin: "فرانسه", warranty: "۱۲ ماه گارانتی", art: "radiator", rating: 4.7, reviews: 39, tags: ["original"],
    specs: [["جنس هسته", "آلومینیوم"], ["مخازن", "پلاستیک تقویت‌شده"], ["ابعاد هسته", "۵۸۰×۳۸۰ میلی‌متر"]],
    description: "رادیاتور والئو با هسته‌ی آلومینیومی و راندمان انتقال حرارت بالا؛ مناسب تابستان‌های گرم و ترافیک شهری." }),
  p({ slug: "thermostat-wahler-89c", name: "ترموستات والر ۸۹ درجه", brand: "Wahler", category: "cooling", price: 890000, stock: 30, partNumber: "4205.89D", cars: TU5, origin: "آلمان", warranty: "۶ ماه گارانتی", art: "pump",
    specs: [["دمای بازشدن", "۸۹ درجه"], ["واشر", "دارد"]],
    description: "ترموستات والر دمای موتور را در محدوده‌ی بهینه نگه می‌دارد و از گرم شدن دیرهنگام یا جوش آوردن جلوگیری می‌کند." }),
  p({ slug: "water-pump-gmb", name: "واتر پمپ GMB", brand: "GMB", category: "cooling", price: 2150000, stock: 10, partNumber: "GWPE-09A", cars: ["peugeot-405", "pars", "samand"], origin: "ژاپن", warranty: "۱۲ ماه گارانتی", art: "pump",
    specs: [["پروانه", "فلزی"], ["بلبرینگ", "دوبل آب‌بندی‌شده"]],
    description: "واتر پمپ GMB با پروانه‌ی فلزی و بلبرینگ آب‌بندی‌شده برای گردش مطمئن مایع خنک‌کننده." }),
  p({ slug: "coolant-behran-4l", name: "ضدیخ و ضدجوش بهران ۴ لیتری", brand: "Behran", category: "cooling", price: 520000, compareAt: 580000, stock: 90, partNumber: "BR-AF4", cars: [...ALL_IKCO, ...SAIPA, "l90"], origin: "ایران", warranty: "ضمانت اصالت", art: "coolant", rating: 4.5, reviews: 120, tags: ["bestseller"],
    specs: [["حجم", "۴ لیتر"], ["پایه", "اتیلن گلیکول"], ["نسبت اختلاط", "۵۰٪ با آب"]],
    description: "ضدیخ بهران با افزودنی‌های ضدخوردگی، از رادیاتور و واتر پمپ در برابر رسوب و زنگ‌زدگی محافظت می‌کند." }),

  // ───────── روغن
  p({ slug: "engine-oil-castrol-10w40", name: "روغن موتور کاسترول مگناتک 10W-40 (۴ لیتر)", brand: "Castrol", category: "oil", price: 2950000, compareAt: 3250000, stock: 40, partNumber: "MAGNATEC-10W40", cars: [...ALL_IKCO, ...SAIPA, "l90"], origin: "انگلستان", warranty: "ضمانت اصالت", art: "oil", rating: 4.8, reviews: 188, tags: ["bestseller", "original"],
    specs: [["گرانروی", "10W-40"], ["استاندارد", "API SN / ACEA A3/B4"], ["حجم", "۴ لیتر"], ["نوع", "نیمه‌سنتتیک"]],
    description: "روغن مگناتک با مولکول‌های هوشمند که از همان لحظه‌ی استارت به قطعات موتور می‌چسبند و سایش را تا ۵۰٪ کاهش می‌دهند." }),
  p({ slug: "engine-oil-behran-super-pishtaz", name: "روغن موتور بهران سوپر پیشتاز 20W-50", brand: "Behran", category: "oil", price: 1450000, stock: 75, partNumber: "SP-20W50", cars: [...ALL_IKCO, ...SAIPA], origin: "ایران", warranty: "ضمانت اصالت", art: "oil",
    specs: [["گرانروی", "20W-50"], ["استاندارد", "API SL"], ["حجم", "۴ لیتر"]],
    description: "روغن موتور اقتصادی و پرمصرف بهران، مناسب موتورهای با کارکرد بالا و آب‌وهوای گرم." }),
  p({ slug: "brake-fluid-bosch-dot4", name: "روغن ترمز بوش DOT4", brand: "Bosch", category: "oil", price: 380000, stock: 55, partNumber: "1 987 479 106", cars: [...ALL_IKCO, ...SAIPA, "l90"], origin: "آلمان", warranty: "ضمانت اصالت", art: "coolant", tags: ["new"],
    specs: [["استاندارد", "DOT 4"], ["نقطه‌ی جوش", "۲۶۵ درجه"], ["حجم", "۵۰۰ میلی‌لیتر"]],
    description: "روغن ترمز بوش با نقطه‌ی جوش بالا برای ترمزگیری مطمئن در شرایط سخت و ترمزهای پی‌درپی." }),

  // ───────── لاستیک و رینگ
  p({ slug: "tire-kavir-185-65r14", name: "لاستیک کویر تایر 185/65R14 KB44", brand: "Kavir Tire", category: "tires", price: 2850000, stock: 36, partNumber: "KB44-1856514", cars: ["peugeot-405", "pars", "samand", "peugeot-206"], origin: "ایران", warranty: "۵ سال گارانتی", art: "tire", rating: 4.5, reviews: 64, tags: ["bestseller"],
    specs: [["سایز", "185/65R14"], ["شاخص بار", "86"], ["شاخص سرعت", "H (۲۱۰ کیلومتر)"], ["نوع", "تیوبلس چهارفصل"]],
    description: "لاستیک کویر با آج چهارفصل و چسبندگی مناسب روی سطح خیس؛ ترکیبی از دوام و سواری آرام." }),
  p({ slug: "tire-yokohama-195-55r15", name: "لاستیک یوکوهاما 195/55R15 BluEarth", brand: "Yokohama", category: "tires", price: 4650000, compareAt: 4950000, stock: 16, partNumber: "AE01-1955515", cars: ["peugeot-207", "dena"], origin: "ژاپن", warranty: "۵ سال گارانتی", art: "tire", rating: 4.9, reviews: 27, tags: ["original"],
    specs: [["سایز", "195/55R15"], ["شاخص بار", "85"], ["شاخص سرعت", "V"], ["برچسب مصرف", "B"]],
    description: "لاستیک بلوارث یوکوهاما با مقاومت غلتشی پایین برای مصرف سوخت کمتر و صدای کمتر در جاده." }),
  p({ slug: "rim-aluminum-15-sport", name: "رینگ آلومینیومی اسپرت سایز ۱۵", brand: "Moradi Select", category: "tires", price: 3200000, stock: 8, partNumber: "MS-R15-4X108", cars: ["peugeot-206", "peugeot-207", "peugeot-405", "pars"], origin: "چین", warranty: "۱۲ ماه گارانتی رنگ", art: "rim", tags: ["new"],
    specs: [["سایز", "۱۵ اینچ"], ["PCD", "4×108"], ["آفست", "ET25"], ["جنس", "آلیاژ آلومینیوم"]],
    description: "رینگ آلومینیومی سبک با طراحی پنج‌پره‌ی اسپرت؛ کاهش وزن غیرفنری و ظاهری چشمگیر." }),

  // ───────── ترمز
  p({ slug: "brake-pad-trw-front-206", name: "لنت ترمز جلو TRW", brand: "TRW", category: "brakes", price: 1650000, compareAt: 1890000, stock: 42, partNumber: "GDB1464", cars: ["peugeot-206", "peugeot-207", "peugeot-405", "pars"], origin: "آلمان", warranty: "ضمانت اصالت", art: "brake-pad", rating: 4.8, reviews: 157, tags: ["bestseller", "original"],
    specs: [["محور", "جلو"], ["ضخامت", "۱۸ میلی‌متر"], ["سنسور سایش", "ندارد"], ["ترکیب", "سرامیکی کم‌گرد"]],
    description: "لنت سرامیکی TRW با ترمزگیری بی‌صدا، گرد ترمز کم و عمر طولانی؛ مناسب رانندگی شهری و جاده‌ای." }),
  p({ slug: "brake-disc-brembo-front", name: "دیسک ترمز جلو برمبو (جفت)", brand: "Brembo", category: "brakes", price: 4250000, stock: 12, partNumber: "09.5843.11", cars: ["peugeot-206", "peugeot-207", "peugeot-405", "pars"], origin: "ایتالیا", warranty: "ضمانت اصالت", art: "brake-disc", rating: 4.9, reviews: 44, tags: ["original"],
    specs: [["قطر", "۲۶۶ میلی‌متر"], ["ضخامت", "۲۰٫۸ میلی‌متر"], ["نوع", "تهویه‌دار"], ["تعداد", "۲ عدد"]],
    description: "دیسک‌های تهویه‌دار برمبو با پوشش ضدزنگ، دفع حرارت عالی و جلوگیری از لرزش پدال ترمز." }),
  p({ slug: "brake-pad-pride-rear", name: "لنت ترمز عقب کفشکی پراید", brand: "Pars Lent", category: "brakes", price: 690000, stock: 70, partNumber: "PL-PR-R", cars: SAIPA, origin: "ایران", warranty: "ضمانت اصالت", art: "brake-pad",
    specs: [["محور", "عقب"], ["نوع", "کفشکی"]],
    description: "لنت کفشکی عقب پارس لنت، تولید داخل با استاندارد خودروساز." }),
  p({ slug: "brake-caliper-kit-ate", name: "کیت تعمیر کالیپر ATE", brand: "ATE", category: "brakes", price: 950000, stock: 18, partNumber: "13.0441-5702.2", cars: ["peugeot-405", "pars", "samand"], origin: "آلمان", warranty: "ضمانت اصالت", art: "brake-disc",
    specs: [["محتویات", "گردگیر، اورینگ، پین راهنما"]],
    description: "کیت تعمیر کالیپر ATE برای رفع گیرپاژ و نشتی کالیپر ترمز." }),

  // ───────── جلوبندی
  p({ slug: "shock-absorber-sachs-front", name: "کمک فنر جلو ساکس گازی", brand: "SACHS", category: "suspension", price: 3850000, compareAt: 4200000, stock: 14, partNumber: "313 449", cars: ["peugeot-206", "peugeot-207"], origin: "آلمان", warranty: "۲ سال گارانتی", art: "shock", rating: 4.8, reviews: 71, tags: ["bestseller", "original"],
    specs: [["نوع", "گازی دوجداره"], ["محور", "جلو"], ["تعداد", "۱ عدد"]],
    description: "کمک‌فنر گازی ساکس، کنترل بهتر فرمان، ترمزگیری کوتاه‌تر و سواری نرم روی دست‌اندازها." }),
  p({ slug: "control-arm-isaco-405", name: "طبق جلو ایساکو", brand: "ISACO", category: "suspension", price: 2350000, stock: 20, partNumber: "3520.N8", cars: ["peugeot-405", "pars", "samand"], origin: "ایران", warranty: "۶ ماه گارانتی", art: "arm",
    specs: [["محل نصب", "جلو چپ/راست"], ["سیبک", "پرسی همراه طبق"]],
    description: "طبق اصلی ایساکو همراه با سیبک و بوش؛ رفع صدای جلوبندی و کشش فرمان." }),
  p({ slug: "coil-spring-lesjofors", name: "فنر لول جلو لزفورس", brand: "Lesjöfors", category: "suspension", price: 1950000, stock: 9, partNumber: "4056813", cars: ["peugeot-206", "peugeot-207", "dena"], origin: "سوئد", warranty: "۲ سال گارانتی", art: "shock", tags: ["new"],
    specs: [["قطر سیم", "۱۲٫۵ میلی‌متر"], ["طول آزاد", "۳۶۰ میلی‌متر"]],
    description: "فنر لول سوئدی لزفورس با فولاد آلیاژی و پوشش پودری، بدون نشست در طول زمان." }),

  // ───────── چراغ
  p({ slug: "headlight-valeo-206-left", name: "چراغ جلو چپ والئو", brand: "Valeo", category: "lighting", price: 3650000, stock: 6, partNumber: "088 787", cars: ["peugeot-206"], origin: "فرانسه", warranty: "۶ ماه گارانتی", art: "headlight", rating: 4.6, reviews: 22, tags: ["original"],
    specs: [["سمت", "چپ"], ["نوع لامپ", "H4"], ["موتور تنظیم نور", "دارد"]],
    description: "چراغ جلو والئو با طلق شفاف ضدزردی و رفلکتور دقیق برای پرتاب نور استاندارد." }),
  p({ slug: "bulb-osram-h4-night-breaker", name: "لامپ هالوژن اسرام H4 نایت بریکر (جفت)", brand: "OSRAM", category: "lighting", price: 1150000, compareAt: 1300000, stock: 52, partNumber: "64193NL", cars: [...ALL_IKCO, ...SAIPA, "l90"], origin: "آلمان", warranty: "ضمانت اصالت", art: "bulb", rating: 4.8, reviews: 143, tags: ["bestseller"],
    specs: [["نوع", "H4"], ["توان", "۶۰/۵۵ وات"], ["افزایش نور", "تا ۱۵۰٪"], ["تعداد", "۲ عدد"]],
    description: "لامپ نایت بریکر اسرام تا ۱۵۰٪ نور بیشتر و ۱۵۰ متر پرتاب بلندتر؛ دید بهتر در جاده‌های تاریک." }),
  p({ slug: "led-headlight-philips-h7", name: "لامپ LED فیلیپس H7 اولترینون", brand: "Philips", category: "lighting", price: 3950000, stock: 10, partNumber: "11972U3022X2", cars: ["peugeot-207", "dena", "l90"], origin: "هلند", warranty: "۲ سال گارانتی", art: "bulb", tags: ["new"],
    specs: [["نوع", "H7 LED"], ["دمای رنگ", "۶۰۰۰ کلوین"], ["توان", "۱۶ وات"]],
    description: "لامپ LED فیلیپس با نور سفید روز و مصرف انرژی بسیار کم، نصب آسان و بدون نیاز به سیم‌کشی اضافه." }),
  p({ slug: "fog-light-hella", name: "چراغ مه‌شکن هلا", brand: "HELLA", category: "lighting", price: 2450000, stock: 7, partNumber: "1N0 010 456", cars: ["peugeot-405", "pars", "samand"], origin: "آلمان", warranty: "۶ ماه گارانتی", art: "headlight",
    specs: [["نوع لامپ", "H11"], ["قطر", "۹۰ میلی‌متر"]],
    description: "چراغ مه‌شکن هلا با پرتوی پهن و کم‌ارتفاع برای دید بهتر در مه و باران." }),

  // ───────── اگزوز
  p({ slug: "muffler-rear-206", name: "منبع اگزوز عقب", brand: "Moradi Select", category: "exhaust", price: 1750000, stock: 11, partNumber: "MS-EX-206R", cars: ["peugeot-206", "peugeot-207"], origin: "ایران", warranty: "۶ ماه گارانتی", art: "muffler",
    specs: [["جنس", "فولاد آلومینایز"], ["نوع", "منبع انتهایی"]],
    description: "منبع اگزوز با فولاد آلومینایز مقاوم در برابر زنگ‌زدگی و کاهش مؤثر صدای موتور." }),
  p({ slug: "catalytic-converter-eberspacher", name: "کاتالیست اگزوز ابرشپاخر", brand: "Eberspächer", category: "exhaust", price: 12500000, stock: 3, partNumber: "EB-CAT-TU5", cars: TU5, origin: "آلمان", warranty: "۱۲ ماه گارانتی", art: "muffler", tags: ["original"],
    specs: [["استاندارد", "یورو ۵"], ["هسته", "سرامیکی"]],
    description: "کاتالیست یورو ۵ ابرشپاخر برای کاهش آلاینده‌ها و قبولی در معاینه فنی." }),

  // ───────── برف‌پاک‌کن
  p({ slug: "wiper-bosch-aerotwin", name: "تیغه برف‌پاک‌کن بوش ایروتوین (جفت)", brand: "Bosch", category: "wipers", price: 1350000, compareAt: 1500000, stock: 33, partNumber: "A 296 S", cars: ["peugeot-206", "peugeot-207", "dena", "l90"], origin: "آلمان", warranty: "ضمانت اصالت", art: "wiper", rating: 4.7, reviews: 85, tags: ["bestseller"],
    specs: [["نوع", "بدون استخوان (فلت)"], ["طول", "۶۵۰ + ۴۰۰ میلی‌متر"], ["تعداد", "۲ عدد"]],
    description: "تیغه‌های فلت ایروتوین با فشار یکنواخت روی شیشه، پاک کردن بی‌صدا و بدون رگه." }),
  p({ slug: "wiper-motor-valeo", name: "موتور برف‌پاک‌کن والئو", brand: "Valeo", category: "wipers", price: 2950000, stock: 5, partNumber: "579 731", cars: ["peugeot-405", "pars"], origin: "فرانسه", warranty: "۶ ماه گارانتی", art: "pump",
    specs: [["ولتاژ", "۱۲ ولت"], ["سرعت", "دو سرعته + متناوب"]],
    description: "موتور برف‌پاک‌کن والئو با گیربکس فلزی و عملکرد بی‌صدا." }),
  p({ slug: "washer-fluid-sonax", name: "مایع شیشه‌شوی سوناکس ۲ لیتری", brand: "SONAX", category: "wipers", price: 290000, stock: 60, partNumber: "SX-338", cars: [...ALL_IKCO, ...SAIPA, "l90"], origin: "آلمان", warranty: "ضمانت اصالت", art: "coolant", tags: ["new"],
    specs: [["حجم", "۲ لیتر"], ["ضدیخ", "تا ۲۰- درجه"]],
    description: "مایع شیشه‌شوی سوناکس با فرمول ضدچربی و ضدیخ، بدون آسیب به رنگ و لاستیک تیغه." }),
];
