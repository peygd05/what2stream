// Cliente de la API de TMDB. Se usa SOLO en el servidor (componentes de
// servidor / acciones), porque depende de TMDB_ACCESS_TOKEN, que es secreto.

import type {
  Credits,
  MediaItem,
  MediaType,
  MovieDetails,
  MultiSearchResult,
  TmdbMovie,
  TmdbPaginated,
  TmdbTv,
  TvDetails,
  WatchProvidersResponse,
} from "@/types/tmdb";

const TMDB_BASE = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p";

type PosterSize =
  | "w92"
  | "w154"
  | "w185"
  | "w342"
  | "w500"
  | "w780"
  | "w1280"
  | "original";

/** Construye la URL de una imagen de TMDB, o null si no hay ruta. */
export function imageUrl(
  path: string | null | undefined,
  size: PosterSize = "w342",
): string | null {
  if (!path) return null;
  return `${IMAGE_BASE}/${size}${path}`;
}

function getToken(): string {
  const token = process.env.TMDB_ACCESS_TOKEN;
  if (!token) {
    throw new Error("Falta TMDB_ACCESS_TOKEN en .env.local");
  }
  return token;
}

async function tmdb<T>(
  path: string,
  params: Record<string, string | number | undefined> = {},
  revalidateSeconds = 60 * 60,
): Promise<T> {
  const url = new URL(`${TMDB_BASE}${path}`);
  url.searchParams.set("language", "es-ES");
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${getToken()}`, accept: "application/json" },
    next: { revalidate: revalidateSeconds },
  });

  if (!res.ok) {
    throw new Error(`TMDB ${res.status} ${res.statusText} en ${path}`);
  }
  return (await res.json()) as T;
}

// ---- Normalización a MediaItem ----------------------------------------------

export function normalizeMovie(m: TmdbMovie): MediaItem {
  return {
    id: m.id,
    mediaType: "movie",
    title: m.title ?? m.original_title ?? "Sin título",
    overview: m.overview ?? "",
    posterPath: m.poster_path,
    backdropPath: m.backdrop_path,
    releaseDate: m.release_date || null,
    voteAverage: m.vote_average ?? 0,
  };
}

export function normalizeTv(t: TmdbTv): MediaItem {
  return {
    id: t.id,
    mediaType: "tv",
    title: t.name ?? t.original_name ?? "Sin título",
    overview: t.overview ?? "",
    posterPath: t.poster_path,
    backdropPath: t.backdrop_path,
    releaseDate: t.first_air_date || null,
    voteAverage: t.vote_average ?? 0,
  };
}

function normalizeMulti(r: MultiSearchResult): MediaItem | null {
  if (r.media_type === "movie") return normalizeMovie(r as TmdbMovie);
  if (r.media_type === "tv") return normalizeTv(r as TmdbTv);
  return null; // descartamos personas
}

// ---- Endpoints --------------------------------------------------------------

export async function getTrending(): Promise<MediaItem[]> {
  const data = await tmdb<TmdbPaginated<MultiSearchResult>>("/trending/all/week");
  return data.results
    .map(normalizeMulti)
    .filter((x): x is MediaItem => x !== null);
}

export async function getPopularMovies(): Promise<MediaItem[]> {
  const data = await tmdb<TmdbPaginated<TmdbMovie>>("/movie/popular");
  return data.results.map(normalizeMovie);
}

export async function getTopRatedMovies(): Promise<MediaItem[]> {
  const data = await tmdb<TmdbPaginated<TmdbMovie>>("/movie/top_rated");
  return data.results.map(normalizeMovie);
}

export async function getPopularTv(): Promise<MediaItem[]> {
  const data = await tmdb<TmdbPaginated<TmdbTv>>("/tv/popular");
  return data.results.map(normalizeTv);
}

export async function getMoviesByGenre(genreId: number): Promise<MediaItem[]> {
  const data = await tmdb<TmdbPaginated<TmdbMovie>>("/discover/movie", {
    with_genres: genreId,
    sort_by: "popularity.desc",
  });
  return data.results.map(normalizeMovie);
}

export async function getTvByGenre(genreId: number): Promise<MediaItem[]> {
  const data = await tmdb<TmdbPaginated<TmdbTv>>("/discover/tv", {
    with_genres: genreId,
    sort_by: "popularity.desc",
  });
  return data.results.map(normalizeTv);
}

/** Títulos disponibles (por suscripción) en una lista de proveedores y región. */
export async function discoverByProviders(
  mediaType: MediaType,
  region: string,
  providerIds: number[],
  opts: { genreId?: number; sortBy?: string } = {},
): Promise<MediaItem[]> {
  if (providerIds.length === 0) return [];
  const params = {
    watch_region: region,
    with_watch_providers: providerIds.join("|"), // "|" = cualquiera de ellos
    watch_monetization_types: "flatrate",
    sort_by: opts.sortBy ?? "popularity.desc",
    with_genres: opts.genreId,
  };
  if (mediaType === "movie") {
    const data = await tmdb<TmdbPaginated<TmdbMovie>>("/discover/movie", params);
    return data.results.map(normalizeMovie);
  }
  const data = await tmdb<TmdbPaginated<TmdbTv>>("/discover/tv", params);
  return data.results.map(normalizeTv);
}

export async function getMovieDetails(id: number): Promise<MovieDetails> {
  return tmdb<MovieDetails>(`/movie/${id}`, {
    append_to_response: "credits,similar,external_ids",
  });
}

export async function getTvDetails(id: number): Promise<TvDetails> {
  return tmdb<TvDetails>(`/tv/${id}`, {
    append_to_response: "credits,similar,external_ids",
  });
}

export async function getWatchProviders(
  mediaType: MediaType,
  id: number,
): Promise<WatchProvidersResponse> {
  return tmdb<WatchProvidersResponse>(`/${mediaType}/${id}/watch/providers`);
}

/** IMDb ID de una persona (actor/actriz), o null si no tiene. */
export async function getPersonImdbId(personId: number): Promise<string | null> {
  try {
    const data = await tmdb<{ imdb_id?: string | null }>(
      `/person/${personId}/external_ids`,
    );
    return data.imdb_id ?? null;
  } catch {
    return null;
  }
}

/** Resuelve un IMDb ID (tt…) al título completo en TMDB, ya normalizado. */
export async function findMediaByImdbId(
  imdbId: string,
): Promise<MediaItem | null> {
  try {
    // El endpoint /find ya devuelve el objeto completo del título (póster,
    // nota, etc.), así que normalizamos directo sin una segunda llamada.
    const data = await tmdb<{
      movie_results: TmdbMovie[];
      tv_results: TmdbTv[];
    }>(`/find/${imdbId}`, { external_source: "imdb_id" });
    if (data.movie_results?.[0]) return normalizeMovie(data.movie_results[0]);
    if (data.tv_results?.[0]) return normalizeTv(data.tv_results[0]);
    return null;
  } catch {
    return null;
  }
}

/** Resuelve un IMDb ID (tt…) a su tipo + id en TMDB (para abrir la ficha). */
export async function findByImdbId(
  imdbId: string,
): Promise<{ mediaType: MediaType; id: number } | null> {
  const item = await findMediaByImdbId(imdbId);
  return item ? { mediaType: item.mediaType, id: item.id } : null;
}

export interface RegionProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string;
  display_priority: number;
}

// Servicios principales que deben salir primero en "Mis suscripciones".
const PREFERRED_PROVIDERS: { id?: number; match: string[] }[] = [
  { id: 8, match: ["netflix"] },
  { id: 1899, match: ["max", "hbo"] },
  { id: 337, match: ["disney"] },
  { id: 119, match: ["prime video", "amazon prime"] },
  { id: 531, match: ["paramount"] },
  { match: ["movistar"] },
  { id: 350, match: ["apple tv"] },
  { id: 167, match: ["claro"] },
  { match: ["mercado"] },
];

function providerRank(p: RegionProvider): number {
  const name = p.provider_name.toLowerCase();
  // Las variantes "... Amazon Channel" / "... Apple TV Channel" son reventas
  // del mismo servicio; no las tratamos como apps principales.
  const isChannel = name.includes("channel") || name.includes("canal");
  const idx = PREFERRED_PROVIDERS.findIndex(
    (pref) =>
      pref.id === p.provider_id ||
      (!isChannel && pref.match.some((m) => name.includes(m))),
  );
  return idx === -1 ? PREFERRED_PROVIDERS.length + 1 : idx;
}

/** Lista de servicios de streaming disponibles en una región (pelis + series). */
export async function getRegionProviders(
  region: string,
): Promise<RegionProvider[]> {
  const [movie, tv] = await Promise.all([
    tmdb<{ results: RegionProvider[] }>("/watch/providers/movie", {
      watch_region: region,
    }),
    tmdb<{ results: RegionProvider[] }>("/watch/providers/tv", {
      watch_region: region,
    }),
  ]);

  const byId = new Map<number, RegionProvider>();
  for (const p of [...movie.results, ...tv.results]) {
    if (!byId.has(p.provider_id)) byId.set(p.provider_id, p);
  }
  return [...byId.values()].sort((a, b) => {
    const ra = providerRank(a);
    const rb = providerRank(b);
    if (ra !== rb) return ra - rb;
    return a.display_priority - b.display_priority;
  });
}

export async function searchMulti(query: string): Promise<MediaItem[]> {
  if (!query.trim()) return [];
  const data = await tmdb<TmdbPaginated<MultiSearchResult>>(
    "/search/multi",
    { query, include_adult: "false" },
    60, // los resultados de búsqueda se cachean poco
  );

  const candidates = data.results.filter(
    (r) => r.media_type === "movie" || r.media_type === "tv",
  );

  // TMDB ordena por coincidencia de texto, lo que sube títulos oscuros
  // (ej. "Bat Masterson", 15 votos). 1) Descartamos lo ultra-oscuro (casi sin
  // votos y poca popularidad), salvo que TODO el resultado lo sea (búsqueda de
  // nicho) → ahí mostramos todo para no quedar vacíos. 2) Reordenamos por una
  // mezcla de popularidad de HOY (popularity, recalculada a diario) y
  // popularidad GENERAL (vote_count = qué tan conocido es), priorizando la de
  // hoy (0.7 vs 0.3), normalizando cada métrica dentro del conjunto.
  const known = candidates.filter(
    (r) => (r.vote_count ?? 0) >= 50 || (r.popularity ?? 0) >= 30,
  );
  const pool = known.length > 0 ? known : candidates;

  // Escala logarítmica: la métrica "popularity" (de hoy) es volátil y tiene
  // picos enormes; el log evita que domine y la combina de forma estable con
  // los votos (popularidad general / qué tan conocido es). Resultado: las
  // famosas quedan arriba sin que un pico raro de hoy desordene todo.
  const logPop = (r: MultiSearchResult) => Math.log10((r.popularity ?? 0) + 1);
  const logVotes = (r: MultiSearchResult) => Math.log10((r.vote_count ?? 0) + 1);
  const maxLogPop = Math.max(1, ...pool.map(logPop));
  const maxLogVotes = Math.max(1, ...pool.map(logVotes));
  const score = (r: MultiSearchResult) =>
    0.45 * (logPop(r) / maxLogPop) + 0.55 * (logVotes(r) / maxLogVotes);

  return pool
    .sort((a, b) => score(b) - score(a))
    .map(normalizeMulti)
    .filter((x): x is MediaItem => x !== null);
}

/** Reparto a partir de los créditos (con tope para no saturar la UI). */
export function topCast(credits: Credits | undefined, limit = 10): Credits["cast"] {
  return credits?.cast?.slice(0, limit) ?? [];
}
