import Image from "next/image";
import Link from "next/link";
import { imageUrl } from "@/lib/tmdb";
import type { MediaItem } from "@/types/tmdb";

export function Hero({ item }: { item: MediaItem }) {
  const backdrop = imageUrl(item.backdropPath ?? item.posterPath, "w1280");
  const year = item.releaseDate?.slice(0, 4) ?? "";
  const rating = item.voteAverage > 0 ? item.voteAverage.toFixed(1) : null;

  return (
    <section className="relative h-[70vh] min-h-[380px] w-full overflow-hidden">
      {backdrop && (
        <Image
          src={backdrop}
          alt={item.title}
          fill
          priority
          sizes="100vw"
          className="object-cover object-top"
        />
      )}

      {/* Degradados: oscurece abajo e izquierda para legibilidad del texto. */}
      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/30 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/90 via-neutral-950/10 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-6xl space-y-4 px-4 pb-10 sm:px-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide">
          <span className="rounded bg-red-600 px-2 py-0.5">Tendencia</span>
          <span className="rounded bg-white/15 px-2 py-0.5 backdrop-blur">
            {item.mediaType === "tv" ? "Serie" : "Película"}
          </span>
          {year && <span className="text-neutral-300">{year}</span>}
          {rating && <span className="text-yellow-400">★ {rating}</span>}
        </div>

        <h1 className="max-w-2xl text-4xl font-extrabold leading-tight drop-shadow-lg sm:text-6xl">
          {item.title}
        </h1>

        <p className="line-clamp-3 max-w-xl text-sm text-neutral-200 sm:text-base">
          {item.overview}
        </p>

        <Link
          href={`/${item.mediaType}/${item.id}`}
          className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black transition hover:bg-neutral-200"
        >
          ▶ Ver dónde verla
        </Link>
      </div>
    </section>
  );
}
