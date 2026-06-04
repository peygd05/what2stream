# Goal

**What2Stream** — app web tipo Netflix para descubrir películas y series y ver
**en qué plataforma de streaming** están disponibles **según el país del
usuario** (no reproduce contenido). Cada usuario tiene cuenta, marca a qué
servicios está suscripto, y la app resalta dónde ya puede ver cada título.
Debe estar **online y compartible**.

## Current state

- **EN PRODUCCIÓN y funcionando:** https://what2stream.vercel.app
  - Vercel (plan Hobby/free), **auto-deploy** desde GitHub `peygd05/what2stream`
    en cada push a `main`. Último commit desplegado: `e324a83`.
- **Stack:** Next.js 16 (App Router) + TypeScript + Tailwind 4 · Supabase
  (Postgres + Auth) · TMDB API (catálogo + "dónde verlo") · OMDb (nota real de
  IMDb) · API de sugerencias de IMDb (autocompletado del buscador).
- **Dev local:** `corepack pnpm@latest -C "C:\Users\peygd\donde-verlo" dev`
  (¡OJO! npm está roto en esta máquina → usar siempre `corepack pnpm@latest`).
- **Funciona:** home (hero + carruseles por género), `/peliculas`, `/series`,
  buscador con autocompletado, `/search`, ficha de detalle (dónde verlo por país
  con enlaces directos a cada plataforma + nota IMDb + reparto que linkea a
  IMDb), selector de país (cookie), login email + Google, "Mis suscripciones",
  filtro "Solo mis apps".
- **Supabase:** tablas `profiles` + `user_subscriptions` + RLS + trigger
  `handle_new_user` aplicadas (región **us-west-2**). Google OAuth habilitado;
  URL Configuration con el dominio de Vercel (Site URL + Redirect URLs).
- **Variables de entorno** (en `.env.local` local y en Vercel prod):
  `TMDB_ACCESS_TOKEN`, `NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `OMDB_API_KEY`.

### Files in flight

- **Working tree limpio** — todo commiteado y pusheado (`e324a83`). Nada
  pendiente sin subir.
- Áreas activas (las últimas tocadas, por si se retoma el buscador):
  - `src/app/api/search/route.ts` — autocompletado: IMDb (prefijo) + TMDB
    (cantidad), resuelve IMDb→TMDB y deduplica por id de TMDB.
  - `src/components/SearchBar.tsx` — desplegable del buscador (client).
  - `src/app/t/[imdbId]/page.tsx` — resuelve un IMDb id → ficha de TMDB.
  - `src/lib/tmdb.ts` — `searchMulti` (ranking log popularidad+votos),
    `findByImdbId`, `getRegionProviders`, `discoverByProviders`.

## Changed

(Lo hecho en esta sesión, lo más reciente primero)
- Buscador con **autocompletado**: IMDb por prefijo (letras contiguas, orden por
  popularidad) + relleno con TMDB; títulos en español + nota; tendencias al
  tocar la barra.
- Fix: tendencias del autocompletado salían **sin foto/descripción** (usaba la
  función equivocada).
- Fix: el **borde rojo** al pasar el mouse se cortaba arriba (el carrusel con
  `overflow-x-auto` recortaba) → `py-2` en la fila + ring outset.
- Botón "Solo mis apps" / "Iniciá sesión" como **píldora con borde**.
- **Despliegue:** git init + GitHub + Vercel (env vars cargadas en Vercel,
  Supabase URL config para Google).
- Antes del deploy: nota real de IMDb (OMDb), reparto→IMDb, enlaces directos a
  plataformas, orden de suscripciones (populares primero), rename a What2Stream,
  páginas /peliculas y /series, filtro "Solo mis apps", dedup de getUser por
  request (perf).

## Failed attempts

- `npm` está **roto** (falta `emoji-regex`) → usar `corepack pnpm@latest`.
  `corepack enable` falla por permisos (Program Files) → invocar con `corepack
  pnpm@latest -C <dir>`.
- `--config.network-concurrency=4` da error ("got 4 (string)") → usar el flag
  nativo `--network-concurrency=4`.
- Conexión directa a Postgres `db.<ref>.supabase.co` **no resuelve** (proyecto
  solo-pooler) → usar `aws-1-us-west-2.pooler.supabase.com:5432`, user
  `postgres.<ref>` (la región us-west-2 hubo que adivinarla).
- "invalid api key" en prod: las vars `NEXT_PUBLIC_*` se **incrustan en build**;
  cambiarlas en Vercel exige **rebuild** (TMDB seguía andando porque su token se
  lee en runtime).
- Hover con ring **inset** → la imagen tapaba el borde (no se veía) → volver a
  ring outset + padding en el carrusel.
- Ordenar la búsqueda de TMDB por `popularity` cruda → ruidoso (Batman 1966
  primero) → mezcla **logarítmica** popularity + vote_count.
- **Búsqueda por prefijo corto:** TMDB busca por *palabra*, no por prefijo →
  "bat" no trae Batman, "barb" no trae Barbie (ambas son palabras: Barb Wire,
  etc.). IMDb mejora pero su top-8 a veces excluye el obvio (Barbie no está en
  "barb"). Índice propio por popularidad (top ~320) tampoco los contiene.
  Conclusión: funciona desde ~5 letras / palabra completa.

## Next step

- (Limitación conocida) Búsqueda **letra-por-letra real** sobre todo el catálogo
  ("barb"→Barbie al instante) → requeriría **índice de búsqueda propio** con
  miles de títulos (proyecto aparte; las APIs gratis no lo dan en vivo).
- **Menú móvil**: los links "Películas/Series" están `hidden sm:flex` (no se ven
  en celular) → agregar un menú para pantallas chicas.
- Hacer que la **página `/search` completa** use el mismo merge IMDb+TMDB (hoy
  solo TMDB) para que coincida con el desplegable.
- Renombrar `src/middleware.ts` → `proxy.ts` (aviso de deprecación de Next 16).
- (Opcional) Persistir el país en `profiles` (hoy solo cookie).
- (Seguridad) Rotar la contraseña de DB de Supabase y el PAT de GitHub que se
  compartieron por chat (el PAT es fine-grained, expira ~30 días).
