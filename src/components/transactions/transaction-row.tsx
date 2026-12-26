"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Amount } from "@/components/amount";
import { CategorySelect } from "@/components/category-select";
import { useLedger } from "@/components/ledger/ledger-context";
import type { Category } from "@/core/categories";
import { shortDate } from "@/core/dates";
import type { LedgerTransaction } from "@/core/ledger";

type Props = {
  transaction: LedgerTransaction;
  showAccount: boolean;
  onCorrected: (category: Category) => void;
};

export function TransactionRow({ transaction, showAccount, onCorrected }: Props) {
  const { actions } = useLedger();
  const { id, date, description, amountCents, accountName } = transaction;
  // A tela muda no clique. Se o banco recusar, o valor antigo volta com o aviso.
  const [{ category, ignored }, setOptimistic] = useOptimistic(
    transaction,
    (current, change: Partial<LedgerTransaction>) => ({ ...current, ...change }),
  );
  const [error, setError] = useState("");
  const [, startTransition] = useTransition();
  const isIncome = amountCents > 0;

  function changeCategory(next: Category) {
    startTransition(async () => {
      setOptimistic({ category: next });
      const result = await actions.setCategory(id, next);
      setError(result.ok ? "" : result.message);
      if (result.ok) onCorrected(next);
    });
  }

  function toggleIgnored() {
    startTransition(async () => {
      setOptimistic({ ignored: !ignored });
      const result = await actions.setIgnored(id, !ignored);
      setError(result.ok ? "" : result.message);
    });
  }

  return (
    <>
      <div
        data-ignored={ignored || undefined}
        className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 py-2.5 data-ignored:text-tinta-suave"
      >
        <span
          title={description}
          className={`truncate font-mono text-[0.8125rem] leading-6 text-tinta-suave ${ignored ? "line-through" : ""}`}
        >
          {description}
        </span>
        <span className="text-right text-lg leading-6 tabular-nums">
          {isIncome && "+"}
          <Amount cents={Math.abs(amountCents)} />
        </span>
        <span className="flex min-w-0 flex-wrap items-center gap-x-3">
          {ignored ? (
            "Fora das contas"
          ) : isIncome ? (
            "Entrada"
          ) : (
            <CategorySelect
              value={category}
              onChange={changeCategory}
              label={`Categoria de ${description}`}
            />
          )}
          <span className="text-tinta-suave tabular-nums">{shortDate(date)}</span>
          {showAccount && <span className="truncate text-tinta-suave">{accountName}</span>}
        </span>
        <button
          type="button"
          onClick={toggleIgnored}
          aria-label={`${ignored ? "Voltar a contar" : "Ignorar"} ${description}`}
          className="min-h-8 justify-self-end rounded-sm text-tinta-suave vinculo hover:text-tinta"
        >
          {ignored ? "Voltar a contar" : "Ignorar"}
        </button>
      </div>
      {error && (
        <p role="alert" className="pb-3 text-erro">
          {error}
        </p>
      )}
    </>
  );
}
