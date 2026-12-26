/** O que todo formato de extrato precisa produzir. O resto do app só conhece isto. */

export type StatementEntry = {
  /** Linha do arquivo, para o usuário achar a origem. */
  line: number;
  /** AAAA-MM-DD. */
  date: string;
  description: string;
  /** Negativo é gasto, positivo é entrada. */
  amountCents: number;
  /** Identificador dado pelo banco (FITID do OFX), quando existe. */
  externalId?: string;
};

export type StatementError = { line: number; message: string };

export type Statement = {
  entries: StatementEntry[];
  /** Linhas com problema. As outras são lidas normalmente. */
  errors: StatementError[];
  /** Linhas de saldo: não são transações e contariam dinheiro em dobro. */
  balanceLines: number;
  /** Nome do banco, quando o arquivo informa. */
  suggestedAccount?: string;
};

/** Reconhece "SALDO ANTERIOR", "SALDO DO DIA" e semelhantes. */
export function isBalanceLine(description: string): boolean {
  return /^\s*saldo\b/i.test(description);
}
