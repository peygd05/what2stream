// Nota real de IMDb vía OMDb (https://www.omdbapi.com).
// Requiere OMDB_API_KEY (gratis). Si no está, devuelve null y la app cae
// de forma elegante a la nota de TMDB.
export async function getImdbRating(
  imdbId: string | null | undefined,
): Promise<string | null> {
  if (!imdbId) return null;
  const key = process.env.OMDB_API_KEY;
  if (!key) return null;

  try {
    const res = await fetch(
      `https://www.omdbapi.com/?i=${imdbId}&apikey=${key}`,
      { next: { revalidate: 60 * 60 * 24 } }, // la nota cambia lento; cache 24h
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      Response?: string;
      imdbRating?: string;
    };
    if (data.Response === "False") return null;
    const rating = data.imdbRating;
    return rating && rating !== "N/A" ? rating : null;
  } catch {
    return null;
  }
}
