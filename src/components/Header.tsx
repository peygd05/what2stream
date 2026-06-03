import Link from "next/link";
import { getSelectedCountry } from "@/lib/country";
import { getCurrentUser } from "@/lib/supabase/user";
import { signOut } from "@/app/login/actions";
import { CountrySelector } from "./CountrySelector";

export async function Header() {
  const country = await getSelectedCountry();
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-50 flex flex-wrap items-center gap-3 border-b border-neutral-800 bg-neutral-950/90 px-4 py-3 backdrop-blur sm:gap-4 sm:px-6">
      <Link
        href="/"
        className="shrink-0 whitespace-nowrap text-lg font-extrabold tracking-tight"
      >
        What2<span className="text-red-600">Stream</span>
      </Link>

      <nav className="hidden items-center gap-4 text-sm text-neutral-300 sm:flex">
        <Link href="/peliculas" className="hover:text-white">
          Películas
        </Link>
        <Link href="/series" className="hover:text-white">
          Series
        </Link>
      </nav>

      <form
        action="/search"
        className="order-last w-full sm:order-none sm:ml-auto sm:max-w-md"
      >
        <input
          type="search"
          name="q"
          placeholder="Buscar películas y series…"
          className="w-full rounded-full border border-neutral-700 bg-neutral-900 px-4 py-1.5 text-sm outline-none placeholder:text-neutral-500 focus:border-neutral-500"
        />
      </form>

      <CountrySelector current={country} />

      {user ? (
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/mis-suscripciones"
            className="rounded-full border border-neutral-700 px-3 py-1.5 text-sm hover:border-neutral-500"
          >
            Mis suscripciones
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              title={user.email ?? undefined}
              className="rounded-full px-3 py-1.5 text-sm text-neutral-400 hover:text-white"
            >
              Salir
            </button>
          </form>
        </div>
      ) : (
        <Link
          href="/login"
          className="shrink-0 rounded-full bg-red-600 px-4 py-1.5 text-sm font-semibold hover:bg-red-500"
        >
          Entrar
        </Link>
      )}
    </header>
  );
}
