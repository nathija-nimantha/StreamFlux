import { NextResponse } from "next/server"
import { tmdbServerFetch, TmdbNotFoundError } from "@/lib/tmdb-actions"

// Browser-facing proxy for TMDB so the API key never leaves the server.
// Only the read-only endpoints the app uses are allowed, with a fixed set of query params.
const ALLOWED_PATHS = [
  /^movie\/(popular|top_rated|upcoming|now_playing)$/,
  /^trending\/movie\/(day|week)$/,
  /^discover\/movie$/,
  /^search\/movie$/,
  /^movie\/\d{1,10}$/,
]

const PARAM_RULES: Record<string, RegExp> = {
  page: /^([1-9]\d{0,2})$/, // 1-999
  query: /^[\s\S]{1,100}$/,
  with_genres: /^\d{1,6}$/,
  sort_by: /^(popularity|vote_average|primary_release_date|release_date)\.(asc|desc)$/,
  include_adult: /^false$/,
  append_to_response: /^(videos|credits|similar)(,(videos|credits|similar)){0,2}$/,
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const path = url.searchParams.get("path") ?? ""

  if (!ALLOWED_PATHS.some((re) => re.test(path))) {
    return NextResponse.json({ error: "Endpoint not allowed" }, { status: 400 })
  }

  const params = new URLSearchParams()
  for (const [name, value] of url.searchParams) {
    if (name === "path") continue
    const rule = PARAM_RULES[name]
    if (!rule || !rule.test(value)) {
      return NextResponse.json({ error: `Invalid parameter: ${name}` }, { status: 400 })
    }
    params.set(name, value)
  }
  params.set("include_adult", "false")

  try {
    const data = await tmdbServerFetch<unknown>(path, params)
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" },
    })
  } catch (err) {
    if (err instanceof TmdbNotFoundError) return NextResponse.json({ error: "Not found" }, { status: 404 })
    console.error("/api/tmdb error", err)
    return NextResponse.json({ error: "Upstream request failed" }, { status: 502 })
  }
}
