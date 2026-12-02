// The anime catalog: AniList first, plus TMDB anime that AniList doesn't have.
//
// Server only (it uses the TMDB key). Every list is built once, cached, and served from the cache,
// because AniList allows only ~30 requests a minute per IP and every title lookup counts.
//
// How a list is built:
//   1. Fetch the AniList list (the titles shown) and the matching TMDB anime list.
//   2. Drop TMDB titles whose title matches any AniList entry in that list.
//   3. For the few TMDB titles left, ask AniList by title (cached for a week per title).
//      Found on AniList: drop it, AniList's own ranking decides whether it appears.
//      Not on AniList: add it from TMDB. Lookup failed: drop it, never risk a duplicate.

import { unstable_cache } from "next/cache"
import {
  getPopularAnime,
  getTopRatedAnime,
  getTrendingAnime,
  searchAnimeMedia,
  type AniListMedia,
  type AniListMediaDetails,
} from "@/lib/anilist-actions"
import { anilistKeys, isTmdbAnime, sameAnime, titleIndex, tmdbKeys, type TmdbTitleFields } from "@/lib/anime-match"
import { encodeTmdbAnimeId, type TmdbAnimeKind } from "@/lib/anime-ref"
import { MOVIE_GENRES, TV_GENRES } from "@/lib/genres"
import { TmdbNotFoundError, tmdbServerFetch } from "@/lib/tmdb-actions"

export type AnimeListName = "trending" | "popular" | "top_rated"
export const ANIME_LISTS: readonly AnimeListName[] = ["trending", "popular", "top_rated"]

interface TmdbAnimeItem extends TmdbTitleFields {
  id: number
  kind: TmdbAnimeKind
  overview?: string | null
  poster_path?: string | null
  backdrop_path?: string | null
  vote_average?: number | null
  popularity?: number | null
  first_air_date?: string | null
  release_date?: string | null
}

const ANIME_KEYWORD = "210024" // TMDB keyword "anime"
const POOL_SIZE = 50 // AniList entries fetched for matching (more than are shown)
const LIST_LOOKUPS = 10 // most TMDB titles checked against AniList per list
const SEARCH_LOOKUPS = 3
const img = (path: string | null | undefined, size: string) => (path ? `https://image.tmdb.org/t/p/${size}${path}` : null)
const yearOf = (date: string | null | undefined) => (date && /^\d{4}/.test(date) ? Number(date.slice(0, 4)) : null)

/* ───────────── TMDB side ───────────── */

async function tmdbAnime(kind: TmdbAnimeKind, path: string, params: Record<string, string> = {}): Promise<TmdbAnimeItem[]> {
  const data = await tmdbServerFetch<{ results?: Omit<TmdbAnimeItem, "kind">[] }>(
    path,
    new URLSearchParams({ include_adult: "false", ...params }),
  )
  return (data.results ?? []).map((r) => ({ ...r, kind })).filter(isTmdbAnime)
}

const discover = (sort: string, minVotes: number): Record<string, string> => ({
  with_genres: "16",
  with_keywords: ANIME_KEYWORD,
  with_original_language: "ja",
  sort_by: sort,
  "vote_count.gte": String(minVotes),
})

async function tmdbCandidates(list: AnimeListName): Promise<TmdbAnimeItem[]> {
  const requests: Promise<TmdbAnimeItem[]>[] =
    list === "trending"
      ? [
          ...[1, 2, 3].map((page) => tmdbAnime("tv", "trending/tv/week", { page: String(page) })),
          ...[1, 2].map((page) => tmdbAnime("movie", "trending/movie/week", { page: String(page) })),
        ]
      : list === "popular"
        ? [tmdbAnime("tv", "discover/tv", discover("popularity.desc", 20)), tmdbAnime("movie", "discover/movie", discover("popularity.desc", 50))]
        : [tmdbAnime("tv", "discover/tv", discover("vote_average.desc", 300)), tmdbAnime("movie", "discover/movie", discover("vote_average.desc", 500))]
  const items = (await Promise.all(requests.map((r) => r.catch(() => [])))).flat()
  const by = list === "top_rated" ? "vote_average" : "popularity"
  return items.sort((a, b) => (b[by] ?? 0) - (a[by] ?? 0))
}

