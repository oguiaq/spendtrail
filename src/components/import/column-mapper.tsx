"use client";

import type { ColumnMapping, Table } from "@/core/import/formats/csv";

const ROLES = { date: "Data", description: "Descrição", amount: "Valor" } as const;
type Role = keyof typeof ROLES;
const ROLE_NAMES = Object.keys(ROLES) as Role[];

const PREVIEW_ROWS = 5;

type Props = {
  table: Table;
  mapping: ColumnMapping;
  onChange: (mapping: ColumnMapping) => void;
};

export function ColumnMapper({ table, mapping, onChange }: Props) {
  const roleOf = (column: number) => ROLE_NAMES.find((role) => mapping[role] === column);

  /** Cada papel fica em uma coluna só: escolher um que já tem dono troca os dois. */
  function assign(column: number, role: Role) {
    const current = roleOf(column);
    const next = { ...mapping, [role]: column };
    if (current && current !== role) next[current] = mapping[role];
    onChange(next);
  }

  return (
    <section aria-labelledby="titulo-colunas">
      <h2 id="titulo-colunas" className="text-2xl font-semibold tracking-tight">
        Confira as colunas
      </h2>
      <div
        className="mt-4 overflow-x-auto"
        tabIndex={0}
        role="group"
        aria-label="Prévia do arquivo"
      >
        <table className="w-full min-w-max border-separate border-spacing-x-1 text-left">
          <thead>
            <tr>
              {table.columns.map((title, column) => (
                <th key={column} scope="col" className="pb-2 align-bottom font-normal">
                  <span className="block pb-1.5 text-tinta-suave">{title}</span>
                  <select
                    aria-label={`O que é a coluna ${title}`}
                    value={roleOf(column) ?? ""}
                    onChange={(event) => assign(column, event.target.value as Role)}
                    data-used={roleOf(column) !== undefined || undefined}
                    className="campo w-full min-w-32 font-semibold data-used:bg-tinta data-used:text-fundo"
                  >
                    <option value="" disabled>
                      Não usar
                    </option>
                    {ROLE_NAMES.map((role) => (
                      <option key={role} value={role}>
                        {ROLES[role]}
                      </option>
                    ))}
                  </select>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.slice(0, PREVIEW_ROWS).map(({ line, cells }) => (
              <tr key={line}>
                {table.columns.map((_, column) => (
                  <td
                    key={column}
                    data-used={roleOf(column) !== undefined || undefined}
                    className="max-w-72 truncate px-3 py-1.5 font-mono text-sm text-tinta-suave data-used:bg-realce data-used:text-tinta"
                  >
                    {cells[column]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-4">
        <label className="flex items-center gap-3">
          Os centavos vêm depois de
          <select
            value={mapping.amountFormat}
            onChange={(event) =>
              onChange({ ...mapping, amountFormat: event.target.value === "intl" ? "intl" : "br" })
            }
            className="campo"
          >
            <option value="br">vírgula (1.234,56)</option>
            <option value="intl">ponto (1,234.56)</option>
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            checked={mapping.invertSign}
            onChange={(event) => onChange({ ...mapping, invertSign: event.target.checked })}
            className="size-5"
          />
          É fatura de cartão: valor positivo é gasto
        </label>
      </div>
    </section>
  );
}
