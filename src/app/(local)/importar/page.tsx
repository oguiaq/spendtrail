import type { Metadata } from "next";
import { ImportFlow } from "@/components/import/import-flow";
import { ImportHistory } from "@/components/import/import-history";
import { getDb } from "@/server/db";
import { listAccountNames, listImports } from "@/server/imports";
import { requireLocal } from "@/server/require-local";

export const metadata: Metadata = { title: "Importar extrato" };

export default async function ImportPage() {
  await requireLocal();
  const db = getDb();
  const [accountNames, imports] = await Promise.all([listAccountNames(db), listImports(db)]);
  return (
    <>
      <ImportFlow accountNames={accountNames} />
      <ImportHistory imports={imports} />
    </>
  );
}
