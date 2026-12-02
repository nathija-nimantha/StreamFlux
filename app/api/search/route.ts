import { NextResponse } from "next/server"
import { searchMovies } from "@/lib/tmdb-actions"
import { searchAnime } from "@/lib/search-anime"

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
    const [movieResults, animeResults] = await Promise.all([searchMovies(q), searchAnime(q)])

    const movies = movieResults.slice(0, limit).map((r) => ({
      id: r.id,
      title: r.title,
      poster_path: r.poster_path,
      release_date: r.release_date,
      type: "movie",
    }))

    const anime = animeResults.slice(0, limit).map((r) => ({
      id: r.id,
      title: r.title.romaji || r.title.english || r.title.native,
      poster_path: r.coverImage?.large,
      release_date: r.seasonYear,
      type: "anime",
    }))

    // Merge and limit total results
    const results = [...movies, ...anime].slice(0, limit)

    return NextResponse.json({ results }, { headers: CACHE_HEADERS })
  } catch (err) {
    console.error("/api/search error", err)
    return NextResponse.json({ results: [] }, { status: 500 })
  }
}
