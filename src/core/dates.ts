/**
 * Datas são texto AAAA-MM-DD e meses são texto AAAA-MM, sem hora nem fuso.
 * Com `Date`, 31/03 à meia-noite em UTC vira 30/03 no horário de São Paulo.
 */

const MONTH_NAMES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

export function daysInMonth(month: string): number {
  const [year = 0, number = 0] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number, 0)).getUTCDate();
}

/** Monta AAAA-MM-DD, ou devolve null se o dia não existir no calendário. */
export function toIsoDate(year: number, month: number, day: number): string | null {
  if (year < 1900 || year > 2100 || month < 1 || month > 12) return null;
  const monthKey = `${year}-${String(month).padStart(2, "0")}`;
  if (day < 1 || day > daysInMonth(monthKey)) return null;
  return `${monthKey}-${String(day).padStart(2, "0")}`;
}

/** Lê 31/03/2026, 31/03/26, 31-03-2026, 31.03.2026 ou 2026-03-31, com ou sem hora. */
export function parseDate(text: string): string | null {
  const trimmed = text.trim();

  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s].*)?$/.exec(trimmed);
  if (iso) return toIsoDate(Number(iso[1]), Number(iso[2]), Number(iso[3]));

  const brazilian = /^(\d{1,2})([/.-])(\d{1,2})\2(\d{4}|\d{2})(?:\s.*)?$/.exec(trimmed);
  if (!brazilian) return null;
  const year = Number(brazilian[4]);
  return toIsoDate(year < 100 ? 2000 + year : year, Number(brazilian[3]), Number(brazilian[1]));
}

export function isMonth(text: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(text);
}

export function monthOf(date: string): string {
  return date.slice(0, 7);
}

export function addMonths(month: string, amount: number): string {
  const [year = 0, number = 0] = month.split("-").map(Number);
  const index = year * 12 + (number - 1) + amount;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`;
}

/** 2026-03 vira "março". */
export function monthName(month: string): string {
  return MONTH_NAMES[Number(month.slice(5, 7)) - 1] ?? month;
}

/** 2026-03 vira "março de 2026". */
export function monthLabel(month: string): string {
  return `${monthName(month)} de ${month.slice(0, 4)}`;
}

/** 2026-03-31 vira "31/03". */
export function shortDate(date: string): string {
  return `${date.slice(8, 10)}/${date.slice(5, 7)}`;
}

/** O dia de hoje no Brasil, mesmo que o servidor esteja em UTC (caso do Docker). */
export function todayInBrazil(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(now);
}
