"use client";

import { useRef, useState } from "react";
import { Amount } from "@/components/amount";
import { CATEGORY_COLORS } from "@/components/category-colors";
import { CategoryMap } from "@/components/dashboard/category-map";
import { type Category, CATEGORY_LABELS } from "@/core/categories";
import { type ReportTransaction, spendingByCategory } from "@/core/reports/spending";

export function MonthExplorer({ transactions }: { transactions: ReportTransaction[] }) {
  const [selected, setSelected] = useState<Category | null>(null);
  const listRef = useRef<HTMLElement>(null);

  const visible = selected
    ? transactions.filter((transaction) => transaction.category === selected)
    : transactions;

  function toggle(category: Category) {
    setSelected(category === selected ? null : category);
    // No celular a lista fica abaixo dos blocos: sem rolar, o toque pareceria não ter efeito.
    const list = listRef.current;
    if (category !== selected && list && list.getBoundingClientRect().top > innerHeight * 0.7) {
      list.scrollIntoView();
    }
  }

  return (
    <div className="grid gap-x-10 gap-y-12 lg:grid-cols-[minmax(0,1.7fr)_minmax(20rem,1fr)]">
      <CategoryMap
        spending={spendingByCategory(transactions)}
        selected={selected}
        onSelect={toggle}
      />
      <section ref={listRef} aria-labelledby="titulo-lista" className="scroll-mt-4">
        <div className="flex min-h-8 items-baseline justify-between gap-4">
          <h2 id="titulo-lista" aria-live="polite" className="text-lg font-semibold">
            {selected ? CATEGORY_LABELS[selected] : "Todas as compras"}
          </h2>
          {selected && (
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="cursor-pointer underline underline-offset-4 hover:no-underline"
            >
              Ver todas
            </button>
          )}
        </div>
        <ul className="mt-2 divide-y divide-linha">
          {visible.map(({ date, description, amountCents, category }) => (
            <li
              key={`${date} ${description}`}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 py-2.5"
            >
              <span className="truncate font-mono text-[0.8125rem] leading-6 text-tinta-suave">
                {description}
              </span>
              <span className="row-span-2 self-center text-lg tabular-nums">
                <Amount cents={-amountCents} />
              </span>
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`size-2.5 rounded-xs ${CATEGORY_COLORS[category]}`}
                />
                {CATEGORY_LABELS[category]}
                <span className="text-tinta-suave tabular-nums">
                  {date.slice(8)}/{date.slice(5, 7)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
