import { normalizeText } from "../text";
import type { StatementEntry } from "./statement";

/** O que já está guardado na conta e serve para reconhecer repetições. */
export type ExistingEntry = {
  date: string;
  description: string;
  amountCents: number;
  /** 1 para a primeira compra igual do dia, 2 para a segunda e assim por diante. */
  occurrence: number;
  externalId: string | null;
};

/**
 * - `new`: ainda não está na conta.
 * - `duplicate`: já foi importada.
 * - `similar`: mesmo identificador, ou mesmo dia e valor com outro texto. O
 *   usuário decide.
 */
export type EntryStatus = "new" | "duplicate" | "similar";

export type PlannedEntry = StatementEntry & { status: EntryStatus; occurrence: number };

/** A mesma chave que o banco protege com um índice único. */
export function descriptionKey(description: string): string {
  return normalizeText(description) || description.trim();
}

const contentKey = (entry: { date: string; amountCents: number; description: string }) =>
  `${entry.date}|${entry.amountCents}|${descriptionKey(entry.description)}`;

const dayAndAmount = (entry: { date: string; amountCents: number }) =>
  `${entry.date}|${entry.amountCents}`;

/**
 * Compara o arquivo com o que já existe na conta.
 *
 * Compras iguais no mesmo dia são numeradas na ordem do arquivo. A segunda só é
 * repetida se a conta também já tiver uma segunda. Assim, importar o mesmo
 * arquivo de novo não duplica nada, e dois cafés iguais continuam sendo dois.
 */
export function planImport(
  entries: readonly StatementEntry[],
  existing: readonly ExistingEntry[],
): PlannedEntry[] {
  const stored = new Set(existing.map((item) => `${contentKey(item)}|${item.occurrence}`));
  const inFile = new Map<string, number>();
  const planned = entries.map((entry): PlannedEntry => {
    const key = contentKey(entry);
    const occurrence = (inFile.get(key) ?? 0) + 1;
    inFile.set(key, occurrence);
    const status = stored.has(`${key}|${occurrence}`) ? "duplicate" : "new";
    return { ...entry, occurrence, status };
  });

  // Sobras: transações da conta que nenhuma linha deste arquivo explica. Se uma
  // delas tem o mesmo dia e valor, pode ser a mesma compra com outro texto, como
  // acontece ao importar o mesmo mês em CSV e depois em OFX.
  const leftovers = existing.filter(
    (item) => item.occurrence > (inFile.get(contentKey(item)) ?? 0),
  );
  const knownIds = new Set(leftovers.map(({ externalId }) => externalId).filter(Boolean));
  const unexplained = new Map<string, number>();
  for (const item of leftovers) {
    unexplained.set(dayAndAmount(item), (unexplained.get(dayAndAmount(item)) ?? 0) + 1);
  }

  return planned.map((entry) => {
    if (entry.status !== "new") return entry;
    if (entry.externalId && knownIds.has(entry.externalId)) return { ...entry, status: "similar" };
    const key = dayAndAmount(entry);
    const remaining = unexplained.get(key) ?? 0;
    if (remaining === 0) return entry;
    unexplained.set(key, remaining - 1);
    return { ...entry, status: "similar" };
  });
}

/**
 * Numera as linhas que o usuário escolheu importar. Quem insiste em uma repetida
 * recebe o próximo número livre, sem esbarrar no índice único do banco.
 */
export function assignOccurrences(
  chosen: readonly PlannedEntry[],
  existing: readonly ExistingEntry[],
): PlannedEntry[] {
  const used = new Map<string, Set<number>>();
  const usedFor = (key: string) => {
    const numbers = used.get(key) ?? new Set<number>();
    used.set(key, numbers);
    return numbers;
  };
  for (const item of existing) usedFor(contentKey(item)).add(item.occurrence);

  return chosen.map((entry) => {
    const numbers = usedFor(contentKey(entry));
    let occurrence = entry.occurrence;
    while (numbers.has(occurrence)) occurrence++;
    numbers.add(occurrence);
    return { ...entry, occurrence };
  });
}
