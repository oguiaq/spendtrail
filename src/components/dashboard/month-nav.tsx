"use client";

import { monthLabel } from "@/core/dates";

type Props = {
  /** Do mais novo para o mais antigo. */
  months: readonly string[];
  month: string;
  onChange: (month: string) => void;
};

export function MonthNav({ months, month, onChange }: Props) {
  const index = months.indexOf(month);
  const older = months[index + 1];
  const newer = months[index - 1];
  return (
    <div role="group" aria-label="Escolher o mês" className="flex items-stretch gap-1">
      <Step label="Mês anterior" target={older} onChange={onChange} path="M10 3 5 8l5 5" />
      <select
        aria-label="Mês"
        value={month}
        onChange={(event) => onChange(event.target.value)}
        className="campo font-medium"
      >
        {months.map((item) => (
          <option key={item} value={item}>
            {monthLabel(item)}
          </option>
        ))}
      </select>
      <Step label="Mês seguinte" target={newer} onChange={onChange} path="m6 3 5 5-5 5" />
    </div>
  );
}

function Step({
  label,
  target,
  onChange,
  path,
}: {
  label: string;
  target: string | undefined;
  onChange: (month: string) => void;
  path: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={!target}
      onClick={() => target && onChange(target)}
      className="grid w-11 place-items-center rounded-md hover:bg-realce disabled:opacity-25"
    >
      <svg
        viewBox="0 0 16 16"
        className="size-5 fill-none stroke-current stroke-2"
        aria-hidden="true"
      >
        <path d={path} />
      </svg>
    </button>
  );
}
