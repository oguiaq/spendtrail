"use client";

import { createContext, type ReactNode, use } from "react";
import type { Category } from "@/core/categories";
import type { KeywordRule } from "@/core/categorize/rules";
import type { LedgerRule, LedgerTransaction } from "@/core/ledger";
import type { ActionResult } from "@/server/action";

export type LedgerActions = {
  setCategory: (id: string, category: Category) => Promise<ActionResult>;
  setIgnored: (id: string, ignored: boolean) => Promise<ActionResult>;
  addRule: (
    rule: KeywordRule,
    applyToExisting: boolean,
  ) => Promise<ActionResult<{ updatedCount: number }>>;
  removeRule: (id: string) => Promise<ActionResult>;
};

export type LedgerValue = {
  transactions: readonly LedgerTransaction[];
  rules: readonly LedgerRule[];
  actions: LedgerActions;
  /** AAAA-MM-DD. Decide se o mês ainda está em andamento. */
  today: string;
  /** Início dos endereços: vazio no app local e "/demo" na demonstração. */
  basePath: "" | "/demo";
};

const LedgerContext = createContext<LedgerValue | null>(null);

/**
 * As telas não sabem de onde vêm os dados. No app local, vêm do banco e as ações
 * rodam no servidor; na demonstração, tudo fica na memória do navegador.
 */
export function LedgerProvider({ children, ...value }: LedgerValue & { children: ReactNode }) {
  return <LedgerContext value={value}>{children}</LedgerContext>;
}

export function useLedger(): LedgerValue {
  const value = use(LedgerContext);
  if (!value) throw new Error("useLedger precisa de um LedgerProvider");
  return value;
}
