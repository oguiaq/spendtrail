import { normalizeText } from "../text";

/** Palavras que os bancos acrescentam e que aparecem em compras sem relação entre si. */
const NOISE = new Set(
  (
    "compra compras cartao card credito debito deb aut automatico auto em com " +
    "pag pagto pgto pagamento pagseguro mp mercadopago picpay ec paypal " +
    "pix enviado recebido transf transferencia ted doc boleto conta parcela parc " +
    "ltda me sa eireli epp cia brasil br bra sao paulo rio janeiro sp rj mg rs pr sc ba filial"
  ).split(" "),
);

/** Ligam duas palavras úteis, mas não abrem nem fecham uma palavra-chave. */
const CONNECTORS = new Set(["de", "da", "do", "das", "dos", "e", "no", "na"]);

const MAX_WORDS = 3;

/**
 * Tira da descrição o que é do banco e deixa o que identifica o lugar:
 * "COMPRA CARTAO 1234 MERCADO XYZ SAO PAULO BR" vira "mercado xyz".
 *
 * O resultado é sempre um trecho seguido da descrição, senão a regra criada com
 * ele não serviria nem para a própria compra.
 */
export function suggestKeyword(description: string): string {
  const words = normalizeText(description).split(" ");
  const isUseful = (word: string) =>
    word.length > 1 && !/\d/.test(word) && !NOISE.has(word) && !CONNECTORS.has(word);

  const start = words.findIndex(isUseful);
  if (start === -1) return words.join(" ");

  let end = start;
  let count = 0;
  for (let index = start; index < words.length && count < MAX_WORDS; index++) {
    const word = words[index] ?? "";
    if (isUseful(word)) {
      count++;
      end = index;
    } else if (!CONNECTORS.has(word)) break;
  }
  return words.slice(start, end + 1).join(" ");
}
