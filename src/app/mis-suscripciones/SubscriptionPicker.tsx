"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { toggleSubscription } from "./actions";

type Item = { id: number; name: string; logoUrl: string | null };

export function SubscriptionPicker({
  providers,
  ownedInit,
}: {
  providers: Item[];
  ownedInit: number[];
}) {
  const [owned, setOwned] = useState<Set<number>>(() => new Set(ownedInit));
  const [, startTransition] = useTransition();

  function toggle(item: Item) {
    const was = owned.has(item.id);
    // Actualización optimista de la UI.
    setOwned((prev) => {
      const next = new Set(prev);
      if (was) next.delete(item.id);
      else next.add(item.id);
      return next;
    });
    startTransition(() => {
      void toggleSubscription(item.id, item.name, was);
    });
  }

  return (
    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {providers.map((item) => {
        const isOwned = owned.has(item.id);
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => toggle(item)}
            aria-pressed={isOwned}
            className={`flex items-center gap-2 rounded-xl border p-3 text-left transition ${
              isOwned
                ? "border-green-500 bg-green-500/10"
                : "border-neutral-700 bg-neutral-900 hover:border-neutral-500"
            }`}
          >
            {item.logoUrl && (
              <Image
                src={item.logoUrl}
                alt={item.name}
                width={36}
                height={36}
                className="rounded"
              />
            )}
            <span className="flex-1 text-sm">{item.name}</span>
            <span
              className={`text-sm font-bold ${
                isOwned ? "text-green-400" : "text-neutral-600"
              }`}
            >
              {isOwned ? "✓" : "+"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
