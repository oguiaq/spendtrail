"use client";

import { useEffect, useState } from "react";
import { Amount } from "@/components/amount";
import { CATEGORY_COLORS } from "@/components/category-colors";
import { CATEGORY_LABELS } from "@/core/categories";
import type { LedgerTransaction } from "@/core/ledger";

const STEP_MS = 110;

/**
 * Lê um mês compra por compra: o texto do banco passa, o quadrado ganha a cor da
 * categoria e o total sobe. Roda uma vez; depois, passar o mouse volta a cada compra.
 */
export function TrailReveal({ purchases }: { purchases: readonly LedgerTransaction[] }) {
  const [readCount, setReadCount] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const isDone = readCount >= purchases.length;

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setInterval(
      () => setReadCount((count) => (reduced ? purchases.length : count + 1)),
      reduced ? 0 : STEP_MS,
    );
    if (isDone) clearInterval(timer);
    return () => clearInterval(timer);
  }, [isDone, purchases.length]);

  const current = purchases[hovered ?? (isDone ? -1 : readCount - 1)];
  const total = purchases
    .slice(0, readCount)
    .reduce((sum, { amountCents }) => sum - amountCents, 0);

  return (
    <div aria-hidden="true">
      <div className="flex items-end gap-px sm:gap-0.5" onPointerLeave={() => setHovered(null)}>
        {purchases.map(({ id, category, amountCents }, index) => (
          <span
            key={id}
            onPointerEnter={() => isDone && setHovered(index)}
            style={{ flexGrow: Math.sqrt(-amountCents) }}
            className={`aspect-square min-w-0 basis-0 rounded-[1px] ring-tinta transition-colors hover:ring-2 sm:rounded-xs ${index < readCount ? CATEGORY_COLORS[category] : "bg-realce"}`}
          />
        ))}
      </div>
      <div className="mt-5 grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6">
        <p className="min-w-0 text-xl leading-7 sm:text-2xl sm:leading-8">
          {current ? (
            <>
              <span className="block truncate font-mono text-sm text-tinta-suave sm:text-base">
                {current.description}
              </span>
              <span className="flex items-center gap-2.5 font-medium">
                <span className={`size-4 rounded-xs ${CATEGORY_COLORS[current.category]}`} />
                {CATEGORY_LABELS[current.category]}
              </span>
            </>
          ) : (
            isDone && (
              <>
                <span className="block font-medium">Um mês inteiro, em ordem.</span>
                <span className="block text-base text-tinta-suave">
                  Cada quadrado é uma compra. A área é o valor.
                </span>
              </>
            )
          )}
        </p>
        <p className="text-right text-3xl font-semibold tracking-tight tabular-nums sm:text-5xl">
          <Amount cents={current && hovered !== null ? -current.amountCents : total} large />
        </p>
      </div>
    </div>
  );
}
