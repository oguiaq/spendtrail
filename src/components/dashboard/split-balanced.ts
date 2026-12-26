/**
 * Divide uma lista, sem mudar a ordem, no ponto em que os dois lados somam
 * valores mais próximos. Repetida em cada metade, forma um mapa de blocos em
 * que a área é proporcional ao valor.
 */
export function splitBalanced<T extends { cents: number }>(items: readonly T[]): [T[], T[]] {
  const total = items.reduce((sum, { cents }) => sum + cents, 0);
  let bestIndex = 1;
  let bestGap = Infinity;
  let left = 0;
  for (let index = 1; index < items.length; index++) {
    left += items[index - 1]?.cents ?? 0;
    const gap = Math.abs(total - 2 * left);
    if (gap < bestGap) {
      bestGap = gap;
      bestIndex = index;
    }
  }
  return [items.slice(0, bestIndex), items.slice(bestIndex)];
}
