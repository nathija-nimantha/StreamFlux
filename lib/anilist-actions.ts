// AniList data access (public GraphQL API, no key required).
// Works from both server and client components. Adult titles are always excluded.

const ANILIST_URL = "https://graphql.anilist.co"

export interface AniListMedia {
  id: number
  title: { romaji?: string | null; english?: string | null; native?: string | null }
  coverImage?: { large?: string | null; extraLarge?: string | null } | null
  bannerImage?: string | null
  description?: string | null
  averageScore?: number | null
  meanScore?: number | null
  popularity?: number | null
  favourites?: number | null
  seasonYear?: number | null
  startDate?: { year?: number | null } | null
  episodes?: number | null
  format?: string | null
  status?: string | null
  genres?: string[] | null
  synonyms?: string[] | null
  /** Set only on TMDB-only anime (those AniList doesn't have); see lib/anime-ref.ts. */
  tmdb?: { kind: "tv" | "movie"; id: number } | null
}

export interface AniListMediaDetails extends AniListMedia {
  trailer?: { id: string; site: string } | null
  studios?: { edges: { node: { id: number; name: string } }[] } | null
  characters?: {
    edges: { role: string; node: { id: number; name?: { full?: string | null }; image?: { large?: string | null } } }[]
  } | null
  recommendations?: {
    edges: {
      node: {
        mediaRecommendation: {
          id: number
          title?: { romaji?: string | null; english?: string | null }
          coverImage?: { large?: string | null }
        } | null
      }
    }[]
  } | null
}

const MEDIA_FIELDS = `
  id
  title { romaji english native }
  coverImage { large extraLarge }
  bannerImage
  description(asHtml: false)
  averageScore
  meanScore
  popularity
  favourites
  seasonYear
  startDate { year }
  episodes
  format
  status
  genres
  synonyms
`

async function anilistQuery<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const res = await fetch(ANILIST_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 3600 },
  })
  const json = await res.json().catch(() => null)
  if (!res.ok || !json || json.errors) {
    const status = json?.errors?.[0]?.status ?? res.status
    const err = new Error(`AniList request failed (${status})`) as Error & { status?: number }
    err.status = status
    throw err
  }
  return json.data as T
}

function clampPerPage(perPage: number) {
  return Math.min(Math.max(Math.trunc(perPage) || 1, 1), 50)
}

async function getAnimePage(sort: string, page: number, perPage: number): Promise<AniListMedia[]> {
  const query = `
    query ($page: Int, $perPage: Int, $sort: [MediaSort]) {
      Page(page: $page, perPage: $perPage) {
        media(type: ANIME, sort: $sort, isAdult: false) { ${MEDIA_FIELDS} }
      }
    }`
  const data = await anilistQuery<{ Page: { media: AniListMedia[] } }>(query, {
    page: Math.max(Math.trunc(page) || 1, 1),
    perPage: clampPerPage(perPage),
    sort: [sort],
  })
  return data.Page?.media ?? []
}

export function getTrendingAnime(page = 1, perPage = 20) {
  return getAnimePage("TRENDING_DESC", page, perPage)
}

export function getPopularAnime(page = 1, perPage = 20) {
  return getAnimePage("POPULARITY_DESC", page, perPage)
}

export function getTopRatedAnime(page = 1, perPage = 20) {
  return getAnimePage("SCORE_DESC", page, perPage)
}

export async function searchAnimeMedia(search: string, perPage = 10): Promise<AniListMedia[]> {
  const q = search.trim().slice(0, 100)
  if (!q) return []
  const query = `
    query ($search: String, $perPage: Int) {
      Page(page: 1, perPage: $perPage) {
        media(type: ANIME, search: $search, isAdult: false, sort: [SEARCH_MATCH]) { ${MEDIA_FIELDS} }
      }
    }`
  const data = await anilistQuery<{ Page: { media: AniListMedia[] } }>(query, { search: q, perPage: clampPerPage(perPage) })
  return data.Page?.media ?? []
}

export async function getAnimeDetails(id: number): Promise<AniListMediaDetails | null> {
  if (!Number.isSafeInteger(id) || id <= 0) return null
  const query = `
    query ($id: Int) {
      Media(id: $id, type: ANIME, isAdult: false) {
        ${MEDIA_FIELDS}
        trailer { id site }
        studios(isMain: true) { edges { node { id name } } }
        characters(sort: [ROLE, RELEVANCE], perPage: 12) {
          edges { role node { id name { full } image { large } } }
        }
        recommendations(sort: [RATING_DESC], perPage: 8) {
          edges { node { mediaRecommendation { id title { romaji english } coverImage { large } } } }
        }
      }
    }`
  try {
    const data = await anilistQuery<{ Media: AniListMediaDetails | null }>(query, { id })
    return data.Media ?? null
  } catch (err) {
    if ((err as { status?: number }).status === 404) return null
    throw err
  }
}
