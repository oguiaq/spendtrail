"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { EmptyLedger } from "@/components/ledger/empty-ledger";
import { useLedger } from "@/components/ledger/ledger-context";
import { CATEGORIES, CATEGORY_LABELS } from "@/core/categories";
import { isMonth, monthLabel } from "@/core/dates";
import { filterTransactions, KINDS, monthsOf, type TransactionGroup } from "@/core/ledger";
import { formatCents } from "@/core/money/money";
import { TransactionList } from "./transaction-list";

const GROUPS: readonly TransactionGroup[] = [...CATEGORIES, ...KINDS];
const GROUP_LABELS: Record<TransactionGroup, string> = {
  ...CATEGORY_LABELS,
  ENTRADAS: "Entradas",
  IGNORADAS: "Fora das contas",
};

/** Os filtros ficam no endereço: dá para voltar, recarregar e guardar o link. */
export function TransactionsView() {
  const { transactions } = useLedger();
  const pathname = usePathname();
  const params = useSearchParams();

  const query = params.get("busca") ?? "";
  const monthParam = params.get("mes") ?? "";
  const month = isMonth(monthParam) ? monthParam : null;
  const group = GROUPS.find((item) => item === params.get("categoria")) ?? null;

  function setParam(name: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    window.history.replaceState(null, "", next.size > 0 ? `${pathname}?${next}` : pathname);
  }

  if (transactions.length === 0) return <EmptyLedger />;

  const visible = filterTransactions(transactions, { query, month, group });
  const total = visible.reduce(
    (sum, { amountCents, ignored }) => (ignored || amountCents > 0 ? sum : sum - amountCents),
    0,
  );

  return (
    <div className="max-w-4xl">
      <h1 className="titulo">Transações</h1>
      <div
        role="search"
        className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-[minmax(0,1fr)_auto_auto]"
      >
        <label className="col-span-2 flex flex-col gap-1.5 font-medium sm:col-span-1">
          Buscar
          <input
            type="search"
            // O campo cuida do próprio texto: esperar o endereço mudar atrasaria a digitação.
            defaultValue={query}
            onChange={(event) => setParam("busca", event.target.value)}
            placeholder="padaria"
            className="campo font-normal"
          />
        </label>
        <label className="flex flex-col gap-1.5 font-medium">
          Mês
          <select
            value={month ?? ""}
            onChange={(event) => setParam("mes", event.target.value)}
            className="campo font-normal"
          >
            <option value="">Todos</option>
            {monthsOf(transactions).map((item) => (
              <option key={item} value={item}>
                {monthLabel(item)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 font-medium">
          Categoria
          <select
            value={group ?? ""}
            onChange={(event) => setParam("categoria", event.target.value)}
            className="campo font-normal"
          >
            <option value="">Todas</option>
            {GROUPS.map((item) => (
              <option key={item} value={item}>
                {GROUP_LABELS[item]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p aria-live="polite" className="mt-8 mb-3 text-lg">
        {visible.length === 1 ? "1 transação" : `${visible.length} transações`},{" "}
        {formatCents(total)} em gastos
      </p>
      <TransactionList filter={{ query, month, group }} />
    </div>
  );
}
