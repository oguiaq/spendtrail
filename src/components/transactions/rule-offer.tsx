"use client";

import { type FormEvent, useState, useTransition } from "react";
import { useLedger } from "@/components/ledger/ledger-context";
import { type Category, CATEGORY_LABELS } from "@/core/categories";
import { matchesKeyword, normalizeKeyword } from "@/core/categorize/rules";
import { suggestKeyword } from "@/core/categorize/suggest-keyword";
import { affectedByRule, type LedgerTransaction } from "@/core/ledger";
import { normalizeText } from "@/core/text";

type Props = { transaction: LedgerTransaction; category: Category; onClose: () => void };

/** Aparece depois de uma correção: evita corrigir a mesma loja todo mês. */
export function RuleOffer({ transaction, category, onClose }: Props) {
  const { transactions, rules, actions } = useLedger();
  const [text, setText] = useState(() => suggestKeyword(transaction.description));
  const [applyToExisting, setApplyToExisting] = useState(false);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const keyword = normalizeKeyword(text);
  const isMatch = matchesKeyword(normalizeText(transaction.description), keyword);
  const similarCount = isMatch
    ? affectedByRule(transactions, { keyword, category }, rules).filter(
        ({ id }) => id !== transaction.id,
      ).length
    : 0;

  function submit(event: FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await actions.addRule(
        { keyword, category },
        applyToExisting && similarCount > 0,
      );
      if (result.ok) onClose();
      else setMessage(result.message);
    });
  }

  return (
    <form
      onSubmit={submit}
      aria-label="Criar regra"
      className="mt-2 mb-3 space-y-3 rounded-md bg-realce p-4"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <label htmlFor={`regra-${transaction.id}`}>
          Usar <strong className="font-semibold">{CATEGORY_LABELS[category]}</strong> sempre que
          aparecer
        </label>
        <input
          id={`regra-${transaction.id}`}
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={100}
          autoComplete="off"
          aria-describedby={isMatch ? undefined : `aviso-${transaction.id}`}
          className="campo w-56 max-w-full font-mono text-sm"
        />
      </div>
      {!isMatch && (
        <p id={`aviso-${transaction.id}`} className="text-erro">
          Use palavras inteiras que estejam nesta descrição.
        </p>
      )}
      {similarCount > 0 && (
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={applyToExisting}
            onChange={(event) => setApplyToExisting(event.target.checked)}
            className="size-5"
          />
          {similarCount === 1
            ? "Mudar também a outra compra parecida"
            : `Mudar também as outras ${similarCount} compras parecidas`}
        </label>
      )}
      {message && (
        <p role="alert" className="text-erro">
          {message}
        </p>
      )}
      <div className="flex items-center gap-5">
        <button className="botao" disabled={!isMatch || isPending}>
          Criar regra
        </button>
        <button type="button" onClick={onClose} className="vinculo">
          Só desta vez
        </button>
      </div>
    </form>
  );
}
