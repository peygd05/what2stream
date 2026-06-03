import { notFound } from "next/navigation";
import Image from "next/image";
import {
  getMovieDetails,
  getTvDetails,
  getWatchProviders,
  imageUrl,
  normalizeMovie,
  normalizeTv,
  topCast,
} from "@/lib/tmdb";
import { getSelectedCountry } from "@/lib/country";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/user";
import { getImdbRating } from "@/lib/omdb";
import { WhereToWatch } from "@/components/WhereToWatch";
import { MediaRow } from "@/components/MediaRow";
import type { MediaItem, MediaType, MovieDetails, TvDetails } from "@/types/tmdb";

function ImdbBadge() {
  return (
    <span className="rounded bg-[#f5c518] px-1 text-[10px] font-extrabold leading-tight text-black">
      IMDb
    </span>
  );
}

export default async function DetailPage({
  params,
}: {
  params: Promise<{ mediaType: string; id: string }>;
}) {
  const { mediaType, id } = await params;
  if (mediaType !== "movie" && mediaType !== "tv") notFound();

  const numericId = Number(id);
  if (!Number.isFinite(numericId)) notFound();

  const type = mediaType as MediaType;
  const isMovie = type === "movie";

  const supabase = await createClient();

  const [details, providersResponse, country, user] = await Promise.all([
    isMovie ? getMovieDetails(numericId) : getTvDetails(numericId),
    getWatchProviders(type, numericId),
    getSelectedCountry(),
    getCurrentUser(),
  ]);

  const movie = details as MovieDetails;
  const tv = details as TvDetails;

  const title = (isMovie ? movie.title : tv.name) ?? "Sin título";
  const overview = (isMovie ? movie.overview : tv.overview) ?? "";
  const date = isMovie ? movie.release_date : tv.first_air_date;
  const year = date ? date.slice(0, 4) : "";
  const backdrop = imageUrl(details.backdrop_path, "w780");
  const poster = imageUrl(details.poster_path, "w342");
  const genres = details.genres?.map((g) => g.name) ?? [];
  const rating = details.vote_average ? details.vote_average.toFixed(1) : null;
  const cast = topCast(details.credits);
  const imdbId = movie.imdb_id ?? details.external_ids?.imdb_id ?? null;

  const meta: string[] = [];
  if (year) meta.push(year);
  if (isMovie && movie.runtime) meta.push(`${movie.runtime} min`);
  if (!isMovie && tv.number_of_seasons) {
    meta.push(
      `${tv.number_of_seasons} temporada${tv.number_of_seasons > 1 ? "s" : ""}`,
    );
  }

  const providers = providersResponse.results[country];

  // En paralelo: nota real de IMDb (OMDb) + suscripciones del usuario.
  const [imdbRating, subsRows] = await Promise.all([
    getImdbRating(imdbId),
    user && supabase
      ? supabase
          .from("user_subscriptions")
          .select("provider_id")
          .eq("user_id", user.id)
          .then((res) => res.data ?? [])
      : Promise.resolve([] as { provider_id: number }[]),
  ]);
  const userSubscriptions = subsRows.map((r) => r.provider_id as number);

  const similar: MediaItem[] = isMovie
    ? (movie.similar?.results ?? []).map(normalizeMovie)
    : (tv.similar?.results ?? []).map(normalizeTv);

  return (
    <article>
      {/* Cabecera con fondo difuminado */}
      <div className="relative overflow-hidden">
        {backdrop && (
          <div className="absolute inset-0">
            <Image
              src={backdrop}
              alt=""
              fill
              sizes="100vw"
              className="object-cover opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-neutral-950/40 to-neutral-950" />
          </div>
        )}

        <div className="relative mx-auto flex max-w-5xl flex-col gap-6 px-4 pb-10 pt-8 sm:flex-row sm:px-6">
          {poster && (
            <Image
              src={poster}
              alt={title}
              width={208}
              height={312}
              className="w-40 shrink-0 self-center rounded-xl shadow-lg sm:self-start"
            />
          )}
          <div className="flex-1 space-y-3">
            <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-neutral-400">
              <span className="rounded bg-neutral-800 px-2 py-0.5 uppercase">
                {isMovie ? "Película" : "Serie"}
              </span>
              {meta.map((m) => (
                <span key={m}>{m}</span>
              ))}
              {imdbId && imdbRating ? (
                <a
                  href={`https://www.imdb.com/title/${imdbId}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Nota de IMDb"
                  className="inline-flex items-center gap-1.5 hover:underline"
                >
                  <ImdbBadge />
                  <span className="font-semibold text-yellow-400">
                    ★ {imdbRating}
                  </span>
                </a>
              ) : rating && imdbId ? (
                <a
                  href={`https://www.imdb.com/title/${imdbId}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:underline"
                >
                  <span className="text-yellow-400">★ {rating}</span>
                  <ImdbBadge />
                </a>
              ) : rating ? (
                <span className="text-yellow-400">★ {rating}</span>
              ) : null}
            </div>
            {genres.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {genres.map((g) => (
                  <span
                    key={g}
                    className="rounded-full border border-neutral-700 px-3 py-0.5 text-xs text-neutral-300"
                  >
                    {g}
                  </span>
                ))}
              </div>
            )}
            {details.tagline && (
              <p className="italic text-neutral-400">“{details.tagline}”</p>
            )}
            <p className="max-w-2xl text-sm leading-relaxed text-neutral-200">
              {overview || "Sin sinopsis disponible."}
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <WhereToWatch
          providers={providers}
          countryCode={country}
          title={title}
          userSubscriptions={userSubscriptions}
        />

        {cast.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 text-lg font-bold">Reparto</h2>
            <div className="scrollbar-hide flex gap-3 overflow-x-auto pb-2">
              {cast.map((c) => {
                const photo = imageUrl(c.profile_path, "w185");
                const href = `https://www.imdb.com/find/?q=${encodeURIComponent(c.name)}&s=nm`;
                return (
                  <a
                    key={c.id}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Ver a ${c.name} en IMDb`}
                    className="group w-24 shrink-0 text-center"
                  >
                    <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-neutral-800 ring-1 ring-transparent transition group-hover:ring-2 group-hover:ring-[#f5c518]">
                      {photo && (
                        <Image
                          src={photo}
                          alt={c.name}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs font-medium group-hover:text-[#f5c518]">
                      {c.name}
                    </p>
                    <p className="line-clamp-1 text-[11px] text-neutral-500">
                      {c.character}
                    </p>
                  </a>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {similar.length > 0 && (
        <div className="mx-auto max-w-5xl">
          <MediaRow title="Títulos similares" items={similar} />
        </div>
      )}
    </article>
  );
}
