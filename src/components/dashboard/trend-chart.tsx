"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Rectangle,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { useState } from "react";
import { CATEGORY_COLORS } from "@/components/category-colors";
import { CATEGORIES, type Category, CATEGORY_LABELS } from "@/core/categories";
import { monthLabel, monthName } from "@/core/dates";
import { formatCents } from "@/core/money/money";
import type { TrendMonth } from "@/core/reports/months";
import { formatAxisCents } from "./axis";

const COLOR_VARIABLES: Record<Category, string> = {
  MORADIA: "var(--color-moradia)",
  MERCADO: "var(--color-mercado)",
  TRANSPORTE: "var(--color-transporte)",
  LAZER: "var(--color-lazer)",
  SAUDE: "var(--color-saude)",
  ASSINATURAS: "var(--color-assinaturas)",
  OUTROS: "var(--color-outros)",
};

type Props = {
  trend: TrendMonth[];
  month: string;
  selected: Category | null;
  onSelectMonth: (month: string) => void;
};

/** Barras empilhadas dos últimos meses. Com uma categoria escolhida, mostra só ela. */
export function TrendChart({ trend, month, selected, onSelectMonth }: Props) {
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);
  const shown = CATEGORIES.filter(
    (category) =>
      (selected === null || selected === category) &&
      trend.some(({ byCategory }) => byCategory[category] > 0),
  );
  const totalOf = ({ byCategory }: TrendMonth) =>
    shown.reduce((sum, category) => sum + byCategory[category], 0);
  const active =
    trend.find((item) => item.month === hoveredMonth) ?? trend.find((item) => item.month === month);

  return (
    <section aria-labelledby="titulo-meses">
      <h2 id="titulo-meses" className="text-2xl font-semibold tracking-tight">
        {selected ? `${CATEGORY_LABELS[selected]} nos últimos meses` : "Últimos meses"}
      </h2>
      <p className="mt-1 min-h-6 text-tinta-suave">
        {active && `${monthLabel(active.month)}: ${formatCents(totalOf(active))} em gastos`}
      </p>
      <div aria-hidden="true" className="mt-5 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={trend}
            margin={{ top: 4, right: 0, bottom: 0, left: 0 }}
            barCategoryGap="18%"
            accessibilityLayer={false}
            onMouseMove={({ activeLabel }) => setHoveredMonth(String(activeLabel ?? "") || null)}
            onMouseLeave={() => setHoveredMonth(null)}
            onClick={({ activeLabel }) => activeLabel && onSelectMonth(String(activeLabel))}
            className="cursor-pointer"
          >
            <CartesianGrid vertical={false} stroke="var(--color-linha)" />
            <XAxis
              dataKey="month"
              tickFormatter={(value: string) => monthName(value).slice(0, 3)}
              tickLine={false}
              axisLine={{ stroke: "var(--color-tinta)" }}
              tick={{ fill: "var(--color-tinta)", fontSize: 14 }}
              interval={0}
            />
            <YAxis
              width={52}
              tickFormatter={formatAxisCents}
              tickLine={false}
              axisLine={false}
              tickCount={4}
              tick={{ fill: "var(--color-tinta-suave)", fontSize: 14 }}
            />
            {shown.map((category) => (
              <Bar
                key={category}
                dataKey={({ byCategory }: TrendMonth) => byCategory[category]}
                name={CATEGORY_LABELS[category]}
                stackId="gastos"
                fill={COLOR_VARIABLES[category]}
                // Separa os pedaços com a cor do fundo: vizinhos não se misturam.
                stroke="var(--color-fundo)"
                strokeWidth={2}
                maxBarSize={88}
                isAnimationActive={false}
                shape={(props: object) => {
                  const isActive =
                    (props as { payload: TrendMonth }).payload.month === active?.month;
                  return (
                    <g>
                      {/* Fundo opaco: sem ele, a grade apareceria através da barra clara. */}
                      <Rectangle {...props} fill="var(--color-fundo)" />
                      <Rectangle {...props} fillOpacity={isActive ? 1 : 0.45} />
                    </g>
                  );
                }}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      {!selected && (
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5">
          {shown.map((category) => (
            <li key={category} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`size-3 rounded-xs ${CATEGORY_COLORS[category]}`}
              />
              {CATEGORY_LABELS[category]}
            </li>
          ))}
        </ul>
      )}
      <details className="mt-4">
        <summary className="w-fit underline underline-offset-4">Ver em tabela</summary>
        <div
          className="mt-3 overflow-x-auto"
          tabIndex={0}
          role="group"
          aria-label="Tabela dos meses"
        >
          <table className="w-full text-right tabular-nums">
            <thead>
              <tr className="border-b-2 border-tinta">
                <th scope="col" className="py-2 pr-4 text-left font-medium">
                  Mês
                </th>
                <th scope="col" className="px-4 py-2 font-medium">
                  Entrou
                </th>
                <th scope="col" className="px-4 py-2 font-medium">
                  {selected ? CATEGORY_LABELS[selected] : "Saiu"}
                </th>
                <th scope="col" className="py-2 pl-4 font-medium">
                  Saldo
                </th>
              </tr>
            </thead>
            <tbody>
              {trend.toReversed().map((item) => (
                <tr key={item.month} className="border-b border-linha whitespace-nowrap">
                  <th scope="row" className="py-2 pr-4 text-left font-normal">
                    <button
                      type="button"
                      onClick={() => onSelectMonth(item.month)}
                      aria-current={item.month === month || undefined}
                      className="vinculo aria-[current]:font-semibold aria-[current]:no-underline"
                    >
                      {monthLabel(item.month)}
                    </button>
                  </th>
                  <td className="px-4 py-2">{formatCents(item.incomeCents)}</td>
                  <td className="px-4 py-2">{formatCents(totalOf(item))}</td>
                  <td className="py-2 pl-4">{formatCents(item.balanceCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
