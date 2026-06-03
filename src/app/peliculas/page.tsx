import {
  getMoviesByGenre,
  getPopularMovies,
  getTopRatedMovies,
} from "@/lib/tmdb";
import { MediaRow } from "@/components/MediaRow";

const GENRE = {
  action: 28,
  comedy: 35,
  horror: 27,
  sciFi: 878,
  animation: 16,
  romance: 10749,
  thriller: 53,
} as const;

export const metadata = { title: "Películas — What2Stream" };

export default async function MoviesPage() {
  const [popular, topRated, action, comedy, horror, sciFi, animation, romance] =
    await Promise.all([
      getPopularMovies(),
      getTopRatedMovies(),
      getMoviesByGenre(GENRE.action),
      getMoviesByGenre(GENRE.comedy),
      getMoviesByGenre(GENRE.horror),
      getMoviesByGenre(GENRE.sciFi),
      getMoviesByGenre(GENRE.animation),
      getMoviesByGenre(GENRE.romance),
    ]);

  return (
    <div className="pb-8 pt-4">
      <h1 className="px-4 text-2xl font-extrabold sm:px-6">Películas</h1>
      <MediaRow title="Populares" items={popular} />
      <MediaRow title="Mejor valoradas" items={topRated} />
      <MediaRow title="Acción" items={action} />
      <MediaRow title="Comedia" items={comedy} />
      <MediaRow title="Terror" items={horror} />
      <MediaRow title="Ciencia ficción" items={sciFi} />
      <MediaRow title="Animación" items={animation} />
      <MediaRow title="Romance" items={romance} />
    </div>
  );
}
