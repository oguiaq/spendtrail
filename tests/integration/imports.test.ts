import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { decodeStatement } from "@/core/import/decode";
import { readOfx } from "@/core/import/formats/ofx";
import type { StatementEntry } from "@/core/import/statement";
import { fromDbDate } from "@/server/db-date";
import {
  checkImport,
  listAccountNames,
  listImports,
  saveImport,
  undoImport,
} from "@/server/imports";
import { db } from "./database";

const { entries: march } = readOfx(decodeStatement(readFileSync("examples/extrato-conta.ofx")));

const save = (entries: StatementEntry[], more: { accountName?: string; chosen?: number[] } = {}) =>
  saveImport(db, {
    accountName: "Conta corrente",
    fileName: "extrato.ofx",
    format: "OFX",
    entries,
    chosen: entries.map((_, index) => index),
    ...more,
  });

const coffee = (line: number): StatementEntry => ({
  line,
  date: "2026-03-31",
  description: "CAFÉ DA ESTAÇÃO",
  amountCents: -950,
});

describe("saveImport", () => {
  it("guarda centavos, acentos e a data sem mudar de dia", async () => {
    await save([coffee(1)]);
    const saved = await db.transaction.findFirstOrThrow();
    expect(saved).toMatchObject({
      description: "CAFÉ DA ESTAÇÃO",
      amountCents: -950,
      occurrence: 1,
    });
    expect(fromDbDate(saved.date)).toBe("2026-03-31");
  });

  it("importa o extrato de exemplo com as duas compras iguais", async () => {
    await expect(save(march)).resolves.toEqual({ importedCount: 14, lastDate: "2026-03-24" });
    await expect(
      db.transaction.count({ where: { description: "PADARIA PÃO DE CASA" } }),
    ).resolves.toBe(2);
  });

  it("reconhece tudo como repetido na segunda vez, sem diferenciar maiúsculas na conta", async () => {
    await save(march);
    const plan = await checkImport(db, "CONTA CORRENTE", march);
    expect(new Set(plan.map(({ status }) => status))).toEqual(new Set(["duplicate"]));
  });

  it("não mistura contas diferentes", async () => {
    await save([coffee(1)]);
    await expect(checkImport(db, "Cartão", [coffee(1)])).resolves.toMatchObject([
      { status: "new" },
    ]);
  });

  it("grava só o que foi escolhido", async () => {
    await save([coffee(1), { ...coffee(2), description: "PAO" }], { chosen: [1] });
    await expect(db.transaction.findMany()).resolves.toMatchObject([{ description: "PAO" }]);
  });

  it("aceita uma repetida quando o usuário insiste", async () => {
    await save([coffee(1)]);
    await save([coffee(1)]);
    const saved = await db.transaction.findMany({ orderBy: { occurrence: "asc" } });
    expect(saved.map(({ occurrence }) => occurrence)).toEqual([1, 2]);
  });

  it("não deixa nada pela metade quando falha", async () => {
    await expect(save([coffee(1)], { chosen: [] })).rejects.toThrow("Nenhuma transação");
    await expect(listAccountNames(db)).resolves.toEqual([]);
  });
});

it("o próprio banco recusa a mesma transação duas vezes", async () => {
  await save([coffee(1)]);
  const copy = await db.transaction.findFirstOrThrow({ omit: { id: true } });
  await expect(db.transaction.create({ data: copy })).rejects.toMatchObject({ code: "P2002" });
});

describe("undoImport", () => {
  it("apaga só as transações daquela importação", async () => {
    await save([coffee(1)]);
    await save([{ ...coffee(1), description: "PAO" }]);
    const [latest] = await listImports(db);
    expect(latest).toMatchObject({ accountName: "Conta corrente", transactionCount: 1 });

    await undoImport(db, latest?.id ?? "");
    await expect(db.transaction.findMany()).resolves.toMatchObject([
      { description: "CAFÉ DA ESTAÇÃO" },
    ]);
  });

  it("remove a conta vazia e aceita ser chamado duas vezes", async () => {
    await save([coffee(1)]);
    const [only] = await listImports(db);
    await undoImport(db, only?.id ?? "");
    await undoImport(db, only?.id ?? "");
    await expect(listAccountNames(db)).resolves.toEqual([]);
  });
});
