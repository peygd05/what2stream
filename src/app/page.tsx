import Link from "next/link";
import {
  discoverByProviders,
  getMoviesByGenre,
  getPopularMovies,
  getPopularTv,
  getTopRatedMovies,
  getTrending,
  getTvByGenre,
} from "@/lib/tmdb";
import { getSelectedCountry } from "@/lib/country";
import { getOnlyMyApps } from "@/lib/filters";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/user";
import { Hero } from "@/components/Hero";
import { MediaRow } from "@/components/MediaRow";
import { MyAppsToggle } from "@/components/MyAppsToggle";

// IDs de género de TMDB.
const GENRE = {
  action: 28,
  comedy: 35,
  horror: 27,
  sciFi: 878,
  animation: 16,
  romance: 10749,
  tvDrama: 18,
} as const;

export default async function Home() {
  const [country, onlyMyApps, user] = await Promise.all([
    getSelectedCountry(),
    getOnlyMyApps(),
    getCurrentUser(),
  ]);

  let providerIds: number[] = [];
  if (user) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("user_subscriptions")
      .select("provider_id")
      .eq("user_id", user.id);
    providerIds = (data ?? []).map((r) => r.provider_id as number);
  }
  const hasSubs = providerIds.length > 0;
  const showFiltered = onlyMyApps && hasSubs;

  // Barra de control del filtro (común a ambos modos).
  const pillLink =
    "inline-flex items-center gap-2 rounded-full border border-neutral-600 px-4 py-1.5 text-sm font-semibold text-neutral-200 transition hover:border-red-500 hover:bg-neutral-900 hover:text-white";

  const controlBar = (
    <div className="flex flex-wrap items-center gap-3 px-4 sm:px-6">
      {user ? (
        hasSubs ? (
          <MyAppsToggle active={onlyMyApps} />
        ) : (
          <Link href="/mis-suscripciones" className={pillLink}>
            Elige tus suscripciones para filtrar
          </Link>
        )
      ) : (
        <Link href="/login" className={pillLink}>
          Inicia sesión para ver solo tus apps
        </Link>
      )}
    </div>
  );

  // --- Modo filtrado: solo lo disponible en las apps del usuario ---
  if (showFiltered) {
    const [movies, series, action, comedy, sciFi, dramaTv] = await Promise.all([
      discoverByProviders("movie", country, providerIds),
      discoverByProviders("tv", country, providerIds),
      discoverByProviders("movie", country, providerIds, { genreId: GENRE.action }),
      discoverByProviders("movie", country, providerIds, { genreId: GENRE.comedy }),
      discoverByProviders("movie", country, providerIds, { genreId: GENRE.sciFi }),
      discoverByProviders("tv", country, providerIds, { genreId: GENRE.tvDrama }),
    ]);

    const empty = movies.length === 0 && series.length === 0;

    return (
      <div className="space-y-2 pb-8 pt-4">
        {controlBar}
        <h1 className="px-4 pt-2 text-2xl font-extrabold sm:px-6">
          Solo lo que puedes ver
        </h1>
        {empty ? (
          <p className="px-4 text-neutral-400 sm:px-6">
            No encontramos títulos en tus servicios para este país. Prueba con
            otro país o agrega más suscripciones.
          </p>
        ) : (
          <>
            <MediaRow title="Películas en tus apps" items={movies} />
            <MediaRow title="Series en tus apps" items={series} />
            <MediaRow title="Acción" items={action} />
            <MediaRow title="Comedia" items={comedy} />
            <MediaRow title="Ciencia ficción" items={sciFi} />
            <MediaRow title="Series de drama" items={dramaTv} />
          </>
        )}
      </div>
    );
  }

  // --- Modo normal ---
  const [
    trending,
    popularMovies,
    popularTv,
    topRated,
    action,
    comedy,
    horror,
    sciFi,
    animation,
    romance,
    dramaSeries,
  ] = await Promise.all([
    getTrending(),
    getPopularMovies(),
    getPopularTv(),
    getTopRatedMovies(),
    getMoviesByGenre(GENRE.action),
    getMoviesByGenre(GENRE.comedy),
    getMoviesByGenre(GENRE.horror),
    getMoviesByGenre(GENRE.sciFi),
    getMoviesByGenre(GENRE.animation),
    getMoviesByGenre(GENRE.romance),
    getTvByGenre(GENRE.tvDrama),
  ]);

  const hero = trending[0];

  return (
    <div className="pb-8">
      {hero && <Hero item={hero} />}

      <div className="relative z-10 -mt-6 space-y-2">
        {controlBar}
        <MediaRow title="Tendencias de la semana" items={trending} />
        <MediaRow title="Películas populares" items={popularMovies} />
        <MediaRow title="Series populares" items={popularTv} />
        <MediaRow title="Mejor valoradas" items={topRated} />
        <MediaRow title="Acción" items={action} />
        <MediaRow title="Comedia" items={comedy} />
        <MediaRow title="Terror" items={horror} />
        <MediaRow title="Ciencia ficción" items={sciFi} />
        <MediaRow title="Animación" items={animation} />
        <MediaRow title="Romance" items={romance} />
        <MediaRow title="Series de drama" items={dramaSeries} />
      </div>
    </div>
  );
}
