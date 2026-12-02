import { NextResponse } from "next/server"
import { ANIME_LISTS, getAnimeList, searchAnime, type AnimeListName } from "@/lib/anime-catalog"

// GET /api/anime?list=trending|popular|top_rated[&limit=20]
// GET /api/anime?q=frieren[&limit=24]
// AniList anime plus TMDB anime that AniList doesn't have, with no duplicates.
const MAX_LIMIT = 50
const CACHE_HEADERS = { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" }

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const limitParam = Number.parseInt(params.get("limit") ?? "", 10)
  const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), MAX_LIMIT) : undefined
  const q = (params.get("q") ?? "").trim()
  const list = params.get("list") ?? ""

  try {
    if (q) {
      if (q.length > 100) return NextResponse.json({ error: "Query too long" }, { status: 400 })
      return NextResponse.json({ results: await searchAnime(q, limit) }, { headers: CACHE_HEADERS })
    }
    if (!ANIME_LISTS.includes(list as AnimeListName)) {
      return NextResponse.json({ error: "Unknown list" }, { status: 400 })
    }
    return NextResponse.json({ results: await getAnimeList(list as AnimeListName, limit) }, { headers: CACHE_HEADERS })
  } catch (err) {
    console.error("/api/anime error", err)
    return NextResponse.json({ results: [] }, { status: 502 })
  }
}
