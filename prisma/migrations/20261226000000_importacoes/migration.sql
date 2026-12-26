-- As colunas obrigatórias não têm valor padrão porque nenhuma versão anterior
-- gravava transações: a tabela está vazia em qualquer instalação.

-- DropIndex
DROP INDEX "Transaction_accountId_fingerprint_key";

-- AlterTable
ALTER TABLE "Transaction" DROP COLUMN "fingerprint",
ADD COLUMN     "descriptionKey" TEXT NOT NULL,
ADD COLUMN     "externalId" TEXT,
ADD COLUMN     "importId" TEXT NOT NULL,
ADD COLUMN     "occurrence" INTEGER NOT NULL;

-- CreateTable
CREATE TABLE "Import" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "format" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Import_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Transaction_importId_idx" ON "Transaction"("importId");

-- CreateIndex
CREATE UNIQUE INDEX "Transaction_accountId_date_amountCents_descriptionKey_occur_key" ON "Transaction"("accountId", "date", "amountCents", "descriptionKey", "occurrence");

-- AddForeignKey
ALTER TABLE "Import" ADD CONSTRAINT "Import_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_importId_fkey" FOREIGN KEY ("importId") REFERENCES "Import"("id") ON DELETE CASCADE ON UPDATE CASCADE;
