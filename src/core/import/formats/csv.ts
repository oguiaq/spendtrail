import { parseDate } from "../../dates";
import { type AmountFormat, parseCents } from "../../money/money";
import { normalizeText } from "../../text";
import { detectAmountFormat } from "../amount";
import { isBalanceLine, type Statement } from "../statement";

export type TableRow = { line: number; cells: string[] };

/** Arquivo em colunas. Precisa que alguém diga qual coluna é qual. */
export type Table = {
  /** Título de cada coluna, ou "Coluna 1" quando o arquivo não tem títulos. */
  columns: string[];
  rows: TableRow[];
};

export type ColumnMapping = {
  date: number;
  description: number;
  amount: number;
  amountFormat: AmountFormat;
  /** Faturas de cartão costumam trazer a compra com valor positivo. */
  invertSign: boolean;
};

const DELIMITERS = [";", ",", "\t", "|"];

/** Separa linhas e colunas respeitando aspas, que podem conter o separador e quebras de linha. */
export function splitRows(text: string, delimiter: string, useQuotes = true): TableRow[] {
  const rows: TableRow[] = [];
  let cells: string[] = [];
  let cell = "";
  let quoted = false;
  let line = 1;
  let startLine = 1;

  const endRow = () => {
    cells.push(cell.trim());
    if (cells.some(Boolean)) rows.push({ line: startLine, cells });
    cells = [];
    cell = "";
  };

  for (let index = 0; index < text.length; index++) {
    const char = text.charAt(index);
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        cell += '"';
        index++;
      } else if (char === '"') {
        quoted = false;
      } else {
        if (char === "\n") line++;
        cell += char;
      }
    } else if (useQuotes && char === '"' && cell.trim() === "") {
      quoted = true;
      cell = "";
    } else if (char === delimiter) {
      cells.push(cell.trim());
      cell = "";
    } else if (char === "\n") {
      endRow();
      line++;
      startLine = line;
    } else {
      cell += char;
    }
  }
  // Aspas que nunca fecham engoliriam o resto do arquivo. Nesse caso são texto comum.
  if (quoted) return splitRows(text, delimiter, false);
  endRow();
  return rows;
}

/** Uma linha de transação tem ao menos uma data, um valor e mais alguma coisa. */
function looksLikeEntry({ cells }: TableRow): boolean {
  return (
    cells.length >= 3 &&
    cells.some((cell) => parseDate(cell)) &&
    cells.some((cell) => !parseDate(cell) && isAmount(cell))
  );
}

function isAmount(cell: string): boolean {
  return parseCents(cell, "br").ok || parseCents(cell, "intl").ok;
}

/** Lê a tabela, ou devolve null se nenhuma linha parecer uma transação. */
export function readTable(text: string): Table | null {
  let rows: TableRow[] = [];
  let bestCount = 0;
  for (const delimiter of DELIMITERS) {
    const candidate = splitRows(text, delimiter);
    const count = candidate.filter(looksLikeEntry).length;
    if (count > bestCount) [rows, bestCount] = [candidate, count];
  }
  const first = rows.findIndex(looksLikeEntry);
  const firstEntry = rows[first];
  if (!firstEntry) return null;

  // Bancos põem nome, agência e período antes da tabela. Os títulos são a última
  // linha, antes da primeira transação, que preenche as colunas só com texto.
  const width = firstEntry.cells.length;
  const header = rows
    .slice(0, first)
    .findLast(
      ({ cells }) =>
        cells.filter(Boolean).length >= Math.max(3, width - 1) &&
        !cells.some((cell) => parseDate(cell) || isAmount(cell)),
    );

  return {
    columns: Array.from(
      { length: width },
      (_, index) => header?.cells[index] || `Coluna ${index + 1}`,
    ),
    // Uma linha quebrada logo após os títulos ainda deve virar um erro visível.
    rows: header ? rows.slice(rows.indexOf(header) + 1) : rows.slice(first),
  };
}

