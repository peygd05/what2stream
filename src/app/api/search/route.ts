import { NextResponse } from "next/server";
import { findByImdbId, getTrending, imageUrl, searchMulti } from "@/lib/tmdb";
import type { MediaItem } from "@/types/tmdb";

type Suggestion = {
  title: string;
  subtitle: string;
  posterUrl: string | null;
  href: string;
};
type Item = Suggestion & { key: string };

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

function fromMediaItem(r: MediaItem): Item {
  return {
    title: r.title,
    subtitle: [
      r.mediaType === "tv" ? "Serie" : "Película",
      r.releaseDate ? r.releaseDate.slice(0, 4) : null,
      r.voteAverage ? `★ ${r.voteAverage.toFixed(1)}` : null,
    ]
      .filter(Boolean)
      .join(" · "),
    posterUrl: imageUrl(r.posterPath, "w92"),
    href: `/${r.mediaType}/${r.id}`,
    key: `${r.mediaType}:${r.id}`,
  };
}

// Mejores coincidencias por prefijo de IMDb (letras contiguas, orden por
// popularidad), ya resueltas a su id de TMDB para poder deduplicar y enlazar.
async function imdbPrefixHits(q: string): Promise<Item[]> {
  try {
    const first = q[0].toLowerCase();
    const res = await fetch(
      `https://v3.sg.media-imdb.com/suggestion/${encodeURIComponent(first)}/${encodeURIComponent(q)}.json`,
      { next: { revalidate: 3600 } },
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      d?: Array<{
        id: string;
        l: string;
        y?: number;
        qid?: string;
        rank?: number;
        i?: { imageUrl?: string };
      }>;
    };
    const titles = (data.d ?? [])
      .filter((x) => x.id?.startsWith("tt") && x.qid && IMDB_TITLE_TYPES.has(x.qid))
      .sort((a, b) => (a.rank ?? 1e9) - (b.rank ?? 1e9))
      .slice(0, 5);

    const resolved = await Promise.all(
      titles.map(async (x): Promise<Item | null> => {
        const found = await findByImdbId(x.id);
        if (!found) return null;
        return {
          title: x.l,
          subtitle: [
            found.mediaType === "tv" ? "Serie" : "Película",
            x.y ? String(x.y) : null,
          ]
            .filter(Boolean)
            .join(" · "),
          posterUrl: x.i?.imageUrl ?? null,
          href: `/${found.mediaType}/${found.id}`,
          key: `${found.mediaType}:${found.id}`,
        };
      }),
    );
    return resolved.filter((x): x is Item => x !== null);
  } catch {
    return [];
  }
}

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";

  // Sin texto → tendencias (al tocar la barra).
  if (!q) {
    const trending = await getTrending();
    return NextResponse.json(
      trending.slice(0, 8).map(fromMediaItem).map(toSuggestion),
    );
  }

  const [imdbHits, tmdbResults] = await Promise.all([
    imdbPrefixHits(q),
    searchMulti(q),
  ]);
  const tmdbItems = tmdbResults.map(fromMediaItem);
  const tmdbByKey = new Map(tmdbItems.map((it) => [it.key, it]));

  // Orden: primero los aciertos de prefijo de IMDb (que TMDB suele enterrar),
  // luego el resto de TMDB. Deduplicamos por id de TMDB y, cuando TMDB tiene
  // el título, usamos su versión (en español, con nota).
  const seen = new Set<string>();
  const merged: Suggestion[] = [];
  for (const it of [...imdbHits, ...tmdbItems]) {
    if (seen.has(it.key)) continue;
    seen.add(it.key);
    merged.push(toSuggestion(tmdbByKey.get(it.key) ?? it));
    if (merged.length >= 10) break;
  }
  return NextResponse.json(merged);
}

function toSuggestion(it: Item): Suggestion {
  return {
    title: it.title,
    subtitle: it.subtitle,
    posterUrl: it.posterUrl,
    href: it.href,
  };
}
