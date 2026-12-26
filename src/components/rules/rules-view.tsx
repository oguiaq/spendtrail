"use client";

import { type FormEvent, useState, useTransition } from "react";
import { CATEGORY_COLORS } from "@/components/category-colors";
import { CategorySelect } from "@/components/category-select";
import { useLedger } from "@/components/ledger/ledger-context";
import { CATEGORIES, type Category, CATEGORY_LABELS } from "@/core/categories";
import { DEFAULT_RULES, findRule, normalizeKeyword } from "@/core/categorize/rules";
import type { LedgerRule } from "@/core/ledger";

export function RulesView() {
  const { rules } = useLedger();
  return (
    <div className="max-w-4xl">
      <h1 className="titulo">Regras</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed">
        Cada compra ganha a categoria da palavra que aparece na descrição. As suas regras valem
        antes das prontas, e a palavra mais longa vence.
      </p>
      <RuleTester />
      <section aria-labelledby="titulo-suas" className="mt-16">
        <h2 id="titulo-suas" className="text-2xl font-semibold tracking-tight">
          Suas regras
        </h2>
        <AddRule />
        {rules.length === 0 ? (
          <p className="mt-6 text-tinta-suave">
            Nenhuma ainda. Você também pode criar uma ao corrigir a categoria de uma compra.
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-linha border-y border-linha">
            {rules.map((rule) => (
              <RuleItem key={rule.id} rule={rule} />
            ))}
          </ul>
        )}
        <p className="mt-3 text-tinta-suave">
          Apagar uma regra não muda as compras que ela já organizou.
        </p>
      </section>
      <DefaultRules />
    </div>
  );
}

function RuleTester() {
  const { rules } = useLedger();
  const [text, setText] = useState("COMPRA CARTAO 1234 MERCADO XYZ");
  const match = findRule(text, rules);
  const category = match?.category ?? "OUTROS";

  return (
    <div
      className={`mt-10 rounded-md p-5 text-black transition-colors sm:p-7 ${CATEGORY_COLORS[category]}`}
    >
      <label className="block font-medium">
        Teste uma descrição do seu extrato
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          autoComplete="off"
          className="mt-2 block w-full border-b-2 border-black bg-transparent py-1 font-mono text-lg font-normal outline-black sm:text-xl"
        />
      </label>
      <p aria-live="polite" className="mt-6">
        <span className="block text-4xl font-semibold tracking-tight">
          {CATEGORY_LABELS[category]}
        </span>
        <span className="mt-1 block">
          {match
            ? `Pela palavra “${match.keyword}”, ${match.source === "user" ? "de uma regra sua" : "de uma regra pronta"}.`
            : "Nenhuma regra serve para esta descrição."}
        </span>
      </p>
    </div>
  );
}

function AddRule() {
  const { actions } = useLedger();
  const [text, setText] = useState("");
  const [category, setCategory] = useState<Category>("MERCADO");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const keyword = normalizeKeyword(text);

  function submit(event: FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await actions.addRule({ keyword, category }, false);
      setMessage(result.ok ? "" : result.message);
      if (result.ok) setText("");
    });
  }

  return (
    <form onSubmit={submit} className="mt-4">
      <div className="flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1.5 font-medium">
          Quando aparecer
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={100}
            autoComplete="off"
            placeholder="padaria do ze"
            className="campo w-64 max-w-full font-mono text-sm font-normal"
          />
        </label>
        <div className="flex flex-col gap-1.5">
          <span aria-hidden="true" className="font-medium">
            Usar
          </span>
          <CategorySelect
            bordered
            value={category}
            onChange={setCategory}
            label="Categoria da regra"
          />
        </div>
        <button className="botao" disabled={keyword.length < 2 || isPending}>
          Criar regra
        </button>
      </div>
      <p className="mt-2 text-tinta-suave">
        Vale para palavras inteiras. Com <code className="font-mono">*</code> no fim, vale para o
        começo: <code className="font-mono">farma*</code> serve para farmácia e farmacêutica.
      </p>
      {message && (
        <p role="alert" className="mt-2 text-erro">
          {message}
        </p>
      )}
    </form>
  );
}

function RuleItem({ rule }: { rule: LedgerRule }) {
  const { actions } = useLedger();
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  return (
    <li className="flex min-h-14 flex-wrap items-center gap-x-4 py-2">
      <span className="min-w-0 flex-1 truncate font-mono">{rule.keyword}</span>
      <CategoryName category={rule.category} />
      <button
        type="button"
        disabled={isPending}
        aria-label={`Apagar a regra ${rule.keyword}`}
        onClick={() =>
          startTransition(async () => {
            const result = await actions.removeRule(rule.id);
            if (!result.ok) setMessage(result.message);
          })
        }
        className="min-h-8 vinculo"
      >
        Apagar
      </button>
      {message && (
        <p role="alert" className="w-full text-erro">
          {message}
        </p>
      )}
    </li>
  );
}

function CategoryName({ category }: { category: Category }) {
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className={`size-3 rounded-xs ${CATEGORY_COLORS[category]}`} />
      {CATEGORY_LABELS[category]}
    </span>
  );
}

function DefaultRules() {
  return (
    <section aria-labelledby="titulo-prontas" className="mt-16">
      <h2 id="titulo-prontas" className="text-2xl font-semibold tracking-tight">
        Regras prontas
      </h2>
      <dl className="mt-4 divide-y divide-linha border-y border-linha">
        {CATEGORIES.filter((category) => category !== "OUTROS").map((category) => (
          <div key={category} className="grid gap-x-6 gap-y-1 py-3 sm:grid-cols-[9rem_1fr]">
            <dt className="font-medium">
              <CategoryName category={category} />
            </dt>
            <dd className="font-mono text-sm leading-6 text-tinta-suave">
              {DEFAULT_RULES.filter((rule) => rule.category === category)
                .map(({ keyword }) => keyword)
                .join(", ")}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
