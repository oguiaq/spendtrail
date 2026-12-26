import { afterAll, beforeEach, inject } from "vitest";
import { createPrismaClient } from "@/server/create-client";

/** Banco de testes, esvaziado antes de cada teste. */
export const db = createPrismaClient(inject("databaseUrl"));

beforeEach(async () => {
  // Apagar as contas leva junto as importações e as transações.
  await db.account.deleteMany();
  await db.categoryRule.deleteMany();
});

afterAll(() => db.$disconnect());
