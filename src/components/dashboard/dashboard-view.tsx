"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { Amount } from "@/components/amount";
import { EmptyLedger } from "@/components/ledger/empty-ledger";
import { useLedger } from "@/components/ledger/ledger-context";
import { TransactionList } from "@/components/transactions/transaction-list";
import { type Category, CATEGORY_LABELS } from "@/core/categories";
import { daysInMonth, isMonth, monthName, monthOf } from "@/core/dates";
import { monthsOf } from "@/core/ledger";
import { formatCents } from "@/core/money/money";
import {
  compareWithPreviousMonth,
  cumulativeSpending,
  inMonth,
  type MonthComparison,
  monthlyTrend,
  sumMonth,
} from "@/core/reports/months";
import { spendingByCategory } from "@/core/reports/spending";
import { CategoryMap } from "./category-map";
import { FlowBar } from "./flow-bar";
import { MonthNav } from "./month-nav";
import { PaceChart } from "./pace-chart";
import { Trail } from "./trail";
import { TrendChart } from "./trend-chart";

const TREND_MONTHS = 6;

export function DashboardView() {
  const { transactions, today, basePath } = useLedger();
  const pathname = usePathname();
  const params = useSearchParams();
  const [selected, setSelected] = useState<Category | null>(null);
  const listRef = useRef<HTMLElement>(null);

  const months = monthsOf(transactions);
  const requested = params.get("mes") ?? "";
  const month = isMonth(requested) && months.includes(requested) ? requested : months[0];
  if (!month) return <EmptyLedger />;

  const monthTransactions = inMonth(transactions, month);
  const purchases = monthTransactions.filter((item) => !item.ignored && item.amountCents < 0);
  const spending = spendingByCategory(purchases);
  const totals = sumMonth(monthTransactions);
  const comparison = compareWithPreviousMonth(transactions, month, today);
  // Uma correção pode esvaziar a categoria escolhida: sem ela, o filtro não faz sentido.
  const category = spending.some((item) => item.category === selected) ? selected : null;
  const name = monthName(month);
  const title = name.charAt(0).toUpperCase() + name.slice(1);

  function changeMonth(next: string) {
    const query = new URLSearchParams(params);
    query.set("mes", next);
    window.history.pushState(null, "", `${pathname}?${query}`);
  }

  function toggleCategory(next: Category) {
    setSelected(next === category ? null : next);
    // No celular a lista fica abaixo dos blocos: sem rolar, o toque pareceria não ter efeito.
    const list = listRef.current;
    if (next !== category && list && list.getBoundingClientRect().top > innerHeight * 0.7) {
      list.scrollIntoView();
    }
  }

  return (
    <div className="space-y-14 sm:space-y-16">
      <div>
        <MonthNav months={months} month={month} onChange={changeMonth} />
        <div className="mt-6 grid items-end gap-x-10 gap-y-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(20rem,1fr)]">
          <h1 className="text-[clamp(2.75rem,6vw,5.5rem)] leading-[1.06] font-semibold tracking-[-0.04em]">
            {totals.spendingCents > 0 ? (
              <>
                {title} custou <Amount cents={totals.spendingCents} large />
              </>
            ) : (
              `${title} não teve gastos`
            )}
          </h1>
          <p className="text-lg leading-relaxed text-pretty">
            {comparison
              ? describeComparison(comparison)
              : "Ainda não há mês anterior para comparar."}
          </p>
        </div>
        <div className="mt-8">
          <FlowBar totals={totals} />
        </div>
      </div>

      <Trail purchases={purchases} selected={category} />

      <div className="grid gap-x-10 gap-y-12 lg:grid-cols-[minmax(0,1.7fr)_minmax(22rem,1fr)]">
        {spending.length > 0 && (
          <CategoryMap
            spending={spending}
            previous={comparison && comparison.untilDay === null ? comparison.previous : null}
            selected={category}
            onSelect={toggleCategory}
          />
        )}
        <section ref={listRef} aria-labelledby="titulo-lista" className="scroll-mt-4">
          <div className="mb-3 flex min-h-8 items-baseline justify-between gap-4">
            <h2
              id="titulo-lista"
              aria-live="polite"
              className="text-2xl font-semibold tracking-tight"
            >
              {category ? CATEGORY_LABELS[category] : "Transações"}
            </h2>
            {category ? (
              <button type="button" onClick={() => setSelected(null)} className="vinculo">
                Ver todas
              </button>
            ) : (
              <Link href={`${basePath}/transacoes?mes=${month}`} className="vinculo">
                Buscar
              </Link>
            )}
          </div>
          <TransactionList key={month} filter={{ month, group: category }} pageSize={12} />
        </section>
      </div>

      <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
        <TrendChart
          trend={monthlyTrend(transactions, month, TREND_MONTHS)}
          month={month}
          selected={category}
          onSelectMonth={changeMonth}
        />
        {comparison && (
          <PaceChart
            month={month}
            previousMonth={comparison.previousMonth}
            current={cumulativeSpending(
              transactions,
              month,
              month === monthOf(today) ? Number(today.slice(8)) : daysInMonth(month),
            )}
            previous={cumulativeSpending(transactions, comparison.previousMonth)}
          />
        )}
      </div>
    </div>
  );
}

function describeComparison(comparison: MonthComparison): string {
  const { differenceCents, largestIncrease, previousMonth, untilDay } = comparison;
  const previous = monthName(previousMonth);
  const period = untilDay === null ? "" : ` até o dia ${untilDay}`;
  if (differenceCents === 0) return `O mesmo que em ${previous}${period}.`;

  const amount = formatCents(Math.abs(differenceCents));
  const text = `São ${amount} a ${differenceCents > 0 ? "mais" : "menos"} que em ${previous}${period}.`;
  if (!largestIncrease) return text;
  const category = CATEGORY_LABELS[largestIncrease.category].toLowerCase();
  return `${text} O que mais subiu foi ${category}, com ${formatCents(largestIncrease.cents)}.`;
}
