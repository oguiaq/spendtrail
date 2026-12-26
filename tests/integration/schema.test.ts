import "dotenv/config";
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/server/create-client";

const connectionString = process.env.TEST_DATABASE_URL;
if (!connectionString) {
  // Nunca usa DATABASE_URL como reserva: ali ficam os dados reais do usuário.
  throw new Error("Defina TEST_DATABASE_URL para rodar os testes de integração.");
}

const db = createPrismaClient(connectionString);
const accountIds: string[] = [];

async function createAccount() {
  const account = await db.account.create({ data: { name: `Conta de teste ${randomUUID()}` } });
  accountIds.push(account.id);
  return account;
}

const purchase = {
  date: new Date("2026-03-31"),
  description: "PADARIA SÃO JOÃO",
  amountCents: -1_250,
  fingerprint: "impressao-1",
};

beforeAll(async () => {
  await db.$connect();
});

afterAll(async () => {
  await db.account.deleteMany({ where: { id: { in: accountIds } } });
  await db.$disconnect();
});

describe("esquema do banco", () => {
  it("guarda centavos, acentos e a data sem mudar de dia", async () => {
    const { id: accountId } = await createAccount();
    const { id } = await db.transaction.create({ data: { ...purchase, accountId } });

    const saved = await db.transaction.findUniqueOrThrow({ where: { id } });

    expect(saved).toMatchObject({
      amountCents: -1_250,
      description: "PADARIA SÃO JOÃO",
      category: "OUTROS",
      categorySource: "AUTO",
      ignored: false,
    });
    expect(saved.date.toISOString().slice(0, 10)).toBe("2026-03-31");
  });

  it("recusa a mesma impressão digital duas vezes na mesma conta", async () => {
    const { id: accountId } = await createAccount();
    await db.transaction.create({ data: { ...purchase, accountId } });

    await expect(db.transaction.create({ data: { ...purchase, accountId } })).rejects.toMatchObject(
      { code: "P2002" },
    );
  });

  it("aceita a mesma impressão digital em contas diferentes", async () => {
    const [first, second] = [await createAccount(), await createAccount()];
    await db.transaction.create({ data: { ...purchase, accountId: first.id } });

    await expect(
      db.transaction.create({ data: { ...purchase, accountId: second.id } }),
    ).resolves.toMatchObject({ accountId: second.id });
  });
});
