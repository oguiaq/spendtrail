const compact = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

/** Escala curta para os eixos: 250000 centavos vira "2,5 mil". */
export function formatAxisCents(cents: number): string {
  const reais = cents / 100;
  return reais >= 1000 ? `${compact.format(reais / 1000)} mil` : compact.format(reais);
}
