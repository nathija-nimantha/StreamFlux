import { NextResponse } from "next/server"
import { getTrendingMoviesWithFilters } from "@/lib/tmdb-actions"
import { getTrendingAnime } from "@/lib/anilist-actions"

const ALLOWED_SORTS = new Set(["popularity.desc", "vote_average.desc", "release_date.desc", "primary_release_date.desc"])
const ALLOWED_CONTENT_TYPES = new Set(["all", "movies", "anime"])
const CACHE_HEADERS = { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" }

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const params = url.searchParams

    // Validate every query param against an allowlist/range before it reaches upstream APIs
    const timeWindow = params.get("timeWindow") === "day" ? "day" : "week"
    const genreParam = params.get("genre") || "all"
    const genre = genreParam === "all" || /^\d{1,6}$/.test(genreParam) ? genreParam : "all"
    const sortByParam = params.get("sortBy")
    const sortBy = sortByParam && ALLOWED_SORTS.has(sortByParam) ? sortByParam : undefined
    const minVoteParam = Number(params.get("minVote"))
    const minVote =
      params.get("minVote") && Number.isFinite(minVoteParam) ? Math.min(Math.max(minVoteParam, 0), 10) : undefined
    const yearParam = Number(params.get("year"))
    const year =
      params.get("year") && Number.isInteger(yearParam) && yearParam >= 1870 && yearParam <= new Date().getFullYear() + 5
        ? yearParam
        : undefined
    const contentTypeParam = params.get("contentType") || "all"
    const contentType = ALLOWED_CONTENT_TYPES.has(contentTypeParam) ? contentTypeParam : "all"

    let results: any[] = []

    // Fetch movies
    if (contentType === "all" || contentType === "movies") {
      const movieResults = await getTrendingMoviesWithFilters(timeWindow, genre, {
        sortBy,
        minVote,
        year,
      })
      results = [...results, ...movieResults.map((m) => ({ ...m, type: "movie" }))]
    }

    // Fetch anime (TMDB genre ids don't apply to anime, so a genre filter means movies only)
    if (contentType === "anime" || (contentType === "all" && genre === "all")) {
      const animeResults = await getTrendingAnime(1, 20)
      const mappedAnime = animeResults.map((a) => ({
        id: a.id,
        title: a.title.english || a.title.romaji || a.title.native || "Unknown",
        poster_path: a.coverImage?.large || a.coverImage?.extraLarge,
        vote_average: a.averageScore ? a.averageScore / 10 : 0,
        release_date: `${a.seasonYear || ""}`,
        overview: a.description,
        type: "anime",
        anime: a, // Keep full anime object for rendering
      }))
        .filter((a) => (minVote === undefined || a.vote_average >= minVote) && (year === undefined || a.release_date === String(year)))
      results = [...results, ...mappedAnime]
    }

    // Sort by popularity/rating if needed
    if (sortBy === "popularity.desc") {
      results.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0))
    } else if (sortBy === "vote_average.desc") {
      results.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0))
    }

    return NextResponse.json({ results }, { headers: CACHE_HEADERS })
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("/api/trending error", err)
    return NextResponse.json({ results: [] }, { status: 500 })
  }
}
