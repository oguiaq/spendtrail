"use client";

export default function LocalError({ reset }: { reset: () => void }) {
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="titulo">O banco de dados não respondeu</h1>
      <p className="text-lg leading-relaxed">
        Seus dados continuam guardados. Confira se o Docker está aberto, ou feche o app e rode{" "}
        <code className="font-mono">npm run local</code> de novo.
      </p>
      <button type="button" onClick={reset} className="botao">
        Tentar de novo
      </button>
    </div>
  );
}
