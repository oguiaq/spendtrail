import "server-only";
import type { PrismaClient } from "@/generated/prisma/client";
import { createPrismaClient } from "./create-client";
import { isDemoOnly } from "./mode";

// Em desenvolvimento, o Next recarrega os módulos a cada mudança. Guardar o
// cliente em globalThis evita abrir novas conexões a cada recarga.
const globalForPrisma = globalThis as typeof globalThis & { prisma?: PrismaClient };

/**
 * Único caminho até o banco. Recusar aqui garante que nenhuma tela ou ação
 * alcance dados reais na versão publicada, mesmo que alguém esqueça de checar.
 *
 * Conecta só no primeiro uso: o build e a demonstração não precisam de banco.
 */
export function getDb(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (isDemoOnly() || !connectionString) {
    throw new Error("Esta instalação só tem o modo demonstração.");
  }
  if (globalForPrisma.prisma) return globalForPrisma.prisma;

  globalForPrisma.prisma = createPrismaClient(connectionString);
  return globalForPrisma.prisma;
}
