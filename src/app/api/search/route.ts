import { NextResponse } from "next/server";
import { getTrending, imageUrl } from "@/lib/tmdb";
import { searchTitles } from "@/lib/search";
import type { MediaItem } from "@/types/tmdb";

type Suggestion = {
  title: string;
  subtitle: string;
  posterUrl: string | null;
  href: string;
};

function toSuggestion(r: MediaItem): Suggestion {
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
  };
}

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";

  // Sin texto → tendencias (al tocar la barra).
  if (!q) {
    const trending = await getTrending();
    return NextResponse.json(trending.slice(0, 8).map(toSuggestion));
  }

  // Mismo merge IMDb + TMDB que usa la página /search.
  const results = await searchTitles(q);
  return NextResponse.json(results.slice(0, 10).map(toSuggestion));
}
