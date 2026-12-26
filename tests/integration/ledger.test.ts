import { expect, it } from "vitest";
import type { StatementEntry } from "@/core/import/statement";
import { saveImport } from "@/server/imports";
import { addRule, loadLedger, removeRule, setCategory, setIgnored } from "@/server/ledger";
import { db } from "./database";

const entry = (line: number, description: string, amountCents = -1_000): StatementEntry => ({
  line,
  date: `2026-03-${String(line).padStart(2, "0")}`,
  description,
  amountCents,
});

const save = (entries: StatementEntry[]) =>
  saveImport(db, {
    accountName: "Conta",
    fileName: "a.csv",
    format: "CSV",
    entries,
    chosen: entries.map((_, index) => index),
  });

/** Descrição e categoria de cada transação guardada, da mais antiga para a mais nova. */
async function categories() {
  const { transactions } = await loadLedger(db);
  return Object.fromEntries(
    transactions.toReversed().map(({ description, category }) => [description, category]),
  );
}

it("categoriza e ignora na importação, com as regras do usuário na frente", async () => {
  await addRule(db, { keyword: "xyz", category: "LAZER" }, false);
  await save([
    entry(1, "MERCADO XYZ"),
    entry(2, "MERCADO ABC"),
    entry(3, "PAGAMENTO DE FATURA"),
    entry(4, "PIX RECEBIDO MERCADO", 5_000),
  ]);
  await expect(categories()).resolves.toMatchObject({
    "MERCADO XYZ": "LAZER",
    "MERCADO ABC": "MERCADO",
    "PIX RECEBIDO MERCADO": "OUTROS",
  });
  const { transactions } = await loadLedger(db);
  expect(transactions.filter(({ ignored }) => ignored)).toMatchObject([
    { description: "PAGAMENTO DE FATURA", date: "2026-03-03", accountName: "Conta" },
  ]);
});

it("a regra nova só muda o que já existe quando o usuário pede", async () => {
  await save([entry(1, "QUITANDA A"), entry(2, "QUITANDA B")]);
  const rule = { keyword: "quitanda", category: "MERCADO" } as const;

  await expect(addRule(db, rule, false)).resolves.toEqual({ updatedCount: 0 });
  await expect(categories()).resolves.toEqual({ "QUITANDA A": "OUTROS", "QUITANDA B": "OUTROS" });

  await expect(addRule(db, rule, true)).resolves.toEqual({ updatedCount: 2 });
  await expect(categories()).resolves.toEqual({ "QUITANDA A": "MERCADO", "QUITANDA B": "MERCADO" });
});

it("nenhuma regra desfaz uma correção feita à mão", async () => {
  await save([entry(1, "QUITANDA A"), entry(2, "QUITANDA B")]);
  const { transactions } = await loadLedger(db);
  const first = transactions.find(({ description }) => description === "QUITANDA A");
  await setCategory(db, first?.id ?? "", "LAZER");
  await addRule(db, { keyword: "quitanda", category: "MERCADO" }, true);
  await expect(categories()).resolves.toEqual({ "QUITANDA A": "LAZER", "QUITANDA B": "MERCADO" });
});

it("repetir a palavra-chave troca a categoria em vez de criar outra regra", async () => {
  await addRule(db, { keyword: "quitanda", category: "MERCADO" }, false);
  await addRule(db, { keyword: "quitanda", category: "LAZER" }, false);
  const { rules } = await loadLedger(db);
  expect(rules).toMatchObject([{ keyword: "quitanda", category: "LAZER" }]);

  await removeRule(db, rules[0]?.id ?? "");
  expect((await loadLedger(db)).rules).toEqual([]);
});

it("ignora e volta a contar", async () => {
  await save([entry(1, "PIX PARA MIM")]);
  const id = (await loadLedger(db)).transactions[0]?.id ?? "";
  await setIgnored(db, id, true);
  expect((await loadLedger(db)).transactions[0]?.ignored).toBe(true);
  await setIgnored(db, id, false);
  expect((await loadLedger(db)).transactions[0]?.ignored).toBe(false);
});
