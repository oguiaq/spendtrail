"use client";

import { CATEGORY_COLORS } from "@/components/category-colors";
import { CATEGORIES, type Category, CATEGORY_LABELS } from "@/core/categories";

type Props = {
  value: Category;
  onChange: (category: Category) => void;
  label: string;
  /** Com borda, para formulários. Sem borda, para listas. */
  bordered?: boolean;
};

/** Seletor nativo: funciona com teclado, leitor de tela e no celular sem código extra. */
export function CategorySelect({ value, onChange, label, bordered = false }: Props) {
  return (
    <span className={`relative inline-flex items-center ${bordered ? "campo py-0 pr-1" : ""}`}>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute size-3 rounded-xs ${CATEGORY_COLORS[value]} ${bordered ? "left-3" : "left-0"}`}
      />
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value as Category)}
        className={`field-sizing-content min-h-8 rounded-sm bg-fundo pl-5 hover:underline hover:underline-offset-4 ${bordered ? "outline-offset-8" : ""}`}
      >
        {CATEGORIES.map((category) => (
          <option key={category} value={category}>
            {CATEGORY_LABELS[category]}
          </option>
        ))}
      </select>
    </span>
  );
}
