import { normalizeText } from "../text";
import { matchesKeyword } from "./rules";

/**
 * Movimentos que não são gasto nem entrada. As compras da fatura já entram uma a
 * uma pelo extrato do cartão, então contar o pagamento dobraria o gasto.
 */
const IGNORED_KEYWORDS = [
  "pagamento de fatura",
  "pagamento fatura",
  "pagamento da fatura",
  "pagamento de cartao",
  "pagamento cartao",
  "pag fatura",
  "pgto fatura",
  "pgto cartao",
  "pagto cartao",
  "pagamento recebido",
  "fatura cartao",
  "aplicacao",
  "resgate rdb",
  "resgate cdb",
  "resgate poupanca",
  "transferencia entre contas",
  "transf entre contas",
  "mesma titularidade",
];

/** Sugere ignorar. O usuário sempre pode desfazer. */
export function shouldIgnore(description: string): boolean {
  const normalized = normalizeText(description);
  return IGNORED_KEYWORDS.some((keyword) => matchesKeyword(normalized, keyword));
}
