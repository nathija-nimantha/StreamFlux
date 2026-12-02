// TMDB movie genre ids -> names
export const MOVIE_GENRES: Record<number, string> = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Science Fiction",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western",
}

export function genreNames(ids: number[] | undefined, limit = 3): string[] {
  return (ids ?? []).map((id) => MOVIE_GENRES[id]).filter(Boolean).slice(0, limit)
}

export const tmdbImage = (path: string | null | undefined, size: "w185" | "w342" | "w500" | "w780" | "w1280" | "original" = "w500") =>
  path ? (path.startsWith("http") ? path : `https://image.tmdb.org/t/p/${size}${path}`) : ""

export const yearOf = (date: string | number | null | undefined) => {
  if (!date) return ""
  const y = typeof date === "number" ? date : new Date(date).getFullYear()
  return Number.isFinite(y) ? String(y) : ""
}

/** Strip AniList's inline HTML from descriptions and render as plain text. */
export const plainText = (html: string | null | undefined) =>
  (html ?? "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim()
