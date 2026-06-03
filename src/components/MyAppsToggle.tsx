"use client";

import { useTransition } from "react";
import { setOnlyMyApps } from "@/lib/actions";

export function MyAppsToggle({ active }: { active: boolean }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      aria-pressed={active}
      onClick={() => startTransition(() => setOnlyMyApps(!active))}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold transition disabled:opacity-50 ${
        active
          ? "border-green-500 bg-green-500/15 text-green-300"
          : "border-neutral-700 bg-neutral-900 text-neutral-300 hover:border-neutral-500"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${active ? "bg-green-400" : "bg-neutral-600"}`}
      />
      Solo mis apps
    </button>
  );
}
