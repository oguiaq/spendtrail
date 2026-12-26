import type { Statement } from "../statement";
import { readTable, type Table } from "./csv";
import { isOfx, readOfx } from "./ofx";

/**
 * O que um formato pode devolver: um extrato pronto, ou uma tabela cujas
 * colunas o usuário precisa confirmar.
 */
export type ReadResult =
  { kind: "statement"; statement: Statement } | { kind: "table"; table: Table };

export type StatementFormat = {
  name: string;
  /** Reconhece pelo conteúdo, porque a extensão do arquivo pode mentir. */
  matches: (text: string) => boolean;
  /** Devolve null se o arquivo não tiver nenhuma transação legível. */
  read: (text: string) => ReadResult | null;
};

/**
 * Para aceitar um formato novo, basta incluí-lo aqui. As telas e o banco só
 * conhecem `Statement` e `Table`. O CSV fica por último porque aceita qualquer texto.
 */
export const STATEMENT_FORMATS: readonly StatementFormat[] = [
  {
    name: "OFX",
    matches: isOfx,
    read: (text) => {
      const statement = readOfx(text);
      const isEmpty = statement.entries.length + statement.errors.length === 0;
      return isEmpty ? null : { kind: "statement", statement };
    },
  },
  {
    name: "CSV",
    matches: () => true,
    read: (text) => {
      const table = readTable(text);
      return table && { kind: "table", table };
    },
  },
];

export type OpenedStatement = { format: string; result: ReadResult };

/** Encontra o formato e lê o arquivo, ou devolve null se nada servir. */
export function openStatement(
  text: string,
  formats: readonly StatementFormat[] = STATEMENT_FORMATS,
): OpenedStatement | null {
  const format = formats.find(({ matches }) => matches(text));
  const result = format?.read(text);
  return format && result ? { format: format.name, result } : null;
}
