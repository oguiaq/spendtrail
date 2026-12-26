import { describe, expect, it } from "vitest";
import { assignOccurrences, type ExistingEntry, planImport } from "./plan";
import type { StatementEntry } from "./statement";

let line = 0;
const entry = (description: string, amountCents: number, more: Partial<StatementEntry> = {}) => ({
  line: ++line,
  date: "2026-03-10",
  description,
  amountCents,
  ...more,
});

/** Simula o que o banco guarda depois de importar tudo o que é novo. */
function store(entries: StatementEntry[], existing: ExistingEntry[] = []): ExistingEntry[] {
  const fresh = planImport(entries, existing).filter(({ status }) => status === "new");
  return [
    ...existing,
    ...assignOccurrences(fresh, existing).map((item) => ({
      ...item,
      externalId: item.externalId ?? null,
    })),
  ];
}
const statuses = (entries: StatementEntry[], existing: ExistingEntry[]) =>
  planImport(entries, existing).map(({ status }) => status);

describe("planImport", () => {
  it("mantém duas compras iguais no mesmo dia", () => {
    const file = [entry("CAFE", -950), entry("CAFE", -950)];
    expect(statuses(file, [])).toEqual(["new", "new"]);
    expect(store(file).map(({ occurrence }) => occurrence)).toEqual([1, 2]);
  });

  it("não duplica nada ao importar o mesmo arquivo de novo", () => {
    const file = [entry("CAFE", -950), entry("CAFE", -950), entry("PAO", -350)];
    expect(statuses(file, store(file))).toEqual(["duplicate", "duplicate", "duplicate"]);
  });

  it("importa só a segunda compra igual quando o arquivo novo cobre mais tempo", () => {
    const morning = store([entry("CAFE", -950)]);
    expect(statuses([entry("CAFE", -950), entry("CAFE", -950)], morning)).toEqual([
      "duplicate",
      "new",
    ]);
  });

  it("ignora diferenças de acento, caixa e espaços na descrição", () => {
    expect(statuses([entry("Pão  de casa", -350)], store([entry("PAO DE CASA", -350)]))).toEqual([
      "duplicate",
    ]);
  });

  it("separa compras com data ou valor diferentes", () => {
    const existing = store([entry("CAFE", -950)]);
    expect(
      statuses([entry("CAFE", -951), entry("CAFE", -950, { date: "2026-03-11" })], existing),
    ).toEqual(["new", "new"]);
  });

  it("avisa quando o CSV e o OFX descrevem a mesma compra com textos diferentes", () => {
    const fromCsv = store([entry("MERCADO XYZ", -31_247)]);
    expect(statuses([entry("COMPRA CARTAO 1234 MERCADO XYZ", -31_247)], fromCsv)).toEqual([
      "similar",
    ]);
  });

  it("não estranha duas compras diferentes de mesmo valor no mesmo arquivo", () => {
    const file = [entry("BAR", -2_000), entry("TAXI", -2_000)];
    expect(statuses(file, [])).toEqual(["new", "new"]);
    expect(statuses([...file, entry("PASTEL", -2_000)], store(file))).toEqual([
      "duplicate",
      "duplicate",
      "new",
    ]);
  });

  it("avisa quando o banco reescreve a descrição e mantém o identificador", () => {
    const existing = store([entry("COMPRA PENDENTE", -5_000, { externalId: "A1" })]);
    const rewritten = entry("LOJA AZUL", -5_250, { externalId: "A1", date: "2026-03-12" });
    expect(statuses([rewritten], existing)).toEqual(["similar"]);
  });
});

it("dá o próximo número livre a quem insiste em importar uma repetida", () => {
  const file = [entry("CAFE", -950)];
  const existing = store(file);
  expect(assignOccurrences(planImport(file, existing), existing)[0]?.occurrence).toBe(2);
});
