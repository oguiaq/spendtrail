import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { TrailReveal } from "@/components/home/trail-reveal";
import { Logo } from "@/components/shell/logo";
import { inMonth } from "@/core/reports/months";
import { DEMO_LEDGER } from "@/demo/demo-ledger";
import { getDb } from "@/server/db";
import { hasTransactions } from "@/server/ledger";
import { isDemoOnly } from "@/server/mode";

const REPOSITORY_URL = "https://github.com/oguiaq/spendtrail";

const PURCHASES = inMonth(DEMO_LEDGER, "2026-03")
  .filter(({ ignored, amountCents }) => !ignored && amountCents < 0)
  .toReversed();

export default async function HomePage() {
  await connection();
  const demoOnly = isDemoOnly();
  if (!demoOnly && (await hasTransactions(getDb()))) redirect("/painel");

  return (
    <div className="mx-auto max-w-[100rem] px-5 sm:px-8">
      <header className="flex min-h-18 items-center justify-between gap-6">
        <Logo />
        <a href={REPOSITORY_URL} className="vinculo">
          Código no GitHub
        </a>
      </header>
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <div className="pt-8 sm:pt-14">
          <h1 className="max-w-[14ch] text-[clamp(3rem,8.5vw,8rem)] leading-[0.98] font-semibold tracking-[-0.05em] text-balance">
            Seu extrato, só que dá para entender.
          </h1>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-x-16 gap-y-8">
            <p className="max-w-xl text-lg leading-relaxed text-pretty sm:text-xl sm:leading-relaxed">
              O Spendtrail lê o arquivo do seu banco, põe cada compra em uma categoria e mostra
              quanto o mês custou.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-lg">
              <Link href="/demo" className="botao min-h-13 px-6">
                Ver a demonstração
              </Link>
              {demoOnly ? (
                <a href={`${REPOSITORY_URL}#como-rodar`} className="vinculo">
                  Usar com o meu extrato
                </a>
              ) : (
                <Link href="/importar" className="vinculo">
                  Importar meu extrato
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="mt-14 sm:mt-20">
          <TrailReveal purchases={PURCHASES} />
        </div>

        <section aria-labelledby="titulo-detalhes" className="mt-24 sm:mt-32">
          <h2 id="titulo-detalhes" className="max-w-[18ch] titulo">
            O que costuma estragar a conta
          </h2>
          <dl className="mt-10 border-t-2 border-tinta">
            <Detail line="PAGAMENTO DE FATURA CARTAO 1234">
              Fica fora das contas. As compras do cartão já entram uma por uma, e somar a fatura
              contaria tudo duas vezes.
            </Detail>
            <Detail line={"PADARIA PAO DE CASA  3,50\nPADARIA PAO DE CASA  3,50"}>
              Dois cafés no mesmo dia são duas compras, e as duas contam. Importar o mesmo arquivo
              de novo não repete nenhuma.
            </Detail>
            <Detail line="LOJA DA ESQUINA & CIA">
              Nem o banco sabe o que é. Você corrige uma vez, cria uma regra, e as próximas já
              chegam certas.
            </Detail>
            <Detail line="31/02/2026;MERCADO XYZ;doze reais">
              Uma linha errada não perde o arquivo. O resto entra, e o erro aparece com o número da
              linha.
            </Detail>
          </dl>
        </section>

        <section
          aria-labelledby="titulo-privacidade"
          className="mt-24 rounded-md bg-mercado p-6 text-black sm:mt-32 sm:p-12"
        >
          <h2 id="titulo-privacidade" className="max-w-[16ch] titulo">
            Seu extrato não sai do seu computador
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-pretty">
            Para usar com os seus dados, você roda o Spendtrail na sua máquina, com o banco de dados
            nela. Não há cadastro nem envio para servidor nenhum. A versão que está na internet só
            abre a demonstração.
          </p>
        </section>
      </main>
      <footer className="mt-20 flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-linha py-8 text-tinta-suave">
        <p>Projeto de código aberto, com licença MIT.</p>
        <a href={REPOSITORY_URL} className="vinculo">
          github.com/oguiaq/spendtrail
        </a>
      </footer>
    </div>
  );
}

/** Uma linha como ela vem do banco, e o que o app faz com ela. */
function Detail({ line, children }: { line: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-10 gap-y-3 border-b border-linha py-7 lg:grid-cols-2 lg:items-baseline">
      <dt className="font-mono text-base leading-7 whitespace-pre-wrap sm:text-xl sm:leading-8">
        {line}
      </dt>
      <dd className="max-w-xl text-lg leading-relaxed text-pretty">{children}</dd>
    </div>
  );
}
