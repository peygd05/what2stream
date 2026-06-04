"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

type Suggestion = {
  title: string;
  subtitle: string;
  posterUrl: string | null;
  href: string;
};

export function SearchBar() {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const boxRef = useRef<HTMLDivElement>(null);

  // Trae sugerencias (con debounce) cuando el desplegable está abierto.
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const delay = query.trim() ? 250 : 0;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query.trim())}`,
          { signal: controller.signal },
        );
        if (res.ok) setItems(await res.json());
      } catch {
        // abortado o error de red → ignoramos
      } finally {
        setLoading(false);
      }
    }, delay);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  // Cerrar al hacer click fuera.
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  function seeAll() {
    const q = query.trim();
    if (!q) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  function goTo(href: string) {
    setOpen(false);
    setQuery("");
    router.push(href);
  }

  const hasQuery = query.trim().length > 0;

  return (
    <div
      ref={boxRef}
      className="relative order-last w-full sm:order-none sm:ml-auto sm:max-w-md"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          seeAll();
        }}
      >
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          placeholder="Buscar películas y series…"
          autoComplete="off"
          className="w-full rounded-full border border-neutral-700 bg-neutral-900 px-4 py-1.5 text-sm outline-none placeholder:text-neutral-500 focus:border-neutral-500"
        />
      </form>

      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900 shadow-xl">
          {!hasQuery && items.length > 0 && (
            <p className="px-3 pt-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Tendencias
            </p>
          )}

          {loading && items.length === 0 ? (
            <p className="px-3 py-3 text-sm text-neutral-500">Buscando…</p>
          ) : items.length === 0 && hasQuery ? (
            <p className="px-3 py-3 text-sm text-neutral-500">Sin resultados.</p>
          ) : (
            <ul className="max-h-[60vh] overflow-y-auto py-1">
              {items.map((item, i) => (
                <li key={`${item.href}-${i}`}>
                  <button
                    type="button"
                    onClick={() => goTo(item.href)}
                    className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-neutral-800"
                  >
                    <div className="relative h-[54px] w-9 shrink-0 overflow-hidden rounded bg-neutral-800">
                      {item.posterUrl && (
                        <Image
                          src={item.posterUrl}
                          alt={item.title}
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm text-neutral-100">
                        {item.title}
                      </p>
                      <p className="text-xs text-neutral-500">{item.subtitle}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {hasQuery && items.length > 0 && (
            <button
              type="button"
              onClick={seeAll}
              className="block w-full border-t border-neutral-800 px-3 py-2 text-left text-xs text-neutral-400 hover:bg-neutral-800 hover:text-white"
            >
              Ver todos los resultados de “{query.trim()}”
            </button>
          )}
        </div>
      )}
    </div>
  );
}
