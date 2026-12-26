import { describe, expect, it } from "vitest";
import type { Category } from "../categories";
import { compareSpending, type ReportTransaction, spendingByCategory } from "./spending";

function transaction(
  category: Category,
  amountCents: number,
  overrides: Partial<ReportTransaction> = {},
): ReportTransaction {
  return {
    date: "2026-03-10",
    description: "COMPRA",
    amountCents,
    category,
    ignored: false,
    ...overrides,
  };
}

describe("spendingByCategory", () => {
  it("soma por categoria e ordena do maior para o menor", () => {
    const result = spendingByCategory([
      transaction("LAZER", -1_000),
      transaction("MERCADO", -2_550),
      transaction("LAZER", -2_000),
    ]);
    expect(result).toEqual([
      { category: "LAZER", cents: 3_000 },
      { category: "MERCADO", cents: 2_550 },
    ]);
  });

  it("deixa de fora as entradas e o que foi marcado como ignorado", () => {
    const result = spendingByCategory([
      transaction("OUTROS", 500_000),
      transaction("OUTROS", -80_000, { ignored: true }),
      transaction("SAUDE", -100),
    ]);
    expect(result).toEqual([{ category: "SAUDE", cents: 100 }]);
  });

  it("devolve uma lista vazia para um mês sem gastos", () => {
    expect(spendingByCategory([])).toEqual([]);
  });
});

describe("compareSpending", () => {
  it("calcula a diferença e aponta a categoria que mais subiu", () => {
    const result = compareSpending(
      [
        { category: "MERCADO", cents: 900 },
        { category: "LAZER", cents: 500 },
      ],
      [
        { category: "MERCADO", cents: 600 },
        { category: "SAUDE", cents: 1_000 },
      ],
    );
    expect(result).toEqual({
      differenceCents: -200,
      largestIncrease: { category: "LAZER", cents: 500 },
    });
  });

  it("não aponta aumento quando nada subiu", () => {
    const month = [{ category: "MERCADO", cents: 600 }] as const;
    expect(compareSpending(month, month)).toEqual({ differenceCents: 0, largestIncrease: null });
  });
});
