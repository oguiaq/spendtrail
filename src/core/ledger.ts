import { type Category } from "./categories";
import { findRule, type KeywordRule } from "./categorize/rules";
import { monthOf } from "./dates";
import type { ReportTransaction } from "./reports/spending";
import { normalizeText } from "./text";

export type LedgerTransaction = ReportTransaction & {
  id: string;
  accountName: string;
  /** Corrigida à mão. Nenhuma regra muda uma escolha do usuário. */
  isManual: boolean;
};

export type LedgerRule = KeywordRule & { id: string };

/** Entradas não têm categoria, e as ignoradas não entram em nenhuma. */
export const KINDS = ["ENTRADAS", "IGNORADAS"] as const;
export type TransactionGroup = Category | (typeof KINDS)[number];

export function groupOf({ ignored, amountCents, category }: ReportTransaction): TransactionGroup {
  if (ignored) return "IGNORADAS";
  return amountCents > 0 ? "ENTRADAS" : category;
}

export type TransactionFilter = {
  query?: string;
  /** AAAA-MM. */
  month?: string | null;
  group?: TransactionGroup | null;
};

/** A busca ignora acentos e aceita as palavras em qualquer ordem. */
export function filterTransactions<T extends ReportTransaction>(
  transactions: readonly T[],
  { query = "", month, group }: TransactionFilter,
): T[] {
  const words = normalizeText(query).split(" ").filter(Boolean);
  return transactions.filter((transaction) => {
    if (month && monthOf(transaction.date) !== month) return false;
    if (group && groupOf(transaction) !== group) return false;
    if (words.length === 0) return true;
    const description = normalizeText(transaction.description);
    return words.every((word) => description.includes(word));
  });
}

/** Meses que têm transações, do mais novo para o mais antigo. */
export function monthsOf(transactions: readonly { date: string }[]): string[] {
  return [...new Set(transactions.map(({ date }) => monthOf(date)))].sort().reverse();
}

/**
 * Gastos já guardados que uma regra nova mudaria. Ficam de fora os corrigidos à
 * mão e os que outra regra mais específica do usuário já decide.
 */
export function affectedByRule<
  T extends Pick<LedgerTransaction, "description" | "amountCents" | "category" | "isManual">,
>(transactions: readonly T[], rule: KeywordRule, userRules: readonly KeywordRule[]): T[] {
  const rules = [rule, ...userRules.filter(({ keyword }) => keyword !== rule.keyword)];
  return transactions.filter(
    ({ description, amountCents, category, isManual }) =>
      !isManual &&
      amountCents < 0 &&
      category !== rule.category &&
      findRule(description, rules, [])?.keyword === rule.keyword,
  );
}
