"use client";

import { type DragEvent, useRef, useState } from "react";

export function FilePicker({ onPick }: { onPick: (file: File) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isOver, setIsOver] = useState(false);

  function drop(event: DragEvent) {
    event.preventDefault();
    setIsOver(false);
    const file = event.dataTransfer.files[0];
    if (file) onPick(file);
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={drop}
      data-over={isOver || undefined}
      className="flex min-h-72 flex-col items-start justify-between gap-10 rounded-md bg-mercado p-6 text-black data-over:bg-assinaturas sm:p-8"
    >
      <p className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
        {isOver ? "Pode soltar" : "Arraste para cá o arquivo do banco"}
      </p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="min-h-11 rounded-md bg-black px-5 font-semibold text-white outline-black hover:bg-white hover:text-black"
        >
          Escolher arquivo
        </button>
        <span>OFX ou CSV, até 5 MB</span>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".ofx,.csv,.txt"
        aria-label="Arquivo do extrato"
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          const file = event.target.files?.[0];
          // Permite escolher de novo o mesmo arquivo, já corrigido.
          event.target.value = "";
          if (file) onPick(file);
        }}
      />
    </div>
  );
}
