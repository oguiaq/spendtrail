import { describe, expect, it } from "vitest";
import {
  addMonths,
  daysInMonth,
  isMonth,
  monthLabel,
  parseDate,
  shortDate,
  todayInBrazil,
} from "./dates";

describe("parseDate", () => {
  it.each([
    ["31/03/2026", "2026-03-31"],
    ["1/3/2026", "2026-03-01"],
    ["31/03/26", "2026-03-31"],
    ["31-03-2026", "2026-03-31"],
    ["31.03.2026", "2026-03-31"],
    ["2026-03-31", "2026-03-31"],
    ["2026-03-31T23:59:00", "2026-03-31"],
    [" 31/03/2026 14:20 ", "2026-03-31"],
    ["29/02/2028", "2028-02-29"],
  ])("lê %s como %s", (text, expected) => {
    expect(parseDate(text)).toBe(expected);
  });

  it.each([
    "31/02/2026",
    "29/02/2026",
    "12/31/2026",
    "31/03",
    "31/03-2026",
    "ontem",
    "",
    "00/01/2026",
  ])("recusa %j", (text) => {
    expect(parseDate(text)).toBeNull();
  });
});

describe("meses", () => {
  it("soma e subtrai atravessando o ano", () => {
    expect(addMonths("2026-01", -1)).toBe("2025-12");
    expect(addMonths("2025-12", 1)).toBe("2026-01");
    expect(addMonths("2026-03", -14)).toBe("2025-01");
  });

  it("conta os dias, inclusive em ano bissexto", () => {
    expect([daysInMonth("2026-02"), daysInMonth("2028-02"), daysInMonth("2026-12")]).toEqual([
      28, 29, 31,
    ]);
  });

  it("valida e escreve em português", () => {
    expect(isMonth("2026-03")).toBe(true);
    expect(isMonth("2026-13")).toBe(false);
    expect(monthLabel("2026-03")).toBe("março de 2026");
    expect(shortDate("2026-03-05")).toBe("05/03");
  });
});

it("usa o dia do Brasil quando em UTC já é amanhã", () => {
  expect(todayInBrazil(new Date("2026-04-01T01:30:00Z"))).toBe("2026-03-31");
});
