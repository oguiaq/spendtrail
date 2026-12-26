"use client";

import { useState, useTransition } from "react";
import { undoImportAction } from "@/app/(local)/importar/actions";
import type { ImportSummary } from "@/server/imports";

const dateTime = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

export function ImportHistory({ imports }: { imports: ImportSummary[] }) {
  if (imports.length === 0) return null;
  return (
    <section aria-labelledby="titulo-historico" className="mt-20 max-w-4xl">
      <h2 id="titulo-historico" className="text-2xl font-semibold tracking-tight">
        Arquivos importados
      </h2>
      <ul className="mt-4 divide-y divide-linha border-y border-linha">
        {imports.map((item) => (
          <HistoryItem key={item.id} item={item} />
        ))}
      </ul>
    </section>
  );
}

function HistoryItem({ item }: { item: ImportSummary }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const count = item.transactionCount === 1 ? "1 transação" : `${item.transactionCount} transações`;

  function undo() {
    startTransition(async () => {
      const result = await undoImportAction(item.id);
      if (!result.ok) setError(result.message);
    });
  }

  return (
    <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
      <div className="min-w-0">
        <p className="truncate font-medium">{item.fileName}</p>
        <p className="text-tinta-suave">
          {count} em {item.accountName}, {dateTime.format(item.createdAt)}
        </p>
        {error && (
          <p role="alert" className="text-erro">
            {error}
          </p>
        )}
      </div>
      {confirming ? (
        <div className="flex items-center gap-4">
          <button type="button" onClick={undo} disabled={isPending} className="botao" autoFocus>
            {isPending ? "Apagando…" : `Apagar ${count}`}
          </button>
          <button type="button" onClick={() => setConfirming(false)} className="vinculo">
            Manter
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="vinculo"
          aria-label={`Desfazer a importação de ${item.fileName}`}
        >
          Desfazer
        </button>
      )}
    </li>
  );
}
