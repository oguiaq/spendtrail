"use client";

import { useState } from "react";
import { CATEGORY_COLORS } from "@/components/category-colors";
import type { Category } from "@/core/categories";
import { shortDate } from "@/core/dates";
import type { LedgerTransaction } from "@/core/ledger";
import { formatCents } from "@/core/money/money";

const MAX_SIDE_REM = 11;

type Props = { purchases: readonly LedgerTransaction[]; selected: Category | null };

/**
 * A trilha do mês: um quadrado por compra, em ordem, com área proporcional ao
 * valor. O lado é a raiz do valor; com o lado igual ao valor, uma compra duas
 * vezes maior pareceria quatro vezes maior.
 *
 * É um desenho: os mesmos dados estão na lista de compras, que dá para ler e
 * operar pelo teclado.
 */
export function Trail({ purchases, selected }: Props) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const ordered = purchases.toReversed();
  const sides = ordered.map(({ amountCents }) => Math.sqrt(-amountCents));
  const first = ordered[0];
  const last = ordered.at(-1);
  if (!first || !last) return null;

  // Limita a altura do maior quadrado sem mudar a proporção entre eles.
  const total = sides.reduce((sum, side) => sum + side, 0);
  const maxWidth = `calc(${MAX_SIDE_REM}rem * ${total / Math.max(...sides)})`;
  const hovered = ordered.find(({ id }) => id === hoveredId);

  return (
    <figure>
      <div
        role="img"
        aria-label={`Trilha de ${ordered.length} compras, de ${shortDate(first.date)} a ${shortDate(last.date)}`}
        style={{ maxWidth }}
        className="flex items-end gap-px sm:gap-0.5"
        onPointerLeave={() => setHoveredId(null)}
      >
        {ordered.map(({ id, category }, index) => (
          <span
            key={id}
            data-dim={(selected !== null && selected !== category) || undefined}
            onPointerEnter={() => setHoveredId(id)}
            style={{ flexGrow: sides[index] }}
            className={`${CATEGORY_COLORS[category]} aspect-square min-w-0 basis-0 rounded-[1px] ring-tinta transition-opacity hover:ring-2 data-dim:opacity-20 sm:rounded-xs`}
          />
        ))}
      </div>
      <figcaption className="mt-3 flex min-h-6 gap-x-3 text-tinta-suave">
        {hovered ? (
          <>
            <span className="tabular-nums">{shortDate(hovered.date)}</span>
            <span className="truncate font-mono text-[0.8125rem] leading-6">
              {hovered.description}
            </span>
            <span className="whitespace-nowrap text-tinta">
              {formatCents(-hovered.amountCents)}
            </span>
          </>
        ) : (
          `Cada quadrado é uma compra, de ${shortDate(first.date)} a ${shortDate(last.date)}. Quanto maior, mais cara.`
        )}
      </figcaption>
    </figure>
  );
}
