import { expect, it } from "vitest";
import { openStatement, STATEMENT_FORMATS, type StatementFormat } from "./index";

it("reconhece o formato pelo conteúdo, não pela extensão", () => {
  const ofx = "<OFX><STMTTRN><DTPOSTED>20260331<TRNAMT>-1<MEMO>PAO</STMTTRN></OFX>";
  expect(openStatement(ofx)).toMatchObject({ format: "OFX", result: { kind: "statement" } });
  expect(openStatement("01/03/2026;PAO;-1,00")).toMatchObject({
    format: "CSV",
    result: { kind: "table" },
  });
});

it("devolve null para arquivos sem transações", () => {
  expect(openStatement("<OFX></OFX>")).toBeNull();
  expect(openStatement("qualquer texto")).toBeNull();
});

it("aceita um formato novo sem mudar o resto", () => {
  const json: StatementFormat = {
    name: "JSON",
    matches: (text) => text.startsWith("["),
    read: (text) => ({
      kind: "statement",
      statement: { entries: JSON.parse(text), errors: [], balanceLines: 0 },
    }),
  };
  const entry = { line: 1, date: "2026-03-01", description: "PAO", amountCents: -100 };
  expect(openStatement(JSON.stringify([entry]), [json, ...STATEMENT_FORMATS])).toMatchObject({
    format: "JSON",
    result: { statement: { entries: [entry] } },
  });
});
