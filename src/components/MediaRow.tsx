import { MediaCard } from "./MediaCard";
import type { MediaItem } from "@/types/tmdb";

export function MediaRow({
  title,
  items,
}: {
  title: string;
  items: MediaItem[];
}) {
  if (items.length === 0) return null;

  return (
    <section className="py-4">
      <h2 className="mb-3 px-4 text-lg font-bold text-neutral-100 sm:px-6">
        {title}
      </h2>
      <div className="scrollbar-hide flex gap-3 overflow-x-auto px-4 py-2 sm:px-6">
        {items.map((item) => (
          <div
            key={`${item.mediaType}-${item.id}`}
            className="w-[140px] shrink-0 sm:w-[160px]"
          >
            <MediaCard item={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
