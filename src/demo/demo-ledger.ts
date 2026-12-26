import { shouldIgnore } from "@/core/categorize/ignore";
import { categorize } from "@/core/categorize/rules";
import { daysInMonth } from "@/core/dates";
import type { LedgerTransaction } from "@/core/ledger";

// Tudo aqui é inventado, inclusive os nomes dos estabelecimentos.

export const DEMO_MONTHS = ["2025-10", "2025-11", "2025-12", "2026-01", "2026-02", "2026-03"];
export const DEMO_TODAY = "2026-03-31";

const ACCOUNT = "Conta corrente";
const CARD = "Cartão";

/** O que se repete todo mês: dia, descrição e valor em centavos. */
const MONTHLY: [day: number, description: string, amountCents: number][] = [
  [2, "SALARIO EMPRESA MODELO LTDA", 520_000],
  [5, "PIX ENVIADO IMOB CENTRAL LTDA", -145_000],
  [10, "DEB AUT STREAMFLIX", -3_990],
  [12, "DEB AUT MUSICALL", -2_190],
  [20, "DEB AUT ACADEMIA MOVE", -8_990],
  [25, "DEB AUT INTERNET CASA", -9_990],
];

/** Compras que variam: quantas por mês e entre quais valores. */
const SHOPS: [description: string, times: number, minCents: number, maxCents: number][] = [
  ["MERC BOM PRECO LJ 07", 3, 9_000, 21_000],
  ["HORTIFRUTI VILA", 3, 2_500, 7_500],
  ["PADARIA PAO DE CASA", 6, 900, 2_800],
  ["PAG*CorridaApp", 5, 1_100, 3_600],
  ["RECARGA TRANSP 00981", 1, 6_000, 8_000],
  ["POSTO ESTRELA 0041 SAO PAULO BR", 1, 14_000, 21_000],
  ["BAR DO LAGO SP", 2, 4_500, 11_000],
  ["RESTAURANTE SABOR DA PRACA", 2, 3_800, 9_500],
  ["PAG*CinePraca", 1, 3_600, 7_200],
  ["DROGARIA SOL 0032", 1, 2_400, 9_700],
  ["LOJA DA ESQUINA & CIA", 1, 2_500, 8_000],
];

/** O que dá história aos meses. */
const EVENTS: [date: string, description: string, amountCents: number][] = [
  ["2025-10-14", "CLIN ODONTO VIDA LTDA", -12_000],
  ["2025-11-28", "MAGAZINE TUDO ONLINE", -38_990],
  ["2025-12-12", "SALARIO EMPRESA MODELO 13", 260_000],
  ["2025-12-18", "LOJA PRESENTES E AFINS", -21_400],
  ["2025-12-23", "SUPERMERCADO BOA CEIA", -34_760],
  ["2026-01-09", "HOTEL MAR ABERTO", -64_000],
  ["2026-01-10", "RESTAURANTE PE NA AREIA", -14_350],
  ["2026-01-11", "PEDAGIO RODOVIA SUL", -2_480],
  ["2026-02-14", "BLOCO DA RUA BEBIDAS", -6_200],
  ["2026-03-16", "CLIN ODONTO VIDA LTDA", -12_000],
  ["2026-03-18", "PIX RECEBIDO JOAO EXEMPLO", 18_000],
  ["2026-03-21", "SUPERMERCADO BOA CEIA", -27_430],
];

/** Sorteio com semente: a demonstração é igual para todo mundo, sempre. */
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16_807) % 2_147_483_647;
    return state / 2_147_483_647;
  };
}

function buildDemoLedger(): LedgerTransaction[] {
  const random = createRandom(2_026);
  const between = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
  const transactions: LedgerTransaction[] = [];

  const add = (accountName: string, date: string, description: string, amountCents: number) =>
    transactions.push({
      id: `demo-${transactions.length + 1}`,
      date,
      description,
      amountCents,
      accountName,
      category: amountCents < 0 ? categorize(description, []) : "OUTROS",
      ignored: shouldIgnore(description),
      isManual: false,
    });

  let cardBillCents = 91_270;
  for (const month of DEMO_MONTHS) {
    const dateOf = (day: number) => `${month}-${String(day).padStart(2, "0")}`;
    for (const [day, description, cents] of MONTHLY) add(ACCOUNT, dateOf(day), description, cents);
    add(ACCOUNT, dateOf(8), "ENERGIA ELETRICA SUDESTE", -between(12_000, 21_000));
    add(ACCOUNT, dateOf(15), "PAGAMENTO DE FATURA CARTAO 1234", -cardBillCents);

    const cardStart = transactions.length;
    for (const [description, times, min, max] of SHOPS) {
      for (let time = 0; time < times; time++) {
        add(CARD, dateOf(between(1, daysInMonth(month))), description, -between(min, max));
      }
    }
    for (const [date, description, cents] of EVENTS) {
      if (date.startsWith(month)) add(cents > 0 ? ACCOUNT : CARD, date, description, cents);
    }
    // A fatura do mês seguinte é a soma do cartão neste mês.
    cardBillCents = transactions
      .slice(cardStart)
      .filter(({ accountName }) => accountName === CARD)
      .reduce((sum, { amountCents }) => sum - amountCents, 0);
  }
  return transactions.sort((a, b) => b.date.localeCompare(a.date));
}

export const DEMO_LEDGER: readonly LedgerTransaction[] = buildDemoLedger();
