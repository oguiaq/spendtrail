import { formatCents } from "@/core/money/money";

/** Valor em reais com os centavos menores, para o olho ir direto ao que pesa. */
export function Amount({ cents }: { cents: number }) {
  const [reais, fraction] = formatCents(cents).split(",");
  return (
    <span className="whitespace-nowrap">
      {reais}
      <span className="text-[0.62em]">,{fraction}</span>
    </span>
  );
}
