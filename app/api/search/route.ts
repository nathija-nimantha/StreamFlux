import { NextResponse } from "next/server"
import { searchMovies } from "@/lib/tmdb-actions"
import { searchAnime } from "@/lib/anime-catalog"
import { animeTitle, withoutAnimeDuplicates } from "@/lib/anime-match"

const MAX_QUERY_LENGTH = 100
const MAX_LIMIT = 20
const CACHE_HEADERS = { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" }

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const q = (url.searchParams.get("q") || "").trim()
    const limitParam = Number.parseInt(url.searchParams.get("limit") ?? "", 10)
    const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), MAX_LIMIT) : 6

    if (!q) return NextResponse.json({ results: [] })
    if (q.length > MAX_QUERY_LENGTH) {
      return NextResponse.json({ error: "Query too long" }, { status: 400 })
    }

    // Search movies and anime in parallel
    // If AniList is unavailable (it rate-limits hard), still return movies
    const [movieResults, animeResults] = await Promise.all([searchMovies(q), searchAnime(q).catch(() => [])])
    // Anime films are listed once, as anime
    const movieList = withoutAnimeDuplicates(movieResults, animeResults)

    const movies = movieList.slice(0, limit).map((r) => ({
      id: r.id,
      title: r.title,
      poster_path: r.poster_path,
      release_date: r.release_date,
      type: "movie",
    }))

    const anime = animeResults.slice(0, limit).map((r) => ({
      id: r.id,
      title: animeTitle(r),
      poster_path: r.coverImage?.large,
      release_date: r.seasonYear,
      type: "anime",
    }))

    // Share the slots between movies and anime, so a long movie list can't push anime out
    const animeSlots = Math.min(anime.length, Math.max(Math.ceil(limit / 2), limit - movies.length))
    const results = [...movies.slice(0, limit - animeSlots), ...anime.slice(0, animeSlots)]

    return NextResponse.json({ results }, { headers: CACHE_HEADERS })
  } catch (err) {
    console.error("/api/search error", err)
    return NextResponse.json({ results: [] }, { status: 500 })
  }
}
