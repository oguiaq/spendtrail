import type { PrismaClient } from "@/generated/prisma/client";
import type { Category } from "@/core/categories";
import type { KeywordRule } from "@/core/categorize/rules";
import { affectedByRule, type LedgerRule, type LedgerTransaction } from "@/core/ledger";
import { fromDbDate } from "./db-date";

export type Ledger = { transactions: LedgerTransaction[]; rules: LedgerRule[] };

/**
 * Carrega tudo de uma vez, da transação mais nova para a mais antiga. É um app
 * de uma pessoa só: alguns milhares de linhas cabem na memória, e as mesmas
 * funções do núcleo servem ao banco e à demonstração.
 */
export async function loadLedger(db: PrismaClient): Promise<Ledger> {
  const [rows, rules] = await Promise.all([
    db.transaction.findMany({
      orderBy: [{ date: "desc" }, { createdAt: "desc" }, { id: "asc" }],
      select: {
        id: true,
        date: true,
        description: true,
        amountCents: true,
        category: true,
        categorySource: true,
        ignored: true,
        account: { select: { name: true } },
      },
    }),
    db.categoryRule.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, keyword: true, category: true },
    }),
  ]);
  return {
    rules,
    transactions: rows.map(({ date, categorySource, account, ...row }) => ({
      ...row,
      date: fromDbDate(date),
      isManual: categorySource === "MANUAL",
      accountName: account.name,
    })),
  };
}

export async function setCategory(db: PrismaClient, id: string, category: Category) {
  await db.transaction.update({ where: { id }, data: { category, categorySource: "MANUAL" } });
}

export async function setIgnored(db: PrismaClient, id: string, ignored: boolean) {
  await db.transaction.update({ where: { id }, data: { ignored } });
}

/**
 * Cria a regra, ou troca a categoria se a palavra-chave já existir. Só mexe no
 * que já está guardado se o usuário pedir.
 */
export async function addRule(
  db: PrismaClient,
  { keyword, category }: KeywordRule,
  applyToExisting: boolean,
): Promise<{ updatedCount: number }> {
  return db.$transaction(async (tx) => {
    const otherRules = await tx.categoryRule.findMany({ where: { keyword: { not: keyword } } });
    await tx.categoryRule.upsert({
      where: { keyword },
      create: { keyword, category },
      update: { category },
    });
    if (!applyToExisting) return { updatedCount: 0 };

    const candidates = await tx.transaction.findMany({
      where: { categorySource: "AUTO", amountCents: { lt: 0 }, category: { not: category } },
      select: { id: true, description: true, amountCents: true, category: true },
    });
    const affected = affectedByRule(
      candidates.map((item) => ({ ...item, isManual: false })),
      { keyword, category },
      otherRules,
    );
    const { count } = await tx.transaction.updateMany({
      where: { id: { in: affected.map(({ id }) => id) } },
      data: { category },
    });
    return { updatedCount: count };
  });
}

export async function removeRule(db: PrismaClient, id: string) {
  await db.categoryRule.deleteMany({ where: { id } });
}

export async function hasTransactions(db: PrismaClient): Promise<boolean> {
  return (await db.transaction.findFirst({ select: { id: true } })) !== null;
}
