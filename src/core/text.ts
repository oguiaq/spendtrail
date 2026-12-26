/**
 * Deixa descrições comparáveis: sem acento, em minúsculas e com pontuação
 * trocada por espaço. "PAG*Padaria São João" vira "pag padaria sao joao".
 */
export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
