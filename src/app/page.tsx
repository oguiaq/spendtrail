import { Amount } from "@/components/amount";
import { MonthExplorer } from "@/components/month-explorer";
import { CATEGORY_LABELS } from "@/core/categories";
import { formatCents } from "@/core/money/money";
import { compareSpending, spendingByCategory, totalSpending } from "@/core/reports/spending";
import { SAMPLE_MONTH, SAMPLE_PREVIOUS_MONTH } from "@/demo/sample-month";

const REPOSITORY_URL = "https://github.com/oguiaq/spendtrail";

export default function HomePage() {
  const spending = spendingByCategory(SAMPLE_MONTH);
  const { differenceCents, largestIncrease } = compareSpending(spending, SAMPLE_PREVIOUS_MONTH);

  return (
    <div className="mx-auto max-w-[100rem] px-5 sm:px-8">
      <header className="flex items-center justify-between py-5">
        <span className="text-lg font-semibold">Spendtrail</span>
        <a href={REPOSITORY_URL} className="underline underline-offset-4 hover:no-underline">
          Código no GitHub
        </a>
      </header>
      <main id="conteudo" tabIndex={-1} className="pt-6 pb-16 outline-none">
        <div className="mb-8 grid items-end gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(20rem,1fr)]">
          <h1 className="text-[clamp(2.75rem,6vw,5.5rem)] leading-[1.08] font-semibold tracking-[-0.04em]">
            Março custou <Amount cents={totalSpending(spending)} large />
          </h1>
          <div className="space-y-3 leading-relaxed">
            <p>
              {differenceCents >= 0
                ? `São ${formatCents(differenceCents)} a mais que em fevereiro.`
                : `São ${formatCents(-differenceCents)} a menos que em fevereiro.`}
              {largestIncrease &&
                ` O que mais subiu foi ${CATEGORY_LABELS[largestIncrease.category].toLowerCase()}.`}
            </p>
            <p className="text-tinta-suave">
              O Spendtrail vai ler o extrato do seu banco e responder assim. Este mês é inventado:
              escolha um bloco para ver as compras.
            </p>
          </div>
        </div>
        <MonthExplorer transactions={SAMPLE_MONTH} />
      </main>
      <footer className="border-t border-linha py-6 text-tinta-suave">
        Projeto de código aberto em construção. A próxima etapa é importar extratos OFX e CSV.
      </footer>
    </div>
  );
}
