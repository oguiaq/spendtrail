import { describe, expect, it } from "vitest";
import { shouldIgnore } from "./ignore";
import {
  categorize,
  DEFAULT_RULES,
  findRule,
  type KeywordRule,
  matchesKeyword,
  normalizeKeyword,
} from "./rules";
import { suggestKeyword } from "./suggest-keyword";

describe("regras padrão", () => {
  it.each([
    ["COMPRA CARTAO 1234 MERCADO XYZ", "MERCADO"],
    ["Padaria São João", "MERCADO"],
    ["PAG*CorridaApp", "TRANSPORTE"],
    ["UBERTRIP HELP.UBER.COM", "TRANSPORTE"],
    ["PIX ENVIADO IMOB CENTRAL LTDA", "MORADIA"],
    ["DROGARIA SOL 0032", "SAUDE"],
    ["FARMÁCIA CENTRAL", "SAUDE"],
    ["DEB AUT STREAMFLIX", "ASSINATURAS"],
    ["BAR DO LAGO SP", "LAZER"],
    ["BARBEARIA DO LAGO", "OUTROS"],
    ["LOJA DA ESQUINA", "OUTROS"],
  ])("%s é %s", (description, category) => {
    expect(categorize(description, [])).toBe(category);
  });

  it("não repete palavra-chave e já estão normalizadas", () => {
    const keywords = DEFAULT_RULES.map(({ keyword }) => keyword);
    expect(new Set(keywords).size).toBe(keywords.length);
    expect(keywords.map(normalizeKeyword)).toEqual(keywords);
  });
});

describe("prioridade", () => {
  const defaults: KeywordRule[] = [
    { keyword: "mercado", category: "MERCADO" },
    { keyword: "mercado livre", category: "OUTROS" },
  ];

  it("a palavra-chave mais longa vence, em qualquer ordem", () => {
    expect(findRule("MERCADO LIVRE", [], defaults)?.keyword).toBe("mercado livre");
    expect(findRule("MERCADO LIVRE", [], defaults.toReversed())?.keyword).toBe("mercado livre");
  });

  it("a regra do usuário vence a padrão, mesmo sendo mais curta", () => {
    const user: KeywordRule[] = [{ keyword: "livre", category: "LAZER" }];
    expect(findRule("MERCADO LIVRE", user, defaults)).toEqual({
      keyword: "livre",
      category: "LAZER",
      source: "user",
    });
  });

  it("sem nenhuma regra, devolve null e a categoria fica em Outros", () => {
    expect(findRule("XYZ", [], defaults)).toBeNull();
    expect(categorize("XYZ", [])).toBe("OUTROS");
  });
});

describe("matchesKeyword", () => {
  it.each([
    ["bar do ze", "bar", true],
    ["barbearia do ze", "bar", false],
    ["barbearia do ze", "bar*", true],
    ["super bar", "bar", true],
    ["sao bar", "o bar", false],
    ["qualquer coisa", "", false],
    ["qualquer coisa", "*", false],
  ])("%j com %j: %s", (description, keyword, expected) => {
    expect(matchesKeyword(description, keyword)).toBe(expected);
  });
});

it.each([
  ["  Padaria do Zé ", "padaria do ze"],
  ["Uber*", "uber*"],
  ["PAG*Loja", "pag loja"],
  ["*", ""],
])("normaliza a palavra-chave %j", (text, expected) => {
  expect(normalizeKeyword(text)).toBe(expected);
});

describe("suggestKeyword", () => {
  it.each([
    ["COMPRA CARTAO 1234 MERCADO XYZ", "mercado xyz"],
    ["POSTO ESTRELA 0041 SAO PAULO BR", "posto estrela"],
    ["PAG*CorridaApp", "corridaapp"],
    ["PIX ENVIADO IMOB CENTRAL LTDA", "imob central"],
    ["DEB AUT ACADEMIA MOVE", "academia move"],
    ["LOJA DA ESQUINA & CIA", "loja da esquina"],
    ["PADARIA PÃO DE CASA", "padaria pao de casa"],
    ["PIX ENVIADO", "pix enviado"],
  ])("de %s sugere %s", (description, keyword) => {
    expect(suggestKeyword(description)).toBe(keyword);
  });

  it("sempre sugere algo que casa com a própria descrição", () => {
    for (const text of [
      "LOJA DA ESQUINA & CIA",
      "PIX 123",
      "MP *ABC DEF GHI JKL",
      "99*POP 12/03",
    ]) {
      const rules: KeywordRule[] = [{ keyword: suggestKeyword(text), category: "LAZER" }];
      expect(categorize(text, rules)).toBe("LAZER");
    }
  });
});

it.each([
  ["PAGAMENTO DE FATURA CARTAO 1234", true],
  ["Pagamento recebido", true],
  ["Aplicação RDB", true],
  ["PAGAMENTO ALUGUEL", false],
  ["MERCADO XYZ", false],
])("sugere ignorar %s: %s", (description, expected) => {
  expect(shouldIgnore(description)).toBe(expected);
});
