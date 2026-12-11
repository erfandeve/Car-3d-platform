import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  // process.env statt env(): `prisma generate` (postinstall) läuft auch ohne Datenbank-URL
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