const TITLES = {
  date: /^(data|date|dt)\b/,
  description:
    /\b(descricao|historico|lancamento|estabelecimento|title|titulo|description|detalhes|memo)\b/,
  amount: /\b(valor|amount|montante|quantia)\b/,
};

/** Sugere as colunas pelos títulos e, se eles não ajudarem, pelo conteúdo. */
export function suggestMapping({ columns, rows }: Table): ColumnMapping {
  const titles = columns.map(normalizeText);
  const sample = rows.filter(looksLikeEntry).slice(0, 50);
  const share = (column: number, test: (cell: string) => boolean) =>
    sample.filter(({ cells }) => test(cells[column] ?? "")).length / Math.max(1, sample.length);

  const taken = new Set<number>();
  const pick = (title: RegExp, score: (column: number) => number) => {
    let best = -1;
    let bestScore = -1;
    for (const [column, text] of titles.entries()) {
      if (taken.has(column)) continue;
      const total = score(column) + (title.test(text) ? 2 : 0);
      if (total > bestScore) [best, bestScore] = [column, total];
    }
    taken.add(best);
    return best;
  };

  const date = pick(TITLES.date, (column) => share(column, (cell) => parseDate(cell) !== null));
  const amount = pick(
    TITLES.amount,
    // Coluna de saldo também tem valores, mas não é o valor da compra.
    (column) => share(column, isAmount) - (/\bsaldo\b/.test(titles[column] ?? "") ? 1 : 0),
  );
  const description = pick(TITLES.description, (column) => {
    const longest = Math.max(...sample.map(({ cells }) => (cells[column] ?? "").length), 0);
    return share(column, (cell) => /\p{L}{3}/u.test(cell)) + Math.min(longest, 60) / 100;
  });

  const amounts = sample.map(({ cells }) => cells[amount] ?? "");
  const amountFormat = detectAmountFormat(amounts);
  const invertSign = looksLikeCardBill(titles, amounts, amountFormat);
  return { date, description, amount, amountFormat, invertSign };
}

/**
 * Fatura de cartão: quase tudo é positivo, menos pagamentos e estornos, e não há
 * coluna de saldo. É só um palpite, que a tela mostra para o usuário confirmar.
 */
function looksLikeCardBill(titles: string[], amounts: string[], format: AmountFormat): boolean {
  if (amounts.length < 3 || titles.some((title) => /\bsaldo\b/.test(title))) return false;
  const positive = amounts.filter((text) => {
    const amount = parseCents(text, format);
    return amount.ok && amount.cents > 0;
  });
  return positive.length / amounts.length >= 0.7;
}

const AMOUNT_PROBLEMS = {
  empty: "o valor está vazio",
  invalid: "o valor não é um número neste formato",
  "out-of-range": "o valor é grande demais",
};

/** Aplica o mapeamento. Cada linha com problema vira um erro, e as outras seguem. */
export function readMappedTable({ rows }: Table, mapping: ColumnMapping): Statement {
  const statement: Statement = { entries: [], errors: [], balanceLines: 0 };
  for (const { line, cells } of rows) {
    const rawDate = cells[mapping.date] ?? "";
    const description = (cells[mapping.description] ?? "").replace(/\s+/g, " ");
    const rawAmount = cells[mapping.amount] ?? "";

    if (isBalanceLine(description)) {
      statement.balanceLines++;
      continue;
    }
    const date = parseDate(rawDate);
    if (!date) {
      const message = rawDate ? `“${rawDate}” não é uma data válida.` : "a data está vazia.";
      statement.errors.push({ line, message });
      continue;
    }
    const amount = parseCents(rawAmount, mapping.amountFormat);
    if (!amount.ok) {
      const shown = rawAmount ? ` (“${rawAmount}”)` : "";
      statement.errors.push({ line, message: `${AMOUNT_PROBLEMS[amount.reason]}${shown}.` });
      continue;
    }
    if (!description) {
      statement.errors.push({ line, message: "a descrição está vazia." });
      continue;
    }
    const amountCents = mapping.invertSign && amount.cents !== 0 ? -amount.cents : amount.cents;
    statement.entries.push({ line, date, description, amountCents });
  }
  return statement;
}
