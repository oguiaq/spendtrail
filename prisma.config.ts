import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Sem env(): gerar o cliente não precisa de banco, só as migrações precisam.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
