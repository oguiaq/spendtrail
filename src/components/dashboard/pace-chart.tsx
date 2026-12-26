"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { monthName } from "@/core/dates";
import { formatCents } from "@/core/money/money";
import { formatAxisCents } from "./axis";

type Props = {
  month: string;
  previousMonth: string;
  /** Gasto acumulado por dia. A posição 0 é o dia 1. */
  current: readonly number[];
  previous: readonly number[];
};

/** Mostra em que dia do mês o gasto passou, ou não, o do mês anterior. */
export function PaceChart({ month, previousMonth, current, previous }: Props) {
  const days = Array.from({ length: Math.max(current.length, previous.length) }, (_, index) => ({
    day: index + 1,
    current: current[index] ?? null,
    previous: previous[index] ?? null,
  }));
  const [name, previousName] = [monthName(month), monthName(previousMonth)];
  const ahead = days.filter((item) => (item.current ?? 0) > (item.previous ?? Infinity)).length;

  return (
    <section aria-labelledby="titulo-ritmo">
      <h2 id="titulo-ritmo" className="text-2xl font-semibold tracking-tight">
        Ritmo do mês
      </h2>
      <p className="mt-1 min-h-6 text-tinta-suave">
        {ahead === 0
          ? `O gasto somado não passou o de ${previousName} em nenhum dia`
          : `Em ${ahead} de ${current.length} dias, o gasto somado estava acima do de ${previousName}`}
      </p>
      <div aria-hidden="true" className="mt-5 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={days}
            margin={{ top: 4, right: 8, bottom: 0, left: 0 }}
            accessibilityLayer={false}
          >
            <CartesianGrid vertical={false} stroke="var(--color-linha)" />
            <XAxis
              dataKey="day"
              ticks={[1, 10, 20, days.length]}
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
            <Tooltip
              isAnimationActive={false}
              cursor={{ stroke: "var(--color-tinta)" }}
              content={({ active, payload }) => {
                const item = payload[0]?.payload as (typeof days)[number] | undefined;
                if (!active || !item) return null;
                return (
                  <div className="rounded-md border-2 border-tinta bg-fundo px-3 py-2 tabular-nums">
                    <p className="font-medium">Até o dia {item.day}</p>
                    {item.current !== null && (
                      <p>
                        {name}: {formatCents(item.current)}
                      </p>
                    )}
                    {item.previous !== null && (
                      <p className="text-tinta-suave">
                        {previousName}: {formatCents(item.previous)}
                      </p>
                    )}
                  </div>
                );
              }}
            />
            <Line
              dataKey="previous"
              type="stepAfter"
              stroke="var(--color-outros)"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 4 }}
              isAnimationActive={false}
            />
            <Line
              dataKey="current"
              type="stepAfter"
              stroke="var(--color-tinta)"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-4 flex gap-5">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-1 w-5 bg-tinta" />
          {name}
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-1 w-5 bg-outros" />
          {previousName}
        </li>
      </ul>
    </section>
  );
}