/** Converts a TMDB title into the AniList shape the anime UI renders. */
function fromTmdb(t: TmdbAnimeItem): AniListMedia {
  const year = yearOf(t.kind === "tv" ? t.first_air_date : t.release_date)
  const name = (t.kind === "tv" ? t.name : t.title) || ""
  const original = (t.kind === "tv" ? t.original_name : t.original_title) || ""
  const genreMap = t.kind === "tv" ? TV_GENRES : MOVIE_GENRES
  return {
    id: encodeTmdbAnimeId(t.kind, t.id),
    tmdb: { kind: t.kind, id: t.id },
    title: { english: name || original, romaji: null, native: original && original !== name ? original : null },
    coverImage: { large: img(t.poster_path, "w342"), extraLarge: img(t.poster_path, "w500") },
    bannerImage: img(t.backdrop_path, "w1280"),
    description: t.overview || null,
    averageScore: t.vote_average ? Math.round(t.vote_average * 10) : null,
    seasonYear: year,
    startDate: { year },
    format: t.kind === "movie" ? "MOVIE" : "TV",
    genres: (t.genre_ids ?? []).filter((g) => g !== 16).map((g) => genreMap[g]).filter(Boolean),
  }
}

/* ───────────── AniList lookups ───────────── */

/** Loose title match for lookups, e.g. "Frieren" vs "Frieren: Beyond Journey's End". */
function closeTitle(a: string, b: string) {
  const [short, long] = a.length <= b.length ? [a, b] : [b, a]
  return long.includes(short) && short.length / long.length >= 0.6
}

/**
 * Whether AniList has this title. Searches AniList by the original (usually Japanese) title,
 * then by the English one: the two spell things differently often enough (TMDB's
 * "ドラゴンボールゼット" is AniList's "ドラゴンボールZ") that one search misses real matches.
 * Cached for a week; failures throw and are not cached.
 */
const isOnAniList = unstable_cache(
  async (searches: string[], keys: string[], year: number | null): Promise<boolean> => {
    for (const search of searches) {
      const results = await searchAnimeMedia(search, 8)
      const found = results.some((r) => {
        const rKeys = anilistKeys(r)
        if (sameAnime(keys, rKeys)) return true
        const rYear = r.seasonYear ?? r.startDate?.year ?? null
        const sameEra = year == null || rYear == null || Math.abs(rYear - year) <= 1
        return sameEra && rKeys.some((k) => keys.some((q) => closeTitle(k, q)))
      })
      if (found) return true
    }
    return false
  },
  ["anime-on-anilist-v3"],
  { revalidate: 7 * 24 * 3600 },
)

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length)
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const i = next++
      out[i] = await fn(items[i])
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
  return out
}

/** TMDB titles that are confirmed missing from AniList, as anime items. */
async function tmdbOnly(pool: AniListMedia[], candidates: TmdbAnimeItem[], maxLookups: number): Promise<AniListMedia[]> {
  const index = titleIndex(pool)
  const seen = new Set<string>()
  const unmatched = candidates.filter((c) => {
    const keys = tmdbKeys(c)
    const id = `${c.kind}-${c.id}`
    if (!keys.length || seen.has(id) || sameAnime(keys, index) || keys.some((k) => seen.has(k))) return false
    seen.add(id)
    keys.forEach((k) => seen.add(k))
    return true
  })

  const checked = unmatched.slice(0, maxLookups)
  const onAniList = await mapLimit(checked, 3, (c) => {
    const searches = [...new Set([c.original_name, c.original_title, c.name, c.title].filter((t): t is string => !!t))]
    const year = yearOf(c.kind === "tv" ? c.first_air_date : c.release_date)
    return isOnAniList(searches, tmdbKeys(c), year).catch(() => null)
  })
  return checked.filter((_, i) => onAniList[i] === false).map(fromTmdb)
}

/* ───────────── Public API ───────────── */

const ANILIST_LISTS: Record<AnimeListName, (page: number, perPage: number) => Promise<AniListMedia[]>> = {
  trending: getTrendingAnime,
  popular: getPopularAnime,
  top_rated: getTopRatedAnime,
}

const buildList = unstable_cache(
  async (list: AnimeListName) => {
    const [pool, candidates] = await Promise.all([ANILIST_LISTS[list](1, POOL_SIZE), tmdbCandidates(list)])
    return { pool, extra: await tmdbOnly(pool, candidates, LIST_LOOKUPS) }
  },
  ["anime-list-v3"],
  { revalidate: 3600 },
)

