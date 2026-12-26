import { Amount } from "@/components/amount";
import { CATEGORY_COLORS } from "@/components/category-colors";
import { splitBalanced } from "./split-balanced";
import { type Category, CATEGORY_LABELS } from "@/core/categories";
import { formatCents } from "@/core/money/money";
import { type CategorySpending, totalSpending } from "@/core/reports/spending";

type Props = {
  spending: readonly CategorySpending[];
  /** Mês anterior inteiro, para mostrar a diferença nos blocos grandes. */
  previous?: readonly CategorySpending[] | null;
  selected: Category | null;
  onSelect: (category: Category) => void;
};

/**
 * Mapa de blocos: a área de cada um é proporcional ao gasto. No celular, os
 * grupos somem (display: contents) e os blocos viram uma pilha de faixas.
 */
export function CategoryMap({ spending, previous = null, selected, onSelect }: Props) {
  return (
    <div
      role="group"
      aria-label="Gastos por categoria"
      className="flex h-[36rem] flex-col gap-1 lg:sticky lg:top-4 lg:h-[clamp(28rem,calc(100dvh-20rem),44rem)] lg:flex-row lg:self-start"
    >
      <Blocks
        items={spending}
        previous={previous}
        depth={0}
        selected={selected}
        onSelect={onSelect}
      />
    </div>
  );
}

function Blocks({
  items,
  previous,
  depth,
  selected,
  onSelect,
}: Omit<Props, "spending"> & { items: readonly CategorySpending[]; depth: number }) {
  const [only] = items;
  if (!only) return null;

  if (items.length === 1) {
    const { category, cents } = only;
    return (
      <button
        type="button"
        aria-pressed={selected === category}
        onClick={() => onSelect(category)}
        style={{ flexGrow: cents }}
        className={`${CATEGORY_COLORS[category]} @container-[size] relative min-h-11 basis-0 cursor-pointer rounded-md text-left text-black ring-inset hover:ring-2 aria-pressed:ring-4 lg:min-h-0 lg:min-w-0`}
      >
        {/* Fora do fluxo: margens internas do texto mudariam a área do bloco. */}
        <span className="absolute inset-0 flex items-center justify-between gap-2 overflow-hidden px-3 lg:flex-col lg:items-start lg:p-4 lg:[@container(max-height:6rem)]:flex-row lg:[@container(max-height:6rem)]:items-center lg:[@container(max-height:6rem)]:py-0">
          <span className="font-medium lg:text-lg">{CATEGORY_LABELS[category]}</span>
          <span>
            <span className={depth <= 2 ? "text-xl lg:text-4xl lg:tracking-tight" : "text-xl"}>
              <Amount cents={cents} large />
            </span>
            {previous && depth <= 2 && (
              <span className="mt-1 hidden lg:block">
                {describeChange(
                  cents - (previous.find((item) => item.category === category)?.cents ?? 0),
                )}
              </span>
            )}
          </span>
        </span>
      </button>
    );
  }

  const direction = depth % 2 === 0 ? "lg:flex-col" : "lg:flex-row";
  return splitBalanced(items).map((half) =>
    half.length === 1 ? (
      <Blocks
        key={half[0]?.category}
        items={half}
        previous={previous}
        depth={depth + 1}
        selected={selected}
        onSelect={onSelect}
      />
    ) : (
      <div
        key={half[0]?.category}
        style={{ flexGrow: totalSpending(half) }}
        className={`contents min-h-0 min-w-0 basis-0 gap-1 lg:flex ${direction}`}
      >
        <Blocks
          items={half}
          previous={previous}
          depth={depth + 1}
          selected={selected}
          onSelect={onSelect}
        />
      </div>
    ),
  );
}

function describeChange(cents: number): string {
  if (cents === 0) return "igual ao mês anterior";
  return `${formatCents(Math.abs(cents))} a ${cents > 0 ? "mais" : "menos"}`;
}
