import type { Category } from "@/core/categories";

/**
 * A cor acompanha a categoria, nunca a posição dela no mês. O conjunto foi
 * validado para daltonismo em qualquer par, porque os vizinhos mudam conforme
 * os valores, e aceita texto preto com contraste mínimo de 5,5:1.
 */
export const CATEGORY_COLORS: Record<Category, string> = {
  MORADIA: "bg-moradia",
  MERCADO: "bg-mercado",
  TRANSPORTE: "bg-transporte",
  LAZER: "bg-lazer",
  SAUDE: "bg-saude",
  ASSINATURAS: "bg-assinaturas",
  OUTROS: "bg-outros",
};
