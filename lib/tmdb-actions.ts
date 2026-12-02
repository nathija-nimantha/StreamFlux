// TMDB data access, usable from both server and client components.
//
// Security: the TMDB key lives in the server-only env var TMDB_API_KEY (no NEXT_PUBLIC_ prefix),
// so it is never bundled into browser JavaScript. On the server we call TMDB directly; in the
// browser we go through our own /api/tmdb proxy, which validates the request and adds the key.

const TMDB_BASE_URL = "https://api.themoviedb.org/3"

export interface Movie {
  id: number
  title: string
  poster_path: string
  backdrop_path?: string
  vote_average: number
  release_date: string
  overview?: string
  popularity?: number
  genre_ids?: number[]
  original_title?: string
  original_language?: string
}

export interface MovieDetails extends Movie {
  genres?: { id: number; name: string }[]
  runtime?: number | null
  tagline?: string
  vote_count?: number
  adult?: boolean
  budget?: number
  revenue?: number
  status?: string
  original_language?: string
  production_companies?: { id: number; name: string; logo_path: string | null }[]
  videos?: { results: { key: string; site: string; type: string; name: string }[] }
  credits?: { cast: { id: number; name: string; character: string; profile_path: string | null }[] }
  similar?: { results: Movie[] }
}

interface PagedResponse<T> {
  page: number
  results: T[]
  total_pages: number
  total_results: number
}

type Params = Record<string, string | number | boolean | undefined>

export class TmdbNotFoundError extends Error {
  constructor() {
    super("TMDB resource not found")
  }
}

function toSearchParams(params: Params): URLSearchParams {
  const qs = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") qs.set(key, String(value))
  }
  return qs
}

/** Server-only: call TMDB with the secret key. Used directly on the server and by the /api/tmdb proxy. */
export async function tmdbServerFetch<T>(path: string, params: URLSearchParams): Promise<T> {
  const key = process.env.TMDB_API_KEY
  if (!key) throw new Error("TMDB_API_KEY is not configured")

  const url = new URL(`${TMDB_BASE_URL}/${path}`)
  params.forEach((value, name) => url.searchParams.set(name, value))

  const headers: Record<string, string> = { Accept: "application/json" }
  // Support both a v4 read access token (JWT) and a classic v3 API key
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`
  else url.searchParams.set("api_key", key)

  const res = await fetch(url, { headers, next: { revalidate: 3600 } })
  if (res.status === 404) throw new TmdbNotFoundError()
  if (!res.ok) throw new Error(`TMDB request failed with status ${res.status}`)
  return (await res.json()) as T
}

async function tmdbFetch<T>(path: string, params: Params = {}): Promise<T> {
  const qs = toSearchParams(params)
  if (typeof window === "undefined") {
    return tmdbServerFetch<T>(path, qs)
  }
  qs.set("path", path)
  const res = await fetch(`/api/tmdb?${qs.toString()}`)
  if (res.status === 404) throw new TmdbNotFoundError()
  if (!res.ok) throw new Error(`TMDB proxy request failed with status ${res.status}`)
  return (await res.json()) as T
}

function normalizeMovie(m: Movie): Movie {
  return {
    ...m,
    poster_path: m.poster_path ?? "",
    release_date: m.release_date ?? "",
    vote_average: m.vote_average ?? 0,
  }
}

async function getMovieList(path: string, params: Params = {}): Promise<Movie[]> {
  const data = await tmdbFetch<PagedResponse<Movie>>(path, { include_adult: false, ...params })
  return (data.results ?? []).map(normalizeMovie)
}

export async function getPopularMovies(page = 1): Promise<Movie[]> {
  return getMovieList("movie/popular", { page })
}

export async function getTrendingMovies(timeWindow: "day" | "week" = "week"): Promise<Movie[]> {
  return getMovieList(`trending/movie/${timeWindow === "day" ? "day" : "week"}`)
}

const CATEGORY_PATHS: Record<string, string> = {
  trending: "trending/movie/week",
  popular: "movie/popular",
  top_rated: "movie/top_rated",
  upcoming: "movie/upcoming",
  now_playing: "movie/now_playing",
}

export async function getMoviesByCategory(category: string): Promise<Movie[]> {
  const path = CATEGORY_PATHS[category]
  if (!path) return []
  return getMovieList(path)
}

export async function getMoviesByGenre(genreId: number): Promise<Movie[]> {
  return getMovieList("discover/movie", { with_genres: genreId, sort_by: "popularity.desc" })
}

export async function searchMovies(query: string): Promise<Movie[]> {
  const q = query.trim().slice(0, 100)
  if (!q) return []
  return getMovieList("search/movie", { query: q })
}

export async function getMovieDetails(id: number): Promise<MovieDetails | null> {
  if (!Number.isSafeInteger(id) || id <= 0) return null
  try {
    const movie = await tmdbFetch<MovieDetails>(`movie/${id}`, { append_to_response: "videos,credits,similar" })
    return normalizeMovie(movie) as MovieDetails
  } catch (err) {
    if (err instanceof TmdbNotFoundError) return null
    throw err
  }
}

export interface TrendingFilterOptions {
  sortBy?: string
  minVote?: number
  year?: number
}

/** Trending movies, optionally filtered by genre/rating/year and re-sorted. */
export async function getTrendingMoviesWithFilters(
  timeWindow: "day" | "week" = "week",
  genre: string = "all",
  { sortBy, minVote, year }: TrendingFilterOptions = {},
): Promise<Movie[]> {
  const path = `trending/movie/${timeWindow === "day" ? "day" : "week"}`
  // Pull a few pages so filtering still leaves a useful number of results
  const pages = await Promise.all([1, 2, 3].map((page) => getMovieList(path, { page })))
  const seen = new Set<number>()
  let movies = pages.flat().filter((m) => (seen.has(m.id) ? false : (seen.add(m.id), true)))

  const genreId = genre !== "all" ? Number(genre) : NaN
  if (Number.isInteger(genreId)) movies = movies.filter((m) => m.genre_ids?.includes(genreId))
  if (typeof minVote === "number") movies = movies.filter((m) => (m.vote_average ?? 0) >= minVote)
  if (typeof year === "number") movies = movies.filter((m) => m.release_date?.startsWith(String(year)))

  if (sortBy === "popularity.desc") movies.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
  else if (sortBy === "vote_average.desc") movies.sort((a, b) => (b.vote_average ?? 0) - (a.vote_average ?? 0))
  else if (sortBy === "release_date.desc" || sortBy === "primary_release_date.desc")
    movies.sort((a, b) => (Date.parse(b.release_date) || 0) - (Date.parse(a.release_date) || 0))

  return movies
}
