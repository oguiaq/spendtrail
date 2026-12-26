"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { checkImportAction, saveImportAction } from "@/app/(local)/importar/actions";
import { monthOf } from "@/core/dates";
import { decodeStatement } from "@/core/import/decode";
import { type OpenedStatement, openStatement } from "@/core/import/formats";
import { type ColumnMapping, readMappedTable, suggestMapping } from "@/core/import/formats/csv";
import type { EntryStatus } from "@/core/import/plan";
import { ColumnMapper } from "./column-mapper";
import { FilePicker } from "./file-picker";
import { ImportReview } from "./import-review";
import { StatementSummary } from "./statement-summary";

const MAX_BYTES = 5 * 1024 * 1024;

type OpenFile = OpenedStatement & { fileName: string; mapping: ColumnMapping | null };
type Review = { statuses: EntryStatus[]; chosen: Set<number> };

/** O arquivo é lido no navegador; o servidor só compara e grava as transações. */
export function ImportFlow({ accountNames }: { accountNames: string[] }) {
  const [file, setFile] = useState<OpenFile | null>(null);
  const [accountName, setAccountName] = useState("");
  const [review, setReview] = useState<Review | null>(null);
  const [done, setDone] = useState<{ importedCount: number; lastDate: string } | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const resultRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (done || review) resultRef.current?.focus();
  }, [done, review]);

  const statement =
    file?.result.kind === "table" && file.mapping
      ? readMappedTable(file.result.table, file.mapping)
      : file?.result.kind === "statement"
        ? file.result.statement
        : null;

  function reset() {
    setFile(null);
    setReview(null);
    setDone(null);
    setError("");
  }

  async function pick(picked: File) {
    reset();
    if (picked.size > MAX_BYTES) {
      setError("O arquivo passa de 5 MB. Exporte um período menor no site do banco.");
      return;
    }
    const opened = openStatement(decodeStatement(new Uint8Array(await picked.arrayBuffer())));
    if (!opened) {
      setError(
        `Nenhuma transação foi encontrada em “${picked.name}”. No site do banco, exporte o extrato em OFX ou CSV.`,
      );
      return;
    }
    const { result } = opened;
    setFile({
      ...opened,
      fileName: picked.name,
      mapping: result.kind === "table" ? suggestMapping(result.table) : null,
    });
    const suggested = result.kind === "statement" ? result.statement.suggestedAccount : undefined;
    setAccountName(suggested ?? (accountNames.length === 1 ? (accountNames[0] ?? "") : ""));
  }

  function check() {
    if (!statement) return;
    setError("");
    startTransition(async () => {
      const result = await checkImportAction({ accountName, entries: statement.entries });
      if (!result.ok) return setError(result.message);
      const chosen = result.statuses.flatMap((status, index) => (status === "new" ? [index] : []));
      setReview({ statuses: result.statuses, chosen: new Set(chosen) });
    });
  }

  function save() {
    if (!statement || !file || !review) return;
    setError("");
    startTransition(async () => {
      const result = await saveImportAction({
        accountName,
        fileName: file.fileName,
        format: file.format,
        entries: statement.entries,
        chosen: [...review.chosen],
      });
      if (!result.ok) return setError(result.message);
      setFile(null);
      setReview(null);
      setDone(result);
    });
  }

  function toggle(index: number) {
    if (!review) return;
    const chosen = new Set(review.chosen);
    if (!chosen.delete(index)) chosen.add(index);
    setReview({ ...review, chosen });
  }

  const count = (amount: number) => (amount === 1 ? "1 transação" : `${amount} transações`);

  if (done) {
    return (
      <div className="space-y-6">
        <h1 ref={resultRef} tabIndex={-1} className="titulo outline-none">
          {count(done.importedCount)} {done.importedCount === 1 ? "importada" : "importadas"}
        </h1>
        <div className="flex flex-wrap items-center gap-6">
          <Link href={`/transacoes?mes=${monthOf(done.lastDate)}`} className="botao">
            Ver as transações
          </Link>
          <button type="button" onClick={reset} className="vinculo">
            Importar outro arquivo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="max-w-3xl">
        <h1 className="titulo">Importar extrato</h1>
        <p className="mt-4 text-lg leading-relaxed">
          O arquivo é lido no navegador e as transações ficam no banco do seu computador. Nada vai
          para a internet.
        </p>
      </div>

      {error && (
        <p role="alert" className="max-w-3xl border-l-4 border-erro pl-4 text-lg">
          {error}
        </p>
      )}

      {!file || !statement ? (
        <FilePicker onPick={pick} />
      ) : (
        <>
          <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-lg">
            <span className="font-semibold break-all">{file.fileName}</span>
            <button type="button" onClick={reset} className="vinculo">
              Trocar arquivo
            </button>
          </p>

          {file.result.kind === "table" && file.mapping && (
            <ColumnMapper
              table={file.result.table}
              mapping={file.mapping}
              onChange={(mapping) => {
                setFile({ ...file, mapping });
                setReview(null);
              }}
            />
          )}

          <StatementSummary statement={statement} />

          <form
            onSubmit={(event) => {
              event.preventDefault();
              check();
            }}
            className="flex flex-wrap items-end gap-4"
          >
            <label className="flex flex-col gap-1.5 font-medium">
              De qual conta é este extrato?
              <input
                value={accountName}
                onChange={(event) => {
                  setAccountName(event.target.value);
                  setReview(null);
                }}
                list="contas"
                required
                maxLength={60}
                placeholder="Conta corrente"
                autoComplete="off"
                className="campo w-72 max-w-full font-normal"
              />
            </label>
            <datalist id="contas">
              {accountNames.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            {!review && (
              <button className="botao" disabled={isPending || statement.entries.length === 0}>
                {isPending ? "Conferindo…" : "Conferir transações"}
              </button>
            )}
          </form>

          {review && (
            <div className="space-y-6">
              <h2
                ref={resultRef}
                tabIndex={-1}
                className="text-2xl font-semibold tracking-tight outline-none"
              >
                O que vai entrar em {accountName}
              </h2>
              <ImportReview
                entries={statement.entries.map((entry, index) => ({
                  ...entry,
                  index,
                  status: review.statuses[index] ?? "new",
                }))}
                chosen={review.chosen}
                onToggle={toggle}
              />
              <div className="sticky bottom-14 -mx-5 border-t-2 border-tinta bg-fundo px-5 py-4 md:bottom-0">
                <button
                  type="button"
                  onClick={save}
                  disabled={isPending || review.chosen.size === 0}
                  className="botao w-full sm:w-auto"
                >
                  {isPending
                    ? "Importando…"
                    : review.chosen.size === 0
                      ? "Nenhuma transação marcada"
                      : `Importar ${count(review.chosen.size)}`}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
