// Búsqueda unificada de títulos: combina los aciertos por prefijo de IMDb
// (que TMDB suele enterrar) con la búsqueda de TMDB. La usan tanto el
// desplegable del buscador (/api/search) como la página /search, para que
// ambos muestren los mismos resultados en el mismo orden.

import { findMediaByImdbId, searchMulti } from "./tmdb";
import type { MediaItem } from "@/types/tmdb";

// Tipos de IMDb que son títulos (no personas ni videojuegos).
const IMDB_TITLE_TYPES = new Set([
  "movie",
  "tvSeries",
  "tvMiniSeries",
  "tvMovie",
  "tvSpecial",
  "video", // pelis directo-a-video (ej. las animadas de Barbie)
  "short",
]);

// Mejores coincidencias por prefijo de IMDb (letras contiguas, orden por
// popularidad), ya resueltas a su título de TMDB para enlazar y deduplicar.
async function imdbPrefixHits(q: string): Promise<MediaItem[]> {
  try {
    const first = q[0].toLowerCase();
    const res = await fetch(
      `https://v3.sg.media-imdb.com/suggestion/${encodeURIComponent(first)}/${encodeURIComponent(q)}.json`,
      { next: { revalidate: 3600 } },
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      d?: Array<{ id: string; qid?: string; rank?: number }>;
    };
    const titles = (data.d ?? [])
      .filter((x) => x.id?.startsWith("tt") && x.qid && IMDB_TITLE_TYPES.has(x.qid))
      .sort((a, b) => (a.rank ?? 1e9) - (b.rank ?? 1e9))
      .slice(0, 5);

    const resolved = await Promise.all(titles.map((x) => findMediaByImdbId(x.id)));
    return resolved.filter((x): x is MediaItem => x !== null);
  } catch {
    return [];
  }
}

const keyOf = (it: MediaItem) => `${it.mediaType}:${it.id}`;

/**
 * Resultados de búsqueda combinados y deduplicados: primero los aciertos por
 * prefijo de IMDb, luego los de TMDB (ordenados por popularidad). Cuando un
 * título aparece en ambos, usamos la versión de TMDB.
 */
export async function searchTitles(query: string): Promise<MediaItem[]> {
  const q = query.trim();
  if (!q) return [];

  const [imdbHits, tmdbResults] = await Promise.all([
    imdbPrefixHits(q),
    searchMulti(q),
  ]);
  const tmdbByKey = new Map(tmdbResults.map((it) => [keyOf(it), it]));

  const seen = new Set<string>();
  const merged: MediaItem[] = [];
  for (const it of [...imdbHits, ...tmdbResults]) {
    const key = keyOf(it);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(tmdbByKey.get(key) ?? it);
  }
  return merged;
}
