import { Amount } from "@/components/amount";
import type { MonthTotals } from "@/core/reports/months";

/**
 * O que entrou e o que saiu na mesma régua. A parte cheia é o gasto; a vazia é o
 * que sobrou ou, tracejada, o que faltou.
 */
export function FlowBar({ totals }: { totals: MonthTotals }) {
  const { incomeCents, spendingCents, balanceCents } = totals;
  const isShort = balanceCents < 0;
  const covered = Math.min(incomeCents, spendingCents);
  return (
    <section aria-label="Entradas, gastos e saldo">
      <div aria-hidden="true" className="flex h-5 gap-1">
        {covered > 0 && (
          <div style={{ flexGrow: covered }} className="basis-0 rounded-sm bg-tinta" />
        )}
        {balanceCents !== 0 && (
          <div
            style={{ flexGrow: Math.abs(balanceCents) }}
            className={`basis-0 rounded-sm border-2 border-tinta ${isShort ? "border-dashed" : ""}`}
          />
        )}
      </div>
      <dl className="mt-3 flex flex-wrap justify-between gap-x-8 gap-y-3">
        <Figure label="Entrou" cents={incomeCents} />
        <Figure label="Saiu" cents={spendingCents} />
        <Figure label={isShort ? "Faltou" : "Sobrou"} cents={Math.abs(balanceCents)} />
      </dl>
    </section>
  );
}

function Figure({ label, cents }: { label: string; cents: number }) {
  return (
    <div className="flex items-baseline gap-2.5">
      <dt className="text-tinta-suave">{label}</dt>
      <dd className="text-xl font-medium tabular-nums sm:text-2xl">
        <Amount cents={cents} />
      </dd>
    </div>
  );
}
