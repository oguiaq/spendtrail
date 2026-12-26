import type { Category } from "@/core/categories";
import type { CategorySpending, ReportTransaction } from "@/core/reports/spending";

// Tudo aqui é inventado, inclusive os nomes dos estabelecimentos.
const purchase = (
  day: string,
  description: string,
  category: Category,
  cents: number,
): ReportTransaction => ({
  date: `2026-03-${day}`,
  description,
  amountCents: -cents,
  category,
  ignored: false,
});

export const SAMPLE_MONTH: ReportTransaction[] = [
  purchase("27", "COMPRA CARTAO 1234 HORTIFRUTI VILA", "MERCADO", 8_790),
  purchase("22", "RECARGA TRANSP 00981", "TRANSPORTE", 8_000),
  purchase("21", "BAR DO LAGO SP", "LAZER", 12_860),
  purchase("20", "DEB AUT ACADEMIA MOVE", "ASSINATURAS", 8_990),
  purchase("18", "PAG*CorridaApp", "TRANSPORTE", 2_740),
  purchase("16", "CLIN ODONTO VIDA LTDA", "SAUDE", 12_000),
  purchase("14", "MERC BOM PRECO LJ 07", "MERCADO", 22_863),
  purchase("12", "DEB AUT MUSICALL", "ASSINATURAS", 2_190),
  purchase("11", "DROGARIA SOL 0032", "SAUDE", 9_675),
  purchase("10", "DEB AUT STREAMFLIX", "ASSINATURAS", 3_990),
  purchase("09", "POSTO ESTRELA 0041 SAO PAULO BR", "TRANSPORTE", 21_000),
  purchase("08", "PAG*CinePraca", "LAZER", 8_400),
  purchase("05", "PIX ENVIADO IMOB CENTRAL LTDA", "MORADIA", 145_000),
  purchase("03", "COMPRA CARTAO 1234 MERCADO XYZ", "MERCADO", 31_247),
];

export const SAMPLE_PREVIOUS_MONTH: CategorySpending[] = [
  { category: "MORADIA", cents: 145_000 },
  { category: "MERCADO", cents: 47_180 },
  { category: "TRANSPORTE", cents: 33_520 },
  { category: "LAZER", cents: 18_400 },
  { category: "ASSINATURAS", cents: 15_170 },
  { category: "SAUDE", cents: 9_675 },
];
