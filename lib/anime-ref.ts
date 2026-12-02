// Anime come from AniList, plus TMDB titles that AniList doesn't have.
//
// AniList ids are positive. A TMDB-only anime gets a negative id so it can never collide with an
// AniList id in links, React keys or My List (Firestore stores favorites by integer id):
//   TMDB TV show 123    -> -123
//   TMDB movie 123      -> -(1_000_000_000 + 123)
// Its page lives at /anime/tv-123 or /anime/movie-123.

export type TmdbAnimeKind = "tv" | "movie"

const MOVIE_OFFSET = 1_000_000_000

export function encodeTmdbAnimeId(kind: TmdbAnimeKind, tmdbId: number): number {
  return -(kind === "movie" ? MOVIE_OFFSET + tmdbId : tmdbId)
}

export function decodeTmdbAnimeId(id: number): { kind: TmdbAnimeKind; id: number } | null {
  if (!Number.isSafeInteger(id) || id >= 0) return null
  const n = -id
  return n > MOVIE_OFFSET ? { kind: "movie", id: n - MOVIE_OFFSET } : { kind: "tv", id: n }
}

/** The /anime/[id] path segment for an anime id. */
export function animeSlug(id: number): string {
  const tmdb = decodeTmdbAnimeId(id)
  return tmdb ? `${tmdb.kind}-${tmdb.id}` : String(id)
}

export const animeHref = (id: number) => `/anime/${animeSlug(id)}`

export type AnimeRef = { source: "anilist"; id: number } | { source: "tmdb"; kind: TmdbAnimeKind; id: number }

/** Parses an /anime/[id] path segment: "21" (AniList) or "tv-123" / "movie-123" (TMDB). */
export function parseAnimeSlug(slug: string): AnimeRef | null {
  const anilist = /^(\d{1,9})$/.exec(slug)
  if (anilist) return { source: "anilist", id: Number(anilist[1]) }
  const tmdb = /^(tv|movie)-(\d{1,9})$/.exec(slug)
  if (tmdb) return { source: "tmdb", kind: tmdb[1] as TmdbAnimeKind, id: Number(tmdb[2]) }
  return null
}
