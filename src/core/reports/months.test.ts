import { describe, expect, it } from "vitest";
import type { Category } from "../categories";
import {
  compareWithPreviousMonth,
  cumulativeSpending,
  inMonth,
  monthlyTrend,
  sumMonth,
} from "./months";
import type { ReportTransaction } from "./spending";

const item = (
  date: string,
  amountCents: number,
  category: Category = "OUTROS",
  ignored = false,
): ReportTransaction => ({ date, description: "X", amountCents, category, ignored });

const LEDGER = [
  item("2026-01-15", -10_000, "MERCADO"),
  item("2026-03-01", 500_000),
  item("2026-03-02", -145_000, "MORADIA"),
  item("2026-03-10", -20_000, "MERCADO"),
  item("2026-03-10", -5_000, "MERCADO"),
  item("2026-03-15", -81_240, "OUTROS", true),
  item("2026-03-16", 100_000, "OUTROS", true),
  item("2026-04-05", -145_000, "MORADIA"),
  item("2026-04-06", -30_000, "MERCADO"),
];

it("soma entradas, gastos e saldo sem as ignoradas", () => {
  expect(sumMonth(inMonth(LEDGER, "2026-03"))).toEqual({
    incomeCents: 500_000,
    spendingCents: 170_000,
    balanceCents: 330_000,
  });
  expect(sumMonth([])).toEqual({ incomeCents: 0, spendingCents: 0, balanceCents: 0 });
});

describe("compareWithPreviousMonth", () => {
  it("compara meses inteiros quando o mês já terminou", () => {
    expect(compareWithPreviousMonth(LEDGER, "2026-04", "2026-05-02")).toMatchObject({
      previousMonth: "2026-03",
      untilDay: null,
      differenceCents: 5_000,
      largestIncrease: { category: "MERCADO", cents: 5_000 },
    });
  });

  it("no mês em andamento, compara só até o mesmo dia", () => {
    expect(compareWithPreviousMonth(LEDGER, "2026-04", "2026-04-08")).toMatchObject({
      untilDay: 8,
      differenceCents: 30_000,
      previous: [{ category: "MORADIA", cents: 145_000 }],
    });
  });

  it("no último dia do mês, compara tudo", () => {
    expect(compareWithPreviousMonth(LEDGER, "2026-04", "2026-04-30")?.untilDay).toBeNull();
  });

  it("devolve null quando o mês anterior não tem dados", () => {
    expect(compareWithPreviousMonth(LEDGER, "2026-03", "2026-05-02")).toBeNull();
  });
});

describe("monthlyTrend", () => {
  it("mostra zerado o mês vazio e não inventa meses antes do primeiro", () => {
    const trend = monthlyTrend(LEDGER, "2026-04", 6);
    expect(trend.map(({ month, spendingCents }) => [month, spendingCents])).toEqual([
      ["2026-01", 10_000],
      ["2026-02", 0],
      ["2026-03", 170_000],
      ["2026-04", 175_000],
    ]);
    expect(trend[2]?.byCategory).toMatchObject({ MORADIA: 145_000, MERCADO: 25_000, LAZER: 0 });
  });

  it("respeita a quantidade e aceita uma lista vazia", () => {
    expect(monthlyTrend(LEDGER, "2026-04", 2)).toHaveLength(2);
    expect(monthlyTrend([], "2026-04", 6)).toEqual([]);
  });
});

it("acumula o gasto dia a dia", () => {
  const days = cumulativeSpending(LEDGER, "2026-03");
  expect(days).toHaveLength(31);
  expect([days[0], days[1], days[8], days[9], days[30]]).toEqual([
    0, 145_000, 145_000, 170_000, 170_000,
  ]);
  expect(cumulativeSpending(LEDGER, "2026-03", 5)).toHaveLength(5);
});
