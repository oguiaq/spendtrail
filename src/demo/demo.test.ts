import { describe, expect, it } from "vitest";
import { CATEGORIES } from "@/core/categories";
import { monthsOf } from "@/core/ledger";
import { inMonth, sumMonth } from "@/core/reports/months";
import { spendingByCategory } from "@/core/reports/spending";
import { DEMO_LEDGER, DEMO_MONTHS, DEMO_TODAY } from "./demo-ledger";
import {
  addDemoRule,
  INITIAL_DEMO_STATE,
  removeDemoRule,
  setDemoCategory,
  setDemoIgnored,
} from "./demo-state";

const LAST_MONTH = "2026-03";

describe("dados da demonstração", () => {
  it("cobre os seis meses e não passa de hoje", () => {
    expect(monthsOf(DEMO_LEDGER)).toEqual(DEMO_MONTHS.toReversed());
    expect(DEMO_LEDGER.every(({ date }) => date <= DEMO_TODAY)).toBe(true);
  });

  it("usa todas as categorias no último mês e termina com sobra", () => {
    const month = inMonth(DEMO_LEDGER, LAST_MONTH);
    expect(spendingByCategory(month)).toHaveLength(CATEGORIES.length);
    expect(sumMonth(month).balanceCents).toBeGreaterThan(0);
  });

  it("a fatura paga é a soma do cartão no mês anterior e fica fora das contas", () => {
    const card = inMonth(DEMO_LEDGER, "2026-02").filter((item) => item.accountName === "Cartão");
    const bill = inMonth(DEMO_LEDGER, LAST_MONTH).find(({ ignored }) => ignored);
    expect(bill?.amountCents).toBe(card.reduce((sum, { amountCents }) => sum + amountCents, 0));
  });
});

describe("mudanças na demonstração", () => {
  const shops = DEMO_LEDGER.filter(({ description }) => description.startsWith("LOJA DA ESQUINA"));
  const [first] = shops;
  const id = first?.id ?? "";
  const find = (state: typeof INITIAL_DEMO_STATE, target: string) =>
    state.transactions.find((item) => item.id === target);

  it("corrige e ignora sem alterar o estado anterior", () => {
    const state = setDemoIgnored(setDemoCategory(INITIAL_DEMO_STATE, id, "LAZER"), id, true);
    expect(find(state, id)).toMatchObject({ category: "LAZER", isManual: true, ignored: true });
    expect(find(INITIAL_DEMO_STATE, id)).toMatchObject({ category: "OUTROS", ignored: false });
  });

  it("aplica a regra às parecidas só quando pedido", () => {
    const corrected = setDemoCategory(INITIAL_DEMO_STATE, id, "LAZER");
    const rule = { keyword: "esquina", category: "MERCADO" } as const;
    expect(addDemoRule(corrected, rule, false).updatedCount).toBe(0);

    const { state, updatedCount } = addDemoRule(corrected, rule, true);
    expect(updatedCount).toBe(shops.length - 1);
    expect(find(state, id)?.category).toBe("LAZER");
    expect(removeDemoRule(state, "esquina").rules).toEqual([]);
  });

  it("repetir a palavra-chave troca a regra", () => {
    const one = addDemoRule(INITIAL_DEMO_STATE, { keyword: "x", category: "LAZER" }, false).state;
    const two = addDemoRule(one, { keyword: "x", category: "SAUDE" }, false).state;
    expect(two.rules).toEqual([{ id: "x", keyword: "x", category: "SAUDE" }]);
  });
});
