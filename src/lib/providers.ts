// Enlaces directos a cada plataforma de streaming.
// TMDB/JustWatch no ofrecen un deep link al título exacto dentro de cada
// servicio, así que abrimos la BÚSQUEDA del título dentro de la plataforma
// (caes directo en Netflix, Disney+, etc. con la peli buscada).
// La clave es el provider_id de TMDB.
const SEARCH_URL: Record<number, (q: string) => string> = {
  8: (q) => `https://www.netflix.com/search?q=${q}`, // Netflix
  337: (q) => `https://www.disneyplus.com/search?q=${q}`, // Disney+
  9: (q) => `https://www.primevideo.com/search/?phrase=${q}`, // Amazon Prime Video
  119: (q) => `https://www.primevideo.com/search/?phrase=${q}`, // Amazon Prime Video
  10: (q) => `https://www.amazon.com/s?k=${q}`, // Amazon Video
  1899: (q) => `https://play.max.com/search?q=${q}`, // Max
  384: (q) => `https://play.max.com/search?q=${q}`, // HBO Max
  531: (q) => `https://www.paramountplus.com/search/?query=${q}`, // Paramount+
  350: (q) => `https://tv.apple.com/search?term=${q}`, // Apple TV+
  2: (q) => `https://tv.apple.com/search?term=${q}`, // Apple TV
  15: (q) => `https://www.hulu.com/search?q=${q}`, // Hulu
  387: (q) => `https://www.peacocktv.com/search?q=${q}`, // Peacock
  283: (q) => `https://www.crunchyroll.com/search?q=${q}`, // Crunchyroll
  11: (q) => `https://mubi.com/search/films?query=${q}`, // MUBI
  307: (q) => `https://globoplay.globo.com/busca/?q=${q}`, // Globoplay
  167: (q) => `https://www.clarovideo.com/buscar?q=${q}`, // Claro video
};

/**
 * Devuelve un enlace de búsqueda del título dentro de la plataforma, o null
 * si no tenemos un mapeo para ese proveedor (en cuyo caso se usa el enlace
 * agregado de JustWatch como respaldo).
 */
export function providerSearchUrl(
  providerId: number,
  title: string,
): string | null {
  const make = SEARCH_URL[providerId];
  return make ? make(encodeURIComponent(title)) : null;
}
