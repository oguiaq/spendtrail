"use client";

import { useState } from "react";
import { useLedger } from "@/components/ledger/ledger-context";
import type { Category } from "@/core/categories";
import { filterTransactions, type TransactionFilter } from "@/core/ledger";
import { RuleOffer } from "./rule-offer";
import { TransactionRow } from "./transaction-row";

const PAGE_SIZE = 100;

export function TransactionList({ filter }: { filter: TransactionFilter }) {
  const { transactions } = useLedger();
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [corrected, setCorrected] = useState<{ id: string; category: Category } | null>(null);

  // A compra recém-corrigida continua na lista, mesmo que saia do filtro. Sem
  // isso ela sumiria debaixo do cursor, junto com a oferta de criar regra.
  const matching = new Set(filterTransactions(transactions, filter).map(({ id }) => id));
  if (corrected) matching.add(corrected.id);
  const visible = transactions.filter(({ id }) => matching.has(id));
  const showAccount = new Set(transactions.map(({ accountName }) => accountName)).size > 1;

  if (visible.length === 0) {
    return <p className="py-6 text-lg">Nenhuma transação com esses filtros.</p>;
  }
  return (
    <>
      <ul className="divide-y divide-linha border-y border-linha">
        {visible.slice(0, limit).map((transaction) => (
          <li key={transaction.id}>
            <TransactionRow
              transaction={transaction}
              showAccount={showAccount}
              onCorrected={(category) => setCorrected({ id: transaction.id, category })}
            />
            {corrected?.id === transaction.id && (
              <RuleOffer
                key={corrected.category}
                transaction={transaction}
                category={corrected.category}
                onClose={() => setCorrected(null)}
              />
            )}
          </li>
        ))}
      </ul>
      {visible.length > limit && (
        <button
          type="button"
          onClick={() => setLimit(limit + PAGE_SIZE)}
          className="mt-6 botao-contorno"
        >
          Mostrar mais {Math.min(PAGE_SIZE, visible.length - limit)}
        </button>
      )}
    </>
  );
}
