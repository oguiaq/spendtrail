import { shortDate } from "@/core/dates";
import type { Statement } from "@/core/import/statement";
import { formatCents } from "@/core/money/money";

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** Resume o que foi lido, para um sinal ou coluna trocada saltar aos olhos. */
export function StatementSummary({ statement }: { statement: Statement }) {
  const { entries, errors, balanceLines } = statement;
  const dates = entries.map(({ date }) => date).sort();
  const [first, last] = [dates[0], dates.at(-1)];
  let income = 0;
  let spending = 0;
  for (const { amountCents } of entries) {
    if (amountCents > 0) income += amountCents;
    else spending -= amountCents;
  }

  return (
    <div className="space-y-5">
      <p aria-live="polite" className="max-w-3xl text-xl leading-relaxed">
        {first && last ? (
          <>
            {plural(entries.length, "transação lida", "transações lidas")}, de {shortDate(first)} a{" "}
            {shortDate(last)}: {formatCents(spending)} em gastos e {formatCents(income)} em
            entradas.
          </>
        ) : (
          "Nenhuma linha pôde ser lida com estas colunas."
        )}
        {balanceLines > 0 &&
          ` ${plural(balanceLines, "linha de saldo ficou", "linhas de saldo ficaram")} de fora.`}
      </p>
      {errors.length > 0 && (
        <details open={errors.length <= 5} className="max-w-3xl border-l-4 border-erro pl-4">
          <summary className="font-semibold">
            {plural(errors.length, "linha com problema", "linhas com problema")}. O resto do arquivo
            pode ser importado.
          </summary>
          <ul className="mt-2 space-y-1">
            {errors.map(({ line, message }) => (
              <li key={`${line} ${message}`}>
                <span className="font-semibold">Linha {line}:</span> {message}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
