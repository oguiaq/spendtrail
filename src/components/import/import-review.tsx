"use client";

import { Amount } from "@/components/amount";
import { shortDate } from "@/core/dates";
import type { EntryStatus } from "@/core/import/plan";
import type { StatementEntry } from "@/core/import/statement";

export type ReviewEntry = StatementEntry & { status: EntryStatus; index: number };

const GROUPS: { status: EntryStatus; title: string; help: string }[] = [
  {
    status: "similar",
    title: "Parecidas com o que você já tem",
    help: "Mesmo dia e valor de uma transação guardada, com outro texto. Marque se forem compras diferentes.",
  },
  { status: "new", title: "Novas", help: "" },
  {
    status: "duplicate",
    title: "Já importadas",
    help: "Ficam de fora para não contar duas vezes.",
  },
];

type Props = {
  entries: readonly ReviewEntry[];
  chosen: ReadonlySet<number>;
  onToggle: (index: number) => void;
};

export function ImportReview({ entries, chosen, onToggle }: Props) {
  return (
    <div className="max-w-4xl space-y-10">
      {GROUPS.map(({ status, title, help }) => {
        const group = entries.filter((entry) => entry.status === status);
        if (group.length === 0) return null;
        return (
          <section key={status} aria-label={title}>
            <h3 className="text-lg font-semibold">
              {title} <span className="font-normal text-tinta-suave">{group.length}</span>
            </h3>
            {help && <p className="mt-1 max-w-2xl text-tinta-suave">{help}</p>}
            <ul className="mt-2 divide-y divide-linha border-y border-linha">
              {group.map((entry) => (
                <li key={entry.index}>
                  <label className="grid min-h-12 grid-cols-[auto_3.25rem_minmax(0,1fr)_auto] items-center gap-x-3 py-2 not-has-checked:text-tinta-suave">
                    <input
                      type="checkbox"
                      checked={chosen.has(entry.index)}
                      onChange={() => onToggle(entry.index)}
                      className="size-5"
                    />
                    <span className="tabular-nums">{shortDate(entry.date)}</span>
                    <span className="truncate font-mono text-[0.8125rem]" title={entry.description}>
                      {entry.description}
                    </span>
                    <span className="text-lg tabular-nums">
                      <Amount cents={entry.amountCents} />
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
