import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { PRODUCTS } from "../src/lib/data/products";
import { hashPassword } from "../src/lib/server/password";

/**
 * Seed: legt den Beispielkatalog an (nur fehlende Produkte, bestehende bleiben unverändert)
 * und erstellt bzw. befördert das Admin-Konto aus ADMIN_PHONE / ADMIN_PASSWORD.
 */
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

async function main() {
  let created = 0;
  for (const p of PRODUCTS) {
    const exists = await db.product.findUnique({ where: { id: p.id }, select: { id: true } });
    if (exists) continue;
    await db.product.create({
      data: { ...p, compareAt: p.compareAt ?? null, specs: p.specs, createdAt: new Date(p.createdAt) },
    });
    created++;
  }
  console.log(`Produkte: ${created} neu, ${PRODUCTS.length - created} bereits vorhanden`);

  const phone = process.env.ADMIN_PHONE;
  const password = process.env.ADMIN_PASSWORD;
  if (phone && password) {
    const name = process.env.ADMIN_NAME || "مدیر فروشگاه";
    const user = await db.user.findUnique({ where: { phone } });
    if (user) {
      await db.user.update({ where: { phone }, data: { role: "ADMIN" } });
      console.log(`Admin: ${phone} (bestehendes Konto befördert)`);
    } else {
      await db.user.create({ data: { name, phone, hash: await hashPassword(password), role: "ADMIN" } });
      console.log(`Admin: ${phone} angelegt`);
    }
  } else {
    console.log("Admin: ADMIN_PHONE/ADMIN_PASSWORD nicht gesetzt – übersprungen");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
