import { StatementTrail } from "@/components/statement-trail";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <header className="py-6 font-display text-2xl font-bold text-destaque">Spendtrail</header>
      <main
        id="conteudo"
        className="grid items-center gap-12 pt-6 pb-16 lg:grid-cols-2 lg:gap-20 lg:pt-16"
      >
        <div>
          <h1 className="font-display text-5xl leading-none font-bold tracking-tight text-balance sm:text-6xl lg:text-7xl">
            Descubra para onde seu dinheiro foi
          </h1>
          <p className="mt-6 max-w-prose text-lg leading-relaxed text-tinta-suave">
            O Spendtrail lê o extrato do banco, organiza os gastos por categoria e compara cada mês
            com o anterior.
          </p>
        </div>
        <StatementTrail />
      </main>
    </div>
  );
}
