import { describe, expect, it } from "vitest";
import { formatCents, MAX_CENTS, parseCents } from "./money";

/** O Intl separa "R$" do número com um espaço não separável. */
const withPlainSpaces = (text: string) => text.replace(/\u00a0/g, " ");

describe("parseCents no formato brasileiro", () => {
  it.each([
    ["10,00", 1_000],
    ["10,5", 1_050],
    ["10", 1_000],
    ["0,07", 7],
    ["1.234,56", 123_456],
    ["1234,56", 123_456],
    ["1.234.567,89", 123_456_789],
    ["1.234", 123_400],
    ["-45,90", -4_590],
    ["+45,90", 4_590],
    ["R$ 45,90", 4_590],
    ["-R$ 45,90", -4_590],
    ["R$ -45,90", -4_590],
    ["r$ 45,90", 4_590],
    ["- 45,90", -4_590],
    ["\u201345,90", -4_590],
    ["R$\u00a045,90", 4_590],
    ["\u221245,90", -4_590],
    ["  45,90  ", 4_590],
    ["1.234,56-", -123_456],
    ["45,90 D", -4_590],
    ["45,90 C", 4_590],
    ["45,90d", -4_590],
    ["(1.234,56)", -123_456],
    ["(R$ 45,90)", -4_590],
  ])("lê %j como %i centavos", (text, cents) => {
    expect(parseCents(text, "br")).toEqual({ ok: true, cents });
  });

  it.each([
    "10 50",
    "12 34,50",
    "100 200,50",
    "abc",
    "10,123",
    "12.34",
    "1.23,45",
    "1,2,3",
    "--10,00",
    "-R$ -10,00",
    "-",
    "-10,00-",
    "-10,00 D",
    "(-10,00)",
    "10,00 X",
    "D",
    "()",
  ])("recusa %j em vez de adivinhar", (text) => {
    expect(parseCents(text, "br")).toEqual({ ok: false, reason: "invalid" });
  });
});

describe("parseCents no formato internacional", () => {
  it.each([
    ["1234.56", 123_456],
    ["1,234.56", 123_456],
    ["-0.5", -50],
  ])("lê %j como %i centavos", (text, cents) => {
    expect(parseCents(text, "intl")).toEqual({ ok: true, cents });
  });

  it("recusa a vírgula decimal", () => {
    expect(parseCents("10,50", "intl")).toEqual({ ok: false, reason: "invalid" });
  });
});

describe("parseCents nos limites", () => {
  it.each(["", "   "])("informa que %j está vazio", (text) => {
    expect(parseCents(text, "br")).toEqual({ ok: false, reason: "empty" });
  });

  it("aceita o maior valor que o banco guarda e recusa o seguinte", () => {
    expect(parseCents("21.474.836,47", "br")).toEqual({ ok: true, cents: MAX_CENTS });
    expect(parseCents("21.474.836,48", "br")).toEqual({ ok: false, reason: "out-of-range" });
  });

  it("não produz zero negativo", () => {
    const result = parseCents("-0,00", "br");
    expect(result.ok && Object.is(result.cents, 0)).toBe(true);
  });

  it("soma sem o erro clássico do ponto flutuante", () => {
    const values = ["0,10", "0,20"].map((text) => parseCents(text, "br"));
    const total = values.reduce((sum, value) => sum + (value.ok ? value.cents : NaN), 0);
    expect(total).toBe(30);
  });
});

describe("formatCents", () => {
  it.each([
    [0, "R$ 0,00"],
    [7, "R$ 0,07"],
    [-7, "-R$ 0,07"],
    [123_456, "R$ 1.234,56"],
    [-123_456, "-R$ 1.234,56"],
    [MAX_CENTS, "R$ 21.474.836,47"],
  ])("formata %i como %j", (cents, text) => {
    expect(withPlainSpaces(formatCents(cents))).toBe(text);
  });

  it("recusa frações de centavo", () => {
    expect(() => formatCents(10.5)).toThrow(RangeError);
  });

  it("recusa inteiros grandes demais para serem exatos", () => {
    expect(() => formatCents(Number.MAX_SAFE_INTEGER + 1)).toThrow(RangeError);
  });
});
