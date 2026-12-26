import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { decodeStatement } from "../decode";
import { readOfx } from "./ofx";

const transaction = (fields: string) => `<OFX><BANKTRANLIST>\n${fields}\n</BANKTRANLIST></OFX>`;

describe("readOfx com o arquivo de exemplo", () => {
  const statement = readOfx(decodeStatement(readFileSync("examples/extrato-conta.ofx")));

  it("lê todas as transações, com acentos e sinais", () => {
    expect(statement.errors).toEqual([]);
    expect(statement.entries).toHaveLength(14);
    expect(statement.entries[0]).toMatchObject({ date: "2026-03-02", amountCents: 520_000 });
    expect(statement.entries[2]).toMatchObject({
      description: "PADARIA PÃO DE CASA",
      amountCents: -350,
      externalId: "MODELO20260306003",
    });
    expect(statement.entries.at(-1)?.description).toBe("LOJA DA ESQUINA & CIA");
  });

  it("sugere o nome da conta sem expor o número dela", () => {
    expect(statement.suggestedAccount).toBe("Banco Modelo");
    expect(JSON.stringify(statement)).not.toContain("00000-0");
  });
});

describe("readOfx com variações de bancos", () => {
  it("lê o OFX 2, em XML e em uma linha só", () => {
    const text =
      "<OFX><STMTTRN><DTPOSTED>20260331</DTPOSTED><TRNAMT>-10.00</TRNAMT><FITID>1</FITID><NAME>LOJA</NAME></STMTTRN>" +
      "<STMTTRN><DTPOSTED>20260401</DTPOSTED><TRNAMT>-20.00</TRNAMT><NAME>FEIRA</NAME></STMTTRN></OFX>";
    expect(readOfx(text).entries).toEqual([
      { line: 1, date: "2026-03-31", description: "LOJA", amountCents: -1_000, externalId: "1" },
      { line: 1, date: "2026-04-01", description: "FEIRA", amountCents: -2_000 },
    ]);
  });

  it("não muda o dia por causa do fuso", () => {
    const text = transaction(
      "<STMTTRN>\n<DTPOSTED>20260331233000[-3:BRT]\n<TRNAMT>-1.00\n<MEMO>BAR",
    );
    expect(readOfx(text).entries[0]?.date).toBe("2026-03-31");
  });

  it.each([
    ["-1234.56", -123_456],
    ["-1234,56", -123_456],
    ["-1.234,56", -123_456],
    ["-1,234.56", -123_456],
    ["-.50", -50],
    ["-10.5000", -1_050],
    ["+10", 1_000],
  ])("lê o valor %s", (text, cents) => {
    const file = transaction(`<STMTTRN><DTPOSTED>20260331<TRNAMT>${text}<MEMO>X</STMTTRN>`);
    expect(readOfx(file).entries[0]?.amountCents).toBe(cents);
  });

  it.each([
    ["LOJA", "", "LOJA"],
    ["", "COMPRA", "COMPRA"],
    ["LOJA", "COMPRA LOJA SP", "COMPRA LOJA SP"],
    ["PIX ENVIADO", "MARIA", "PIX ENVIADO MARIA"],
    ["", "", "Sem descrição"],
  ])("junta NAME %j e MEMO %j", (name, memo, expected) => {
    const file = transaction(
      `<STMTTRN>\n<DTPOSTED>20260331\n<TRNAMT>-1\n<NAME>${name}\n<MEMO>${memo}\n</STMTTRN>`,
    );
    expect(readOfx(file).entries[0]?.description).toBe(expected);
  });
});

it("aponta a linha do problema e lê o resto", () => {
  const file = transaction(
    [
      "<STMTTRN>\n<DTPOSTED>20260231\n<TRNAMT>-1.00\n<MEMO>DIA QUE NAO EXISTE\n</STMTTRN>",
      "<STMTTRN>\n<DTPOSTED>20260301\n<TRNAMT>abc\n<MEMO>VALOR RUIM\n</STMTTRN>",
      "<STMTTRN>\n<DTPOSTED>20260301\n<TRNAMT>99.00\n<MEMO>SALDO DO DIA\n</STMTTRN>",
      "<STMTTRN>\n<DTPOSTED>20260301\n<TRNAMT>-5.00\n<MEMO>PAO\n</STMTTRN>",
    ].join("\n"),
  );
  const { entries, errors, balanceLines } = readOfx(file);
  expect(errors.map(({ line }) => line)).toEqual([2, 7]);
  expect(errors[0]?.message).toContain("20260231");
  expect(balanceLines).toBe(1);
  expect(entries).toMatchObject([{ line: 17, description: "PAO", amountCents: -500 }]);
});
