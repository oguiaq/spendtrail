import type { Metadata } from "next";
import { Gabarito, Public_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const gabarito = Gabarito({ subsets: ["latin"], variable: "--font-gabarito" });
const publicSans = Public_Sans({ subsets: ["latin"], variable: "--font-public-sans" });

export const metadata: Metadata = {
  title: { default: "Spendtrail", template: "%s | Spendtrail" },
  description:
    "Importe o extrato do banco, veja os gastos por categoria e compare com o mês anterior.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${gabarito.variable} ${publicSans.variable}`}>
      <body className="min-h-dvh bg-fundo font-sans text-tinta antialiased">
        <a
          href="#conteudo"
          className="sr-only bg-destaque text-white focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:px-4 focus:py-2"
        >
          Pular para o conteúdo
        </a>
        {children}
      </body>
    </html>
  );
}
