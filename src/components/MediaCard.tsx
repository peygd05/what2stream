import Image from "next/image";
import Link from "next/link";
import { imageUrl } from "@/lib/tmdb";
import type { MediaItem } from "@/types/tmdb";

export function MediaCard({ item }: { item: MediaItem }) {
  const poster = imageUrl(item.posterPath, "w342");
  const year = item.releaseDate?.slice(0, 4) ?? "";

  return (
    <Link href={`/${item.mediaType}/${item.id}`} className="group block w-full">
      <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-neutral-800 ring-1 ring-white/10 transition group-hover:ring-2 group-hover:ring-red-600">
        {poster ? (
          <Image
            src={poster}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 45vw, 160px"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-2 text-center text-xs text-neutral-500">
            {item.title}
          </div>
        )}
        <span className="absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-neutral-200">
          {item.mediaType === "tv" ? "Serie" : "Película"}
        </span>
      </div>
      <p className="mt-2 line-clamp-1 text-sm font-medium text-neutral-200">
        {item.title}
      </p>
      <p className="text-xs text-neutral-500">
        {year}
        {item.voteAverage > 0 && ` · ★ ${item.voteAverage.toFixed(1)}`}
      </p>
    </Link>
  );
}
