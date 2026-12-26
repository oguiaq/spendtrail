import Link from "next/link";

export function EmptyLedger() {
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="titulo">Falta só o extrato</h1>
      <p className="text-lg leading-relaxed">
        Baixe o arquivo OFX ou CSV no site do seu banco e importe aqui. Se quiser ver como fica
        antes, a demonstração tem seis meses de dados inventados.
      </p>
      <div className="flex flex-wrap items-center gap-6">
        <Link href="/importar" className="botao">
          Importar extrato
        </Link>
        <Link href="/demo" className="vinculo">
          Ver a demonstração
        </Link>
      </div>
    </div>
  );
}
