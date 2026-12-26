import { formatCents } from "@/core/money/money";

/** Valor em reais com os centavos menores, para o olho ir direto ao que pesa. */
export function Amount({ cents, large = false }: { cents: number; large?: boolean }) {
  const [reais, fraction] = formatCents(cents).split(",");
  return (
    <span className="whitespace-nowrap">
      {reais}
      <span className={large ? "text-[0.62em]" : "text-[0.8em]"}>,{fraction}</span>
    </span>
  );
}
