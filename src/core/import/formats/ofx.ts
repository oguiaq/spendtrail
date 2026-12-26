import { toIsoDate } from "../../dates";
import { parseOfxAmount } from "../amount";
import { isBalanceLine, type Statement } from "../statement";

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

function decodeEntities(text: string): string {
  return text.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (whole, decimal, hex, name) => {
    if (name) return ENTITIES[String(name).toLowerCase()] ?? whole;
    const code = decimal ? Number(decimal) : Number.parseInt(hex, 16);
    return code <= 0x10ffff ? String.fromCodePoint(code) : whole;
  });
}

/** O OFX 1 (SGML) não fecha as etiquetas de valor; o OFX 2 (XML) fecha. Isto lê os dois. */
function field(block: string, tag: string): string {
  const value = new RegExp(`<${tag}>([^<\\r\\n]*)`, "i").exec(block)?.[1] ?? "";
  return decodeEntities(value).replace(/\s+/g, " ").trim();
}

/** Usa o dia como o banco escreveu. Converter o fuso poderia mudar a compra de dia. */
function parseOfxDate(text: string): string | null {
  const match = /^(\d{4})(\d{2})(\d{2})/.exec(text);
  return match && toIsoDate(Number(match[1]), Number(match[2]), Number(match[3]));
}

/** Alguns bancos repetem no MEMO o que está no NAME; outros dividem o texto entre os dois. */
function describe(name: string, memo: string): string {
  if (!name || memo.includes(name)) return memo;
  if (!memo || name.includes(memo)) return name;
  return `${name} ${memo}`;
}

export function isOfx(text: string): boolean {
  return /<OFX>/i.test(text);
}

export function readOfx(text: string): Statement {
  const statement: Statement = { entries: [], errors: [], balanceLines: 0 };
  const suggestedAccount = field(text, "ORG");
  if (suggestedAccount) {
    statement.suggestedAccount = /<CREDITCARDMSGSRSV1>/i.test(text)
      ? `${suggestedAccount} cartão`
      : suggestedAccount;
  }

  // Um bloco termina na etiqueta de fechamento ou, se ela faltar, no bloco seguinte.
  const blocks = text.matchAll(/<STMTTRN>([\s\S]*?)(?=<\/STMTTRN>|<STMTTRN>|<\/BANKTRANLIST>|$)/gi);
  let line = 1;
  let position = 0;
  for (const { 1: block = "", index } of blocks) {
    line += text.slice(position, index).split("\n").length - 1;
    position = index;

    const description = describe(field(block, "NAME"), field(block, "MEMO")) || "Sem descrição";
    if (isBalanceLine(description)) {
      statement.balanceLines++;
      continue;
    }
    const rawDate = field(block, "DTPOSTED");
    const date = parseOfxDate(rawDate);
    if (!date) {
      statement.errors.push({
        line,
        message: `“${description}” tem uma data inválida: “${rawDate}”.`,
      });
      continue;
    }
    const rawAmount = field(block, "TRNAMT");
    const amount = parseOfxAmount(rawAmount);
    if (!amount.ok) {
      statement.errors.push({
        line,
        message: `“${description}” tem um valor inválido: “${rawAmount}”.`,
      });
      continue;
    }
    const externalId = field(block, "FITID");
    statement.entries.push({
      line,
      date,
      description,
      amountCents: amount.cents,
      ...(externalId && { externalId }),
    });
  }
  return statement;
}
