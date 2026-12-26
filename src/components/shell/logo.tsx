/** Quadrados que crescem: a trilha de compras do mês. */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-lg font-semibold">
      <svg viewBox="0 0 34 16" className="h-4 w-auto" aria-hidden="true">
        <rect x="0" y="12" width="4" height="4" className="fill-transporte" />
        <rect x="5" y="9" width="7" height="7" className="fill-lazer" />
        <rect x="13" y="13" width="3" height="3" className="fill-assinaturas" />
        <rect x="17" y="0" width="16" height="16" className="fill-moradia" />
      </svg>
      Spendtrail
    </span>
  );
}
