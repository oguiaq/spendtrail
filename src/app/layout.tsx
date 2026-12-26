import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const hostGrotesk = Host_Grotesk({ subsets: ["latin"], variable: "--font-host-grotesk" });

export const metadata: Metadata = {
  title: { default: "Spendtrail", template: "%s | Spendtrail" },
  description:
    "Importe o extrato do banco, veja os gastos por categoria e compare com o mês anterior.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth" className={hostGrotesk.variable}>
      <body className="min-h-dvh bg-fundo font-sans text-tinta antialiased">
        <a
          href="#conteudo"
          className="sr-only bg-tinta text-fundo focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-30 focus:px-4 focus:py-2"
        >
          Pular para o conteúdo
        </a>
        {children}
      </body>
    </html>
  );
}
