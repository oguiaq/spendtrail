import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { decodeStatement } from "../decode";
import { type ColumnMapping, readMappedTable, readTable, splitRows, suggestMapping } from "./csv";

function open(text: string) {
  const table = readTable(text);
  if (!table) throw new Error("O texto deveria ser uma tabela");
  return { table, mapping: suggestMapping(table) };
}

const read = (text: string, changes: Partial<ColumnMapping> = {}) => {
  const { table, mapping } = open(text);
  return readMappedTable(table, { ...mapping, ...changes });
};

describe("arquivos de exemplo", () => {
  it("reconhece a fatura e trata valor positivo como gasto", () => {
    const text = decodeStatement(readFileSync("examples/fatura-cartao.csv"));
    const { entries, errors } = read(text);
    expect(errors).toEqual([]);
    expect(entries).toHaveLength(8);
    expect(entries[0]).toEqual({
      line: 2,
      date: "2026-03-03",
      description: "MERCADO XYZ",
      amountCents: -31_247,
    });
  });

  it("explica cada linha ruim e aproveita as outras", () => {
    const text = decodeStatement(readFileSync("examples/extrato-com-erros.csv"));
    const { entries, errors, balanceLines } = read(text);
    expect(errors).toEqual([
      { line: 8, message: "“31/02/2026” não é uma data válida." },
      { line: 10, message: "o valor não é um número neste formato (“doze reais”)." },
      { line: 12, message: "a descrição está vazia." },
    ]);
    expect(balanceLines).toBe(1);
    expect(entries.map(({ line, amountCents }) => [line, amountCents])).toEqual([
      [7, -440],
      [9, -118_000],
      [11, -5_990],
      [13, 50_000],
    ]);
    expect(entries[2]?.description).toBe('LIVRARIA "PÁGINA 1"; CENTRO');
  });
});

describe("suggestMapping", () => {
  it("acha as colunas pelos títulos e ignora o saldo", () => {
    const { mapping } = open("Saldo;Valor;Histórico;Data\n100,00;-1,00;PAO QUENTE;01/03/2026");
    expect(mapping).toMatchObject({ date: 3, description: 2, amount: 1, amountFormat: "br" });
  });

  it("acha as colunas pelo conteúdo quando não há títulos", () => {
    const { table, mapping } = open("01/03/2026;PADARIA;-1,00\n02/03/2026;FEIRA;-2,00");
    expect(table.columns).toEqual(["Coluna 1", "Coluna 2", "Coluna 3"]);
    expect(table.rows).toHaveLength(2);
    expect(mapping).toMatchObject({ date: 0, description: 1, amount: 2 });
  });

  it("reconhece ponto decimal com colunas separadas por vírgula", () => {
    const { mapping } = open(
      "date,title,amount\n2026-03-01,Padaria,12.50\n2026-03-02,Feira,1200.00",
    );
    expect(mapping.amountFormat).toBe("intl");
    expect(read("date,title,amount\n2026-03-01,Padaria,12.50").entries[0]?.amountCents).toBe(1_250);
  });
});

describe("palpite de fatura de cartão", () => {
  const file = (...amounts: string[]) =>
    ["Data;Descrição;Valor", ...amounts.map((amount) => `01/03/2026;COMPRA;${amount}`)].join("\n");

  it("aceita um pagamento negativo entre as compras", () => {
    expect(open(file("10,00", "20,00", "30,00", "-60,00")).mapping.invertSign).toBe(true);
  });

  it("não confunde com um extrato de conta", () => {
    expect(open(file("5.000,00", "-20,00", "-30,00")).mapping.invertSign).toBe(false);
    expect(open(file("5.000,00")).mapping.invertSign).toBe(false);
  });

  it("obedece à escolha do usuário", () => {
    const { entries } = read(file("10,00", "20,00", "30,00"), { invertSign: false });
    expect(entries.map(({ amountCents }) => amountCents)).toEqual([1_000, 2_000, 3_000]);
  });
});

describe("splitRows", () => {
  it("respeita aspas, quebras dentro delas e o número da linha", () => {
    expect(splitRows('a;"b;\nc";d\r\n\r\ne;"diz ""oi""";f', ";")).toEqual([
      { line: 1, cells: ["a", "b;\nc", "d"] },
      { line: 4, cells: ["e", 'diz "oi"', "f"] },
    ]);
  });

  it("não perde o resto do arquivo quando uma aspa nunca fecha", () => {
    expect(splitRows('01/03/2026;"BAR;-1,00\n02/03/2026;PAO;-2,00', ";")).toHaveLength(2);
  });
});

it("devolve null quando nada parece transação", () => {
  expect(readTable("lista de compras\narroz\nfeijão")).toBeNull();
  expect(readTable("")).toBeNull();
});

it("mostra como erro a linha ruim logo depois dos títulos", () => {
  const { errors, entries } = read("Data;Descrição;Valor\nxx;RUIM;1,00\n01/03/2026;BOA;1,00");
  expect(errors).toEqual([{ line: 2, message: "“xx” não é uma data válida." }]);
  expect(entries).toHaveLength(1);
});
