import type { ReactNode } from "react";
import { LedgerProvider } from "@/components/ledger/ledger-context";
import { Shell } from "@/components/shell/shell";
import { todayInBrazil } from "@/core/dates";
import { getDb } from "@/server/db";
import { loadLedger } from "@/server/ledger";
import { requireLocal } from "@/server/require-local";
import {
  addRuleAction,
  removeRuleAction,
  setCategoryAction,
  setIgnoredAction,
} from "./ledger-actions";

const ITEMS = [
  { href: "/painel", label: "Painel" },
  { href: "/transacoes", label: "Transações" },
  { href: "/regras", label: "Regras" },
  { href: "/importar", label: "Importar" },
];

const ACTIONS = {
  setCategory: setCategoryAction,
  setIgnored: setIgnoredAction,
  addRule: addRuleAction,
  removeRule: removeRuleAction,
};

/** Telas que usam os dados reais. Não existem na versão publicada. */
export default async function LocalLayout({ children }: { children: ReactNode }) {
  await requireLocal();
  const { transactions, rules } = await loadLedger(getDb());
  return (
    <LedgerProvider
      transactions={transactions}
      rules={rules}
      actions={ACTIONS}
      today={todayInBrazil()}
      basePath=""
    >
      <Shell items={ITEMS}>{children}</Shell>
    </LedgerProvider>
  );
}
