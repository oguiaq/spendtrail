import { CATEGORIES, type Category } from "../categories";

export type ReportTransaction = {
  /** Data no formato AAAA-MM-DD, sem hora nem fuso. */
  date: string;
  description: string;
  /** Negativo é gasto, positivo é entrada. */
  amountCents: number;
  category: Category;
  /** Fora dos totais: transferência entre contas ou pagamento de fatura. */
  ignored: boolean;
};

/** Gasto em centavos, já sem o sinal negativo. */
export type CategorySpending = { category: Category; cents: number };

/** Soma os gastos de cada categoria, da maior para a menor. */
export function spendingByCategory(transactions: readonly ReportTransaction[]): CategorySpending[] {
  const totals = new Map<Category, number>();
  for (const { amountCents, category, ignored } of transactions) {
    if (ignored || amountCents >= 0) continue;
    totals.set(category, (totals.get(category) ?? 0) - amountCents);
  }
  return [...totals]
    .map(([category, cents]) => ({ category, cents }))
    .sort((a, b) => b.cents - a.cents);
}

export function totalSpending(spending: readonly CategorySpending[]): number {
  return spending.reduce((total, { cents }) => total + cents, 0);
}

export type SpendingComparison = {
  /** Positivo quando o mês atual gastou mais. */
  differenceCents: number;
  /** Categoria que mais subiu, ou null se nenhuma subiu. */
  largestIncrease: CategorySpending | null;
};

/** Compara dois meses. Categoria ausente em um deles vale zero. */
export function compareSpending(
  current: readonly CategorySpending[],
  previous: readonly CategorySpending[],
): SpendingComparison {
  const centsOf = (spending: readonly CategorySpending[], category: Category) =>
    spending.find((item) => item.category === category)?.cents ?? 0;

  let largestIncrease: CategorySpending | null = null;
  for (const category of CATEGORIES) {
    const cents = centsOf(current, category) - centsOf(previous, category);
    if (cents > (largestIncrease?.cents ?? 0)) largestIncrease = { category, cents };
  }
  return { differenceCents: totalSpending(current) - totalSpending(previous), largestIncrease };
}
