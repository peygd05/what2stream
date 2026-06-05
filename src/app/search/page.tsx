import { searchTitles } from "@/lib/search";
import { MediaCard } from "@/components/MediaCard";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";
  const results = query ? await searchTitles(query) : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold">
        {query ? `Resultados para “${query}”` : "Buscar"}
      </h1>

      {!query && (
        <p className="mt-4 text-neutral-400">
          Escribe en la barra de arriba para buscar películas y series.
        </p>
      )}

      {query && results.length === 0 && (
        <p className="mt-4 text-neutral-400">No se encontraron resultados.</p>
      )}

      {results.length > 0 && (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {results.map((item) => (
            <MediaCard key={`${item.mediaType}-${item.id}`} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
