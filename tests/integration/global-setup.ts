import "dotenv/config";
import type { TestProject } from "vitest/node";
import { startPostgres } from "../../scripts/embedded-postgres.mjs";

declare module "vitest" {
  interface ProvidedContext {
    databaseUrl: string;
  }
}

/**
 * Usa o banco de TEST_DATABASE_URL, como no CI. Sem ele, sobe um PostgreSQL
 * embutido e vazio. Nunca usa DATABASE_URL: ali ficam os dados reais do usuário.
 */
export default async function setup(project: TestProject) {
  if (process.env.TEST_DATABASE_URL) {
    project.provide("databaseUrl", process.env.TEST_DATABASE_URL);
    return;
  }
  const postgres = await startPostgres();
  project.provide("databaseUrl", postgres.url);
  await postgres.migrate();
  return postgres.stop;
}
