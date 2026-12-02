import { searchAnimeMedia, type AniListMedia } from "@/lib/anilist-actions"

export type { AniListMedia }

export function searchAnime(query: string, perPage = 10): Promise<AniListMedia[]> {
  return searchAnimeMedia(query, perPage)
}
