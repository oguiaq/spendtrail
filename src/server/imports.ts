import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { shouldIgnore } from "@/core/categorize/ignore";
import { categorize } from "@/core/categorize/rules";
import {
  assignOccurrences,
  descriptionKey,
  type ExistingEntry,
  planImport,
  type PlannedEntry,
} from "@/core/import/plan";
import type { StatementEntry } from "@/core/import/statement";
import { fromDbDate, toDbDate } from "./db-date";

type Db = PrismaClient | Prisma.TransactionClient;

export type ImportRequest = {
  accountName: string;
  fileName: string;
  format: string;
  entries: StatementEntry[];
  /** Posições de `entries` que o usuário deixou marcadas. */
  chosen: number[];
};

export type ImportSummary = {
  id: string;
  accountName: string;
  fileName: string;
  createdAt: Date;
  transactionCount: number;
};

function findAccount(db: Db, name: string) {
  return db.account.findFirst({ where: { name: { equals: name, mode: "insensitive" } } });
}

/** Carrega só o período do arquivo, com folga para compras que mudaram de data. */
async function findExisting(
  db: Db,
  accountId: string,
  entries: readonly StatementEntry[],
): Promise<ExistingEntry[]> {
  const dates = entries.map(({ date }) => date).sort();
  const [first, last] = [dates[0], dates.at(-1)];
  if (!first || !last) return [];
  const week = 7 * 24 * 60 * 60 * 1000;
  const rows = await db.transaction.findMany({
    where: {
      accountId,
      date: {
        gte: new Date(toDbDate(first).getTime() - week),
        lte: new Date(toDbDate(last).getTime() + week),
      },
    },
    select: {
      date: true,
      description: true,
      amountCents: true,
      occurrence: true,
      externalId: true,
    },
  });
  return rows.map((row) => ({ ...row, date: fromDbDate(row.date) }));
}

/** Diz, para cada transação do arquivo, se ela já está na conta. Não grava nada. */
export async function checkImport(
  db: Db,
  accountName: string,
  entries: StatementEntry[],
): Promise<PlannedEntry[]> {
  const account = await findAccount(db, accountName);
  return planImport(entries, account ? await findExisting(db, account.id, entries) : []);
}

/**
 * Grava as transações escolhidas em uma só transação do banco: ou entra tudo,
 * ou nada. A comparação é refeita aqui porque a conta pode ter mudado desde a prévia.
 */
export async function saveImport(
  db: PrismaClient,
  { accountName, fileName, format, entries, chosen }: ImportRequest,
): Promise<{ importedCount: number; lastDate: string }> {
  return db.$transaction(async (tx) => {
    const account =
      (await findAccount(tx, accountName)) ??
      (await tx.account.create({ data: { name: accountName } }));
    const existing = await findExisting(tx, account.id, entries);
    const isChosen = new Set(chosen);
    const selected = planImport(entries, existing).filter((_, index) => isChosen.has(index));
    if (selected.length === 0) throw new Error("Nenhuma transação foi escolhida.");

    const rules = await tx.categoryRule.findMany({ orderBy: { createdAt: "desc" } });
    const { id: importId } = await tx.import.create({
      data: { accountId: account.id, fileName, format },
    });
    await tx.transaction.createMany({
      data: assignOccurrences(selected, existing).map((entry) => ({
        accountId: account.id,
        importId,
        date: toDbDate(entry.date),
        description: entry.description,
        descriptionKey: descriptionKey(entry.description),
        amountCents: entry.amountCents,
        category: entry.amountCents < 0 ? categorize(entry.description, rules) : "OUTROS",
        ignored: shouldIgnore(entry.description),
        occurrence: entry.occurrence,
        externalId: entry.externalId ?? null,
      })),
    });
    const lastDate = selected.reduce((last, { date }) => (date > last ? date : last), "");
    return { importedCount: selected.length, lastDate };
  });
}

export async function listImports(db: PrismaClient): Promise<ImportSummary[]> {
  const imports = await db.import.findMany({
    orderBy: { createdAt: "desc" },
    include: { account: true, _count: { select: { transactions: true } } },
  });
  return imports.map(({ id, account, fileName, createdAt, _count }) => ({
    id,
    accountName: account.name,
    fileName,
    createdAt,
    transactionCount: _count.transactions,
  }));
}

/** Apaga a importação com as transações dela, e a conta se ela ficar vazia. */
export async function undoImport(db: PrismaClient, id: string): Promise<void> {
  await db.$transaction(async (tx) => {
    // deleteMany não falha se outra aba já tiver desfeito a mesma importação.
    await tx.import.deleteMany({ where: { id } });
    await tx.account.deleteMany({ where: { imports: { none: {} } } });
  });
}

export async function listAccountNames(db: PrismaClient): Promise<string[]> {
  const accounts = await db.account.findMany({
    orderBy: { name: "asc" },
    select: { name: true },
  });
  return accounts.map(({ name }) => name);
}
