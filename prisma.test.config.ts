import "dotenv/config";
import { defineConfig, env } from "prisma/config";

/** Prepara o banco de testes. Um arquivo próprio funciona em qualquer terminal. */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: env("TEST_DATABASE_URL") },
});
