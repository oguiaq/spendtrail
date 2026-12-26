import { CATEGORIES, type Category } from "../categories";
import { addMonths, daysInMonth, monthOf } from "../dates";
import {
  type CategorySpending,
  compareSpending,
  type ReportTransaction,
  type SpendingComparison,
  spendingByCategory,
} from "./spending";

export type MonthTotals = { incomeCents: number; spendingCents: number; balanceCents: number };

/** Entradas, gastos e saldo. As ignoradas não entram em nenhum dos três. */
export function sumMonth(transactions: readonly ReportTransaction[]): MonthTotals {
  let incomeCents = 0;
  let spendingCents = 0;
  for (const { amountCents, ignored } of transactions) {
    if (ignored) continue;
    if (amountCents > 0) incomeCents += amountCents;
    else spendingCents -= amountCents;
  }
  return { incomeCents, spendingCents, balanceCents: incomeCents - spendingCents };
}

const dayOf = (date: string) => Number(date.slice(8, 10));

export function inMonth<T extends { date: string }>(items: readonly T[], month: string): T[] {
  return items.filter(({ date }) => monthOf(date) === month);
}

export type MonthComparison = SpendingComparison & {
  previousMonth: string;
  previous: CategorySpending[];
  /** Dia em que os dois meses foram cortados, ou null se foram comparados inteiros. */
  untilDay: number | null;
};

/**
 * Compara com o mês anterior. Se o mês ainda está em andamento, usa só os mesmos
 * dias do anterior: dez dias contra um mês cheio sempre pareceriam economia.
 */
export function compareWithPreviousMonth(
  transactions: readonly ReportTransaction[],
  month: string,
  today: string,
): MonthComparison | null {
  const previousMonth = addMonths(month, -1);
  const previousTransactions = inMonth(transactions, previousMonth);
  if (previousTransactions.length === 0) return null;

  const isOngoing = month === monthOf(today) && dayOf(today) < daysInMonth(month);
  const untilDay = isOngoing ? dayOf(today) : null;
  const cut = (items: ReportTransaction[]) =>
    untilDay === null ? items : items.filter(({ date }) => dayOf(date) <= untilDay);

  const previous = spendingByCategory(cut(previousTransactions));
  const current = spendingByCategory(cut(inMonth(transactions, month)));
  return { previousMonth, previous, untilDay, ...compareSpending(current, previous) };
}

export type TrendMonth = MonthTotals & { month: string; byCategory: Record<Category, number> };

/**
 * Totais dos últimos meses, até o escolhido. Meses sem nada no meio aparecem
 * zerados; os anteriores à primeira transação ficam de fora.
 */
export function monthlyTrend(
  transactions: readonly ReportTransaction[],
  lastMonth: string,
  count: number,
): TrendMonth[] {
  const firstMonth = transactions.map(({ date }) => monthOf(date)).sort()[0];
  if (firstMonth === undefined) return [];

  return Array.from({ length: count }, (_, index) => addMonths(lastMonth, index - count + 1))
    .filter((month) => month >= firstMonth)
    .map((month) => {
      const items = inMonth(transactions, month);
      const byCategory = Object.fromEntries(CATEGORIES.map((category) => [category, 0])) as Record<
        Category,
        number
      >;
      for (const { category, cents } of spendingByCategory(items)) byCategory[category] = cents;
      return { month, ...sumMonth(items), byCategory };
    });
}

/** Gasto somado do dia 1 até cada dia. A posição 0 é o dia 1. */
export function cumulativeSpending(
  transactions: readonly ReportTransaction[],
  month: string,
  lastDay = daysInMonth(month),
): number[] {
  const perDay = Array.from({ length: lastDay }, () => 0);
  for (const { date, amountCents, ignored } of inMonth(transactions, month)) {
    const index = dayOf(date) - 1;
    if (!ignored && amountCents < 0 && index < lastDay) {
      perDay[index] = (perDay[index] ?? 0) - amountCents;
    }
  }
  let total = 0;
  return perDay.map((cents) => (total += cents));
}
