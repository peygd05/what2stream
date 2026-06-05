"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

// Menú para pantallas chicas: en celular los links "Películas/Series" del
// header están ocultos (hidden sm:flex), así que aquí los exponemos detrás de
// un botón de hamburguesa.
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Cerrar al hacer click fuera.
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div ref={ref} className="relative shrink-0 sm:hidden">
      <button
        type="button"
        aria-label="Menú"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-700 text-neutral-300 hover:border-neutral-500"
      >
        <svg
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
          className="h-5 w-5"
        >
          <path
            fillRule="evenodd"
            d="M3 5.75A.75.75 0 013.75 5h12.5a.75.75 0 010 1.5H3.75A.75.75 0 013 5.75zm0 4.25a.75.75 0 01.75-.75h12.5a.75.75 0 010 1.5H3.75A.75.75 0 013 10zm.75 3.5a.75.75 0 000 1.5h12.5a.75.75 0 000-1.5H3.75z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900 py-1 shadow-xl">
          <Link
            href="/peliculas"
            onClick={() => setOpen(false)}
            className="block px-4 py-2 text-sm text-neutral-200 hover:bg-neutral-800"
          >
            Películas
          </Link>
          <Link
            href="/series"
            onClick={() => setOpen(false)}
            className="block px-4 py-2 text-sm text-neutral-200 hover:bg-neutral-800"
          >
            Series
          </Link>
        </div>
      )}
    </div>
  );
}
