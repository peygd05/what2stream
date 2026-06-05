import Link from "next/link";
import { getSelectedCountry } from "@/lib/country";
import { getCurrentUser } from "@/lib/supabase/user";
import { signOut } from "@/app/login/actions";
import { CountrySelector } from "./CountrySelector";
import { MobileMenu } from "./MobileMenu";
import { SearchBar } from "./SearchBar";

export async function Header() {
  const country = await getSelectedCountry();
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-50 flex flex-wrap items-center gap-3 border-b border-neutral-800 bg-neutral-950/90 px-4 py-3 backdrop-blur sm:gap-4 sm:px-6">
      <MobileMenu />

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

      <SearchBar />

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
