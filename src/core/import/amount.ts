import { type AmountFormat, parseCents, type ParseCentsResult } from "../money/money";

/**
 * Descobre se a coluna usa vírgula ou ponto nos centavos. "1.234" sozinho não
 * decide; na dúvida vale o formato brasileiro, e o usuário pode trocar.
 */
export function detectAmountFormat(values: readonly string[]): AmountFormat {
  let score = 0;
  for (const value of values) {
    const decimal = /([.,])\d{1,2}\D*$/.exec(value)?.[1];
    if (decimal === ",") score++;
    if (decimal === ".") score--;
  }
  return score < 0 ? "intl" : "br";
}

/**
 * Valor de OFX. A norma pede ponto, mas há bancos que usam vírgula, omitem o
 * zero ("-.50") ou escrevem casas a mais ("-10.5000").
 */
export function parseOfxAmount(text: string): ParseCentsResult {
  let value = text.trim();
  const format: AmountFormat = value.lastIndexOf(",") > value.lastIndexOf(".") ? "br" : "intl";
  value = value.replace(/^([+-]?)([.,])/, "$10$2").replace(/([.,]\d{2})0+$/, "$1");
  return parseCents(value, format);
}
