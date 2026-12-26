/**
 * Dinheiro é sempre um número inteiro de centavos. Em ponto flutuante,
 * 0.1 + 0.2 não é 0.3, e o erro cresce a cada soma. Por isso a leitura e a
 * formatação trabalham com os dígitos do texto, sem passar por frações.
 */

/** `br`: 1.234,56. `intl`: 1,234.56. */
export type AmountFormat = "br" | "intl";

export type ParseCentsResult =
  { ok: true; cents: number } | { ok: false; reason: "empty" | "invalid" | "out-of-range" };

/** Limite da coluna INTEGER do PostgreSQL: cerca de R$ 21 milhões. */
export const MAX_CENTS = 2_147_483_647;

// Milhar em grupos exatos de três dígitos, ou nenhum separador de milhar.
const PATTERNS: Record<AmountFormat, RegExp> = {
  br: /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/,
  intl: /^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?$/,
};

/**
 * Converte o texto de um valor em centavos.
 *
 * O formato é obrigatório porque "1.234" é ambíguo: vale mil duzentos e trinta
 * e quatro no Brasil e um vírgula dois três quatro no formato internacional.
 */
export function parseCents(text: string, format: AmountFormat): ParseCentsResult {
  // Alguns arquivos trazem o sinal de menos tipográfico ou um travessão.
  const normalized = text.trim().replace(/[\u2212\u2013]/g, "-");
  if (normalized === "") return { ok: false, reason: "empty" };

  // Extratos marcam o gasto de várias formas: "-10,00", "10,00-", "10,00 D" e "(10,00)".
  const parentheses = /^\((.*)\)$/.exec(normalized);
  const suffix = /\s*([+\-DC])$/i.exec(normalized);
  const body = parentheses?.[1] ?? normalized.slice(0, suffix?.index);

  // O sinal pode vir antes ou depois do símbolo: "-R$ 10,00" ou "R$ -10,00".
  // Espaço só é aceito aqui: em "10 50", juntar os números daria R$ 1.050,00.
  const prefix = /^([+-]?)\s*(?:R\$\s*)?([+-]?)\s*/i.exec(body);
  const signs = [parentheses && "-", prefix?.[1], prefix?.[2], suffix?.[1]].filter(Boolean);
  if (signs.length > 1) return { ok: false, reason: "invalid" };
  const digits = body.slice(prefix?.[0].length ?? 0);

  const match = PATTERNS[format].exec(digits);
  if (!match) return { ok: false, reason: "invalid" };

  const reais = (match[1] ?? "").replace(/[.,]/g, "");
  const fraction = (match[2] ?? "").padEnd(2, "0");
  const cents = Number.parseInt(reais + fraction, 10);
  if (cents > MAX_CENTS) return { ok: false, reason: "out-of-range" };

  const isNegative = /^[-D]$/i.test(signs[0] ?? "");
  // Sem esta condição, "-0,00" viraria -0.
  return { ok: true, cents: isNegative && cents !== 0 ? -cents : cents };
}

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** Formata centavos em reais: -123456 vira "-R$ 1.234,56". */
export function formatCents(cents: number): string {
  if (!Number.isSafeInteger(cents)) {
    throw new RangeError(`Centavos devem ser um número inteiro, recebido: ${cents}`);
  }
  const digits = Math.abs(cents).toString().padStart(3, "0");
  const sign = cents < 0 ? "-" : "";
  // O Intl aceita texto decimal, então não é preciso dividir por 100.
  const decimal = `${sign}${digits.slice(0, -2)}.${digits.slice(-2)}`;
  return brl.format(decimal as Intl.StringNumericLiteral);
}
