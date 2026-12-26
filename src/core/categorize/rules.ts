import type { Category } from "../categories";
import { normalizeText } from "../text";

/** Uma palavra-chave e a categoria dela. `streamflix*` vale para palavras que começam assim. */
export type KeywordRule = { keyword: string; category: Category };

/** Regras que já vêm com o app. As do usuário sempre passam na frente. */
const DEFAULT_KEYWORDS: Record<Exclude<Category, "OUTROS">, string[]> = {
  MORADIA: [
    "aluguel",
    "imob*",
    "condominio",
    "iptu",
    "energia",
    "eletricidade",
    "enel",
    "cemig",
    "copel",
    "sabesp",
    "saneamento",
    "gas natural",
    "comgas",
    "internet",
    "vivo fibra",
    "claro net",
  ],
  MERCADO: [
    "mercado",
    "supermercado*",
    "merc",
    "atacad*",
    "assai",
    "carrefour",
    "pao de acucar",
    "hortifruti",
    "sacolao",
    "feira",
    "acougue",
    "padaria",
    "panificadora",
  ],
  TRANSPORTE: [
    "uber*",
    "99app*",
    "99 tecnologia",
    "corrida*",
    "taxi",
    "posto",
    "combustivel",
    "gasolina",
    "ipiranga",
    "estacionamento",
    "pedagio",
    "sem parar",
    "metro",
    "transp*",
    "bilhete unico",
    "onibus",
  ],
  LAZER: [
    "bar",
    "restaurante",
    "rest",
    "lanchonete",
    "pizzaria",
    "ifood",
    "cafe",
    "cafeteria",
    "cine*",
    "teatro",
    "show",
    "ingresso*",
    "hotel",
    "airbnb",
    "livraria",
    "steam*",
  ],
  ASSINATURAS: [
    "netflix*",
    "spotify*",
    "disney plus",
    "hbo max",
    "prime video",
    "amazon prime",
    "youtube premium",
    "globoplay",
    "icloud",
    "apple com bill",
    "google one",
    "streamflix",
    "musicall",
    "academia",
    "smart fit",
    "assinatura",
  ],
  SAUDE: [
    "farma*",
    "droga*",
    "drogaria",
    "raia",
    "clinica",
    "clin",
    "hospital",
    "laboratorio",
    "odonto*",
    "dentista",
    "psico*",
    "unimed",
    "plano de saude",
  ],
};

export const DEFAULT_RULES: readonly KeywordRule[] = Object.entries(DEFAULT_KEYWORDS).flatMap(
  ([category, keywords]) =>
    keywords.map((keyword) => ({ keyword, category: category as Category })),
);

/** Limpa o que o usuário digitou: "  Padaria do Zé* " vira "padaria do ze*". */
export function normalizeKeyword(text: string): string {
  const keyword = normalizeText(text);
  return keyword && text.trim().endsWith("*") ? `${keyword}*` : keyword;
}

/**
 * Compara palavras inteiras, para "bar" não casar com "barbearia". Os dois
 * textos já precisam estar normalizados.
 */
export function matchesKeyword(normalizedDescription: string, keyword: string): boolean {
  if (!keyword || keyword === "*") return false;
  const isPrefix = keyword.endsWith("*");
  const text = isPrefix ? keyword.slice(0, -1) : `${keyword} `;
  return ` ${normalizedDescription} `.includes(` ${text}`);
}

export type RuleMatch = KeywordRule & { source: "user" | "default" };

/**
 * Encontra a regra que decide a categoria. A ordem é fixa: regras do usuário
 * antes das padrão e, em cada grupo, a palavra-chave mais longa, que é a mais
 * específica. No empate, vale a primeira da lista.
 */
export function findRule(
  description: string,
  userRules: readonly KeywordRule[],
  defaultRules: readonly KeywordRule[] = DEFAULT_RULES,
): RuleMatch | null {
  const normalized = normalizeText(description);
  for (const [source, rules] of [
    ["user", userRules],
    ["default", defaultRules],
  ] as const) {
    let best: KeywordRule | null = null;
    for (const rule of rules) {
      if (rule.keyword.length <= (best?.keyword.length ?? 0)) continue;
      if (matchesKeyword(normalized, rule.keyword)) best = rule;
    }
    if (best) return { ...best, source };
  }
  return null;
}

export function categorize(description: string, userRules: readonly KeywordRule[]): Category {
  return findRule(description, userRules)?.category ?? "OUTROS";
}
