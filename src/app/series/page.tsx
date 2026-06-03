import { getPopularTv, getTvByGenre } from "@/lib/tmdb";
import { MediaRow } from "@/components/MediaRow";

// IDs de género de TMDB para SERIES (distintos a los de películas).
const TV_GENRE = {
  drama: 18,
  comedy: 35,
  crime: 80,
  sciFiFantasy: 10765,
  animation: 16,
  mystery: 9648,
  actionAdventure: 10759,
} as const;

export const metadata = { title: "Series — What2Stream" };

export default async function SeriesPage() {
  const [popular, drama, comedy, crime, sciFi, animation, mystery, actionAdv] =
    await Promise.all([
      getPopularTv(),
      getTvByGenre(TV_GENRE.drama),
      getTvByGenre(TV_GENRE.comedy),
      getTvByGenre(TV_GENRE.crime),
      getTvByGenre(TV_GENRE.sciFiFantasy),
      getTvByGenre(TV_GENRE.animation),
      getTvByGenre(TV_GENRE.mystery),
      getTvByGenre(TV_GENRE.actionAdventure),
    ]);

  return (
    <div className="pb-8 pt-4">
      <h1 className="px-4 text-2xl font-extrabold sm:px-6">Series</h1>
      <MediaRow title="Populares" items={popular} />
      <MediaRow title="Drama" items={drama} />
      <MediaRow title="Comedia" items={comedy} />
      <MediaRow title="Crimen" items={crime} />
      <MediaRow title="Ciencia ficción y fantasía" items={sciFi} />
      <MediaRow title="Animación" items={animation} />
      <MediaRow title="Misterio" items={mystery} />
      <MediaRow title="Acción y aventura" items={actionAdv} />
    </div>
  );
}
