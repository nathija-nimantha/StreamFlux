// Browser-side access to the merged anime catalog (see lib/anime-catalog.ts and /api/anime).

import type { AniListMedia } from "@/lib/anilist-actions"

type AnimeQuery = { list: "trending" | "popular" | "top_rated"; limit?: number } | { q: string; limit?: number }

export async function fetchAnime(query: AnimeQuery, init?: RequestInit): Promise<AniListMedia[]> {
  const params = new URLSearchParams()
  if ("q" in query) params.set("q", query.q)
  else params.set("list", query.list)
  if (query.limit) params.set("limit", String(query.limit))
  const res = await fetch(`/api/anime?${params.toString()}`, init)
  if (!res.ok) throw new Error(`Anime request failed with status ${res.status}`)
  const json = (await res.json()) as { results?: AniListMedia[] }
  return json.results ?? []
}
