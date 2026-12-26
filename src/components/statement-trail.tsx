import { formatCents } from "@/core/money/money";

/** Transações inventadas: mostram como a linha do banco vira um gasto legível. */
const EXAMPLES = [
  {
    raw: "PIX ENVIADO IMOB CENTRAL LTDA",
    category: "Moradia",
    cents: 145_000,
    color: "bg-moradia",
  },
  {
    raw: "COMPRA CARTAO 1234 MERCADO XYZ",
    category: "Mercado",
    cents: 61_238,
    color: "bg-mercado",
  },
  {
    raw: "POSTO ESTRELA 0041 SAO PAULO BR",
    category: "Transporte",
    cents: 24_000,
    color: "bg-transporte",
  },
  { raw: "PAG*CinePraca", category: "Lazer", cents: 8_400, color: "bg-lazer" },
  {
    raw: "DEB AUT STREAMFLIX 03/12",
    category: "Assinaturas",
    cents: 3_990,
    color: "bg-assinaturas",
  },
];

const largest = Math.max(...EXAMPLES.map((example) => example.cents));

export function StatementTrail() {
  return (
    <figure className="rounded-lg bg-papel px-5 py-6 sm:px-8 sm:py-8">
      <ul className="space-y-6">
        {EXAMPLES.map(({ raw, category, cents, color }) => (
          <li key={raw}>
            <p className="font-mono text-xs break-words text-tinta-suave sm:text-sm">{raw}</p>
            <div className="mt-1 flex items-baseline justify-between gap-4 text-lg">
              <span className="font-display font-semibold">{category}</span>
              <span className="tabular-nums">{formatCents(cents)}</span>
            </div>
            <div
              aria-hidden="true"
              className={`mt-2 h-3 min-w-1 rounded-r-full ${color}`}
              style={{ width: `${(cents / largest) * 100}%` }}
            />
          </li>
        ))}
      </ul>
      <figcaption className="mt-8 text-sm text-tinta-suave">
        Exemplo com dados inventados. Em cima, o texto do banco. Embaixo, o que o Spendtrail mostra.
      </figcaption>
    </figure>
  );
}
