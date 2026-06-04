// Tipos de la API de TMDB y tipos normalizados que usa la interfaz.

export type MediaType = "movie" | "tv";

export interface TmdbPaginated<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface TmdbMovie {
  id: number;
  title?: string;
  original_title?: string;
  overview?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  genre_ids?: number[];
  media_type?: MediaType;
}

export interface TmdbTv {
  id: number;
  name?: string;
  original_name?: string;
  overview?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date?: string;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  genre_ids?: number[];
  media_type?: MediaType;
}

export type MultiSearchResult = (TmdbMovie | TmdbTv) & {
  media_type: MediaType | "person";
};

/** Forma unificada que consume toda la UI (películas y series por igual). */
export interface MediaItem {
  id: number;
  mediaType: MediaType;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string | null;
  voteAverage: number;
}

export interface Genre {
  id: number;
  name: string;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface Credits {
  cast: CastMember[];
}

export interface ExternalIds {
  imdb_id?: string | null;
}

export interface MovieDetails extends TmdbMovie {
  genres: Genre[];
  runtime: number | null;
  tagline?: string;
  imdb_id?: string | null;
  credits?: Credits;
  similar?: TmdbPaginated<TmdbMovie>;
  external_ids?: ExternalIds;
}

export interface TvDetails extends TmdbTv {
  genres: Genre[];
  number_of_seasons: number;
  number_of_episodes: number;
  episode_run_time?: number[];
  tagline?: string;
  credits?: Credits;
  similar?: TmdbPaginated<TmdbTv>;
  external_ids?: ExternalIds;
}

export interface WatchProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string;
  display_priority: number;
}

/** Proveedores para un país concreto. */
export interface CountryWatchProviders {
  link?: string;
  flatrate?: WatchProvider[]; // incluido en suscripción
  free?: WatchProvider[]; // gratis
  ads?: WatchProvider[]; // gratis con anuncios
  rent?: WatchProvider[]; // alquiler
  buy?: WatchProvider[]; // compra
}

export interface WatchProvidersResponse {
  id: number;
  results: Record<string, CountryWatchProviders>;
}
