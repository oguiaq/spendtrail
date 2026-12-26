import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { Shell } from "@/components/shell/shell";
import { isDemoOnly } from "@/server/mode";

const ITEMS = [{ href: "/importar", label: "Importar" }];

/** Telas que usam os dados reais. Não existem na versão publicada. */
export default async function LocalLayout({ children }: { children: ReactNode }) {
  await connection();
  if (isDemoOnly()) redirect("/");
  return <Shell items={ITEMS}>{children}</Shell>;
}
