/** Mesmos valores do enum Category em prisma/schema.prisma. */
export const CATEGORIES = [
  "MORADIA",
  "MERCADO",
  "TRANSPORTE",
  "LAZER",
  "SAUDE",
  "ASSINATURAS",
  "OUTROS",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  MORADIA: "Moradia",
  MERCADO: "Mercado",
  TRANSPORTE: "Transporte",
  LAZER: "Lazer",
  SAUDE: "Saúde",
  ASSINATURAS: "Assinaturas",
  OUTROS: "Outros",
};
