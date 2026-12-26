import type { Category } from "@/core/categories";
import type { KeywordRule } from "@/core/categorize/rules";
import { affectedByRule, type LedgerRule, type LedgerTransaction } from "@/core/ledger";
import { DEMO_LEDGER } from "./demo-ledger";

export type DemoState = {
  transactions: readonly LedgerTransaction[];
  rules: readonly LedgerRule[];
};

export const INITIAL_DEMO_STATE: DemoState = { transactions: DEMO_LEDGER, rules: [] };

// As mesmas mudanças que src/server/ledger.ts faz no banco, só que na memória.

function change(state: DemoState, ids: ReadonlySet<string>, patch: Partial<LedgerTransaction>) {
  return {
    ...state,
    transactions: state.transactions.map((item) =>
      ids.has(item.id) ? { ...item, ...patch } : item,
    ),
  };
}

export const setDemoCategory = (state: DemoState, id: string, category: Category): DemoState =>
  change(state, new Set([id]), { category, isManual: true });

export const setDemoIgnored = (state: DemoState, id: string, ignored: boolean): DemoState =>
  change(state, new Set([id]), { ignored });

export function addDemoRule(
  state: DemoState,
  rule: KeywordRule,
  applyToExisting: boolean,
): { state: DemoState; updatedCount: number } {
  const others = state.rules.filter(({ keyword }) => keyword !== rule.keyword);
  // A palavra-chave é única, então serve de identificador.
  const next = { ...state, rules: [{ ...rule, id: rule.keyword }, ...others] };
  if (!applyToExisting) return { state: next, updatedCount: 0 };

  const affected = affectedByRule(state.transactions, rule, others);
  const ids = new Set(affected.map(({ id }) => id));
  return { state: change(next, ids, { category: rule.category }), updatedCount: ids.size };
}

export const removeDemoRule = (state: DemoState, id: string): DemoState => ({
  ...state,
  rules: state.rules.filter((rule) => rule.id !== id),
});
