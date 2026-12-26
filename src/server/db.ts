import "server-only";
import type { PrismaClient } from "@/generated/prisma/client";
import { createPrismaClient } from "./create-client";

// Em desenvolvimento, o Next recarrega os módulos a cada mudança. Guardar o
// cliente em globalThis evita abrir novas conexões a cada recarga.
const globalForPrisma = globalThis as typeof globalThis & { prisma?: PrismaClient };

/**
 * Conecta só no primeiro uso. Assim o build e a versão de demonstração
 * funcionam sem banco de dados.
 */
export function getDb(): PrismaClient {
  if (globalForPrisma.prisma) return globalForPrisma.prisma;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL não está definida. Copie .env.example para .env.");
  }
  globalForPrisma.prisma = createPrismaClient(connectionString);
  return globalForPrisma.prisma;
}