/** An anime list: the top AniList entries, followed by TMDB anime AniList doesn't have. */
export async function getAnimeList(list: AnimeListName, limit = 20): Promise<AniListMedia[]> {
  const { pool, extra } = await buildList(list)
  return [...pool.slice(0, limit), ...extra]
}

const buildSearch = unstable_cache(
  async (q: string) => {
    const [pool, tv, movies] = await Promise.all([
      searchAnimeMedia(q, POOL_SIZE),
      tmdbAnime("tv", "search/tv", { query: q }).catch(() => []),
      tmdbAnime("movie", "search/movie", { query: q }).catch(() => []),
    ])
    return { pool, extra: await tmdbOnly(pool, [...tv, ...movies], SEARCH_LOOKUPS) }
  },
  ["anime-search-v3"],
  { revalidate: 3600 },
)

/** Anime search: AniList matches, followed by TMDB anime AniList doesn't have. */
export async function searchAnime(query: string, limit = 24): Promise<AniListMedia[]> {
  const q = query.trim().toLowerCase().slice(0, 100)
  if (!q) return []
  const { pool, extra } = await buildSearch(q)
  return [...pool.slice(0, limit), ...extra]
}

/* ───────────── TMDB-only detail page ───────────── */

interface TmdbDetails {
  id: number
  name?: string
  title?: string
  original_name?: string
  original_title?: string
  original_language?: string
  overview?: string
  poster_path?: string | null
  backdrop_path?: string | null
  vote_average?: number
  first_air_date?: string
  release_date?: string
  status?: string
  number_of_episodes?: number
  genres?: { id: number; name: string }[]
  production_companies?: { id: number; name: string }[]
  videos?: { results?: { key: string; site: string; type: string }[] }
  credits?: { cast?: { id: number; name: string; character?: string; profile_path?: string | null }[] }
}

const STATUS: Record<string, string> = {
  "Returning Series": "RELEASING",
  "In Production": "NOT_YET_RELEASED",
  Planned: "NOT_YET_RELEASED",
  "Post Production": "NOT_YET_RELEASED",
  Rumored: "NOT_YET_RELEASED",
  Ended: "FINISHED",
  Released: "FINISHED",
  Canceled: "CANCELLED",
}

export async function getTmdbAnimeDetails(kind: TmdbAnimeKind, id: number): Promise<AniListMediaDetails | null> {
  if (!Number.isSafeInteger(id) || id <= 0) return null
  let d: TmdbDetails
  try {
    d = await tmdbServerFetch<TmdbDetails>(`${kind}/${id}`, new URLSearchParams({ append_to_response: "videos,credits" }))
  } catch (err) {
    if (err instanceof TmdbNotFoundError) return null
    throw err
  }
  const genreIds = (d.genres ?? []).map((g) => g.id)
  if (!isTmdbAnime({ original_language: d.original_language, genre_ids: genreIds })) return null

  const base = fromTmdb({ ...d, kind, genre_ids: genreIds })
  const videos = (d.videos?.results ?? []).filter((v) => v.site === "YouTube")
  const trailer = videos.find((v) => v.type === "Trailer") ?? videos.find((v) => v.type === "Teaser")
  return {
    ...base,
    coverImage: { large: img(d.poster_path, "w500"), extraLarge: img(d.poster_path, "w780") },
    genres: (d.genres ?? []).filter((g) => g.id !== 16).map((g) => g.name),
    meanScore: base.averageScore,
    episodes: kind === "tv" ? (d.number_of_episodes ?? null) : null,
    status: d.status ? (STATUS[d.status] ?? d.status.toUpperCase().replace(/\s+/g, "_")) : null,
    trailer: trailer ? { id: trailer.key, site: "youtube" } : null,
    studios: { edges: (d.production_companies ?? []).slice(0, 3).map((c) => ({ node: { id: c.id, name: c.name } })) },
    characters: {
      edges: (d.credits?.cast ?? []).slice(0, 12).map((c) => ({
        role: c.name, // the voice actor, shown under the character's name
        node: { id: c.id, name: { full: c.character || c.name }, image: { large: img(c.profile_path, "w185") } },
      })),
    },
    recommendations: null,
  }
}
