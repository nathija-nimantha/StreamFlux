import { animeHref } from "@/lib/anime-ref"

export interface LandingTitle {
  id: number
  kind: "movie" | "anime"
  title: string
  poster: string
  backdrop?: string | null
  /** 0–10 */
  rating?: number | null
  year?: string
  genres?: string[]
  overview?: string
}

export const titleHref = (t: Pick<LandingTitle, "id" | "kind">) => (t.kind === "movie" ? `/movie/${t.id}` : animeHref(t.id))

/** Mood picker options. Genre ids are TMDB movie genres. */
export const MOODS = [
  { id: "thrill", genre: 53, label: "Edge of my seat", blurb: "Thrillers that won't let go" },
  { id: "laugh", genre: 35, label: "I need a laugh", blurb: "Comedies for a good night in" },
  { id: "mind", genre: 878, label: "Bend my mind", blurb: "Big-idea science fiction" },
  { id: "feel", genre: 10749, label: "In my feelings", blurb: "Romance, heartbreak and all" },
  { id: "scare", genre: 27, label: "Scare me", blurb: "Horror to watch with the lights on" },
  { id: "animated", genre: 16, label: "Animated worlds", blurb: "Hand-drawn and pixel-perfect" },
] as const

export type MoodId = (typeof MOODS)[number]["id"]
