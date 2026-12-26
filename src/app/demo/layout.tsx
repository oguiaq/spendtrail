import { connection } from "next/server";
import type { ReactNode } from "react";
import { DemoNotice, DemoProvider } from "@/components/demo/demo-provider";
import { Shell } from "@/components/shell/shell";

const ITEMS = [
  { href: "/demo", label: "Painel" },
  { href: "/demo/transacoes", label: "Transações" },
  { href: "/demo/regras", label: "Regras" },
];

export default async function DemoLayout({ children }: { children: ReactNode }) {
  // O mês e os filtros vêm do endereço, então a página é montada a cada visita.
  await connection();
  return (
    <DemoProvider>
      <Shell items={ITEMS} notice={<DemoNotice />}>
        {children}
      </Shell>
    </DemoProvider>
  );
}
