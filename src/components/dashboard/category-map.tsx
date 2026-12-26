import { Amount } from "@/components/amount";
import { CATEGORY_COLORS } from "@/components/category-colors";
import { splitBalanced } from "@/components/split-balanced";
import { type Category, CATEGORY_LABELS } from "@/core/categories";
import { type CategorySpending, totalSpending } from "@/core/reports/spending";

type Props = {
  spending: readonly CategorySpending[];
  selected: Category | null;
  onSelect: (category: Category) => void;
};

/**
 * Mapa de blocos: a área de cada um é proporcional ao gasto. No celular, os
 * grupos somem (display: contents) e os blocos viram uma pilha de faixas.
 */
export function CategoryMap({ spending, selected, onSelect }: Props) {
  return (
    <div
      role="group"
      aria-label="Gastos por categoria"
      className="flex h-[36rem] flex-col gap-1 lg:sticky lg:top-4 lg:h-[clamp(28rem,calc(100dvh-20rem),44rem)] lg:flex-row lg:self-start"
    >
      <Blocks items={spending} depth={0} selected={selected} onSelect={onSelect} />
    </div>
  );
}

function Blocks({
  items,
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
        className={`${CATEGORY_COLORS[category]} relative min-h-11 basis-0 cursor-pointer rounded-md text-left text-black ring-inset hover:ring-2 aria-pressed:ring-4 lg:min-h-0 lg:min-w-0`}
      >
        {/* Fora do fluxo: margens internas do texto mudariam a área do bloco. */}
        <span className="absolute inset-0 flex items-center justify-between gap-2 overflow-hidden px-3 lg:flex-col lg:items-start lg:p-4">
          <span className="font-medium lg:text-lg">{CATEGORY_LABELS[category]}</span>
          <span className={depth <= 2 ? "text-xl lg:text-4xl lg:tracking-tight" : "text-xl"}>
            <Amount cents={cents} large />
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
        <Blocks items={half} depth={depth + 1} selected={selected} onSelect={onSelect} />
      </div>
    ),
  );
}
