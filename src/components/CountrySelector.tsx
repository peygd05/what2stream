"use client";

import { useTransition } from "react";
import { COUNTRIES } from "@/lib/countries";
import { setCountry } from "@/lib/actions";

export function CountrySelector({ current }: { current: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="relative shrink-0">
      <select
        aria-label="País"
        value={current}
        disabled={pending}
        onChange={(e) => {
          const code = e.target.value;
          startTransition(() => setCountry(code));
        }}
        className="cursor-pointer appearance-none rounded-full border border-neutral-700 bg-neutral-900 py-1.5 pl-3 pr-8 text-sm outline-none focus:border-neutral-500 disabled:opacity-50"
      >
        {COUNTRIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name}
          </option>
        ))}
      </select>
      {/* Flecha propia, ubicada un poco hacia adentro (no pegada al borde). */}
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="currentColor"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
      >
        <path
          fillRule="evenodd"
          d="M5.22 7.22a.75.75 0 011.06 0L10 10.94l3.72-3.72a.75.75 0 111.06 1.06l-4.25 4.25a.75.75 0 01-1.06 0L5.22 8.28a.75.75 0 010-1.06z"
          clipRule="evenodd"
        />
      </svg>
    </div>
  );
}
