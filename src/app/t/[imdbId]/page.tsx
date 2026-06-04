import { notFound, redirect } from "next/navigation";
import { findByImdbId } from "@/lib/tmdb";

// Resuelve un IMDb ID (de las sugerencias del buscador) al título en TMDB
// y redirige a su ficha.
export default async function ResolveImdbPage({
  params,
}: {
  params: Promise<{ imdbId: string }>;
}) {
  const { imdbId } = await params;
  if (!imdbId.startsWith("tt")) notFound();

  const found = await findByImdbId(imdbId);
  if (!found) notFound();

  redirect(`/${found.mediaType}/${found.id}`);
}
