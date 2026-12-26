import { describe, expect, it } from "vitest";
import { affectedByRule, filterTransactions, type LedgerTransaction, monthsOf } from "./ledger";

const make = (description: string, more: Partial<LedgerTransaction> = {}): LedgerTransaction => ({
  id: description,
  date: "2026-03-10",
  description,
  amountCents: -1_000,
  category: "OUTROS",
  ignored: false,
  accountName: "Conta",
  isManual: false,
  ...more,
});
const names = (items: LedgerTransaction[]) => items.map(({ description }) => description);

describe("filterTransactions", () => {
  const all = [
    make("PADARIA SÃO JOÃO", { category: "MERCADO" }),
    make("SALARIO", { amountCents: 500_000 }),
    make("PAGAMENTO FATURA", { ignored: true, category: "MERCADO" }),
    make("BAR DO LAGO", { date: "2026-02-10", category: "LAZER" }),
  ];

  it("busca sem depender de acento nem da ordem das palavras", () => {
    expect(names(filterTransactions(all, { query: "joao padaria" }))).toEqual(["PADARIA SÃO JOÃO"]);
    expect(filterTransactions(all, { query: "  " })).toHaveLength(4);
  });

  it("combina mês e categoria", () => {
    expect(names(filterTransactions(all, { month: "2026-02", group: "LAZER" }))).toEqual([
      "BAR DO LAGO",
    ]);
    expect(filterTransactions(all, { month: "2026-02", group: "MERCADO" })).toEqual([]);
  });

  it("separa entradas e ignoradas das categorias", () => {
    expect(names(filterTransactions(all, { group: "MERCADO" }))).toEqual(["PADARIA SÃO JOÃO"]);
    expect(names(filterTransactions(all, { group: "ENTRADAS" }))).toEqual(["SALARIO"]);
    expect(names(filterTransactions(all, { group: "IGNORADAS" }))).toEqual(["PAGAMENTO FATURA"]);
  });

  it("lista os meses do mais novo para o mais antigo", () => {
    expect(monthsOf(all)).toEqual(["2026-03", "2026-02"]);
  });
});

describe("affectedByRule", () => {
  const rule = { keyword: "lago", category: "LAZER" } as const;

  it("muda as parecidas, mas respeita o que foi corrigido à mão", () => {
    const all = [
      make("BAR DO LAGO"),
      make("LAGO AZUL", { isManual: true }),
      make("PIX LAGO", { amountCents: 1_000 }),
      make("LAGO JA CERTO", { category: "LAZER" }),
      make("ALAGOAS"),
    ];
    expect(names(affectedByRule(all, rule, []))).toEqual(["BAR DO LAGO"]);
  });

  it("não passa por cima de uma regra mais específica", () => {
    const specific = { keyword: "mercado do lago", category: "MERCADO" } as const;
    expect(affectedByRule([make("MERCADO DO LAGO")], rule, [specific])).toEqual([]);
  });
});
