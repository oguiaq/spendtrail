"use client";

import { type ReactNode, useSyncExternalStore } from "react";
import { type LedgerActions, LedgerProvider } from "@/components/ledger/ledger-context";
import { DEMO_TODAY } from "@/demo/demo-ledger";
import {
  addDemoRule,
  type DemoState,
  INITIAL_DEMO_STATE,
  removeDemoRule,
  setDemoCategory,
  setDemoIgnored,
} from "@/demo/demo-state";
import { demoStore } from "@/demo/demo-store";

async function save(next: DemoState) {
  demoStore.set(next);
  return { ok: true as const };
}

const ACTIONS: LedgerActions = {
  setCategory: (id, category) => save(setDemoCategory(demoStore.get(), id, category)),
  setIgnored: (id, ignored) => save(setDemoIgnored(demoStore.get(), id, ignored)),
  removeRule: (id) => save(removeDemoRule(demoStore.get(), id)),
  addRule: async (rule, applyToExisting) => {
    const { state, updatedCount } = addDemoRule(demoStore.get(), rule, applyToExisting);
    return { ...(await save(state)), updatedCount };
  },
};

function useDemoState() {
  return useSyncExternalStore(demoStore.subscribe, demoStore.get, demoStore.getOnServer);
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const { transactions, rules } = useDemoState();
  return (
    <LedgerProvider
      transactions={transactions}
      rules={rules}
      actions={ACTIONS}
      today={DEMO_TODAY}
      basePath="/demo"
    >
      {children}
    </LedgerProvider>
  );
}

export function DemoNotice() {
  const isChanged = useDemoState() !== INITIAL_DEMO_STATE;
  return (
    <aside aria-label="Aviso" className="bg-assinaturas text-black">
      <p className="mx-auto flex min-h-11 max-w-[100rem] flex-wrap items-center gap-x-4 px-5 py-2 sm:px-8">
        Dados inventados. Pode mexer à vontade.
        {isChanged && (
          <button
            type="button"
            onClick={() => demoStore.set(INITIAL_DEMO_STATE)}
            className="vinculo outline-black"
          >
            Desfazer minhas mudanças
          </button>
        )}
      </p>
    </aside>
  );
}
