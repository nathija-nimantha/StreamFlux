"use client"

import { useEffect, useState } from "react"
import { Billboard, type BillboardItem } from "@/components/billboard"
import { getTrendingMovies } from "@/lib/tmdb-actions"
import { genreNames, MOVIE_GENRES, tmdbImage, yearOf } from "@/lib/genres"

export function HeroCarousel() {
  const [items, setItems] = useState<BillboardItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    getTrendingMovies("week")
      .then((movies) => {
        if (!active) return
        setItems(
          movies
            .filter((m) => m.backdrop_path)
            .slice(0, 5)
            .map((m) => ({
              id: m.id,
              title: m.title,
              backdrop: tmdbImage(m.backdrop_path, "original"),
              poster: tmdbImage(m.poster_path, "w185"),
              overview: m.overview ?? "",
              rating: m.vote_average,
              year: yearOf(m.release_date),
              tags: genreNames(m.genre_ids, 3),
              href: `/movie/${m.id}`,
              favorite: {
                id: m.id,
                title: m.title,
                poster_path: m.poster_path,
                vote_average: m.vote_average,
                release_date: m.release_date,
                backdrop_path: m.backdrop_path,
                popularity: m.popularity,
                overview: m.overview,
                genres: (m.genre_ids ?? []).map((id) => ({ id, name: MOVIE_GENRES[id] ?? "Unknown" })),
                category: "movie" as const,
              },
            })),
        )
      })
      .catch((e) => console.error("Error fetching featured movies:", e))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  return <Billboard items={items} loading={loading} eyebrow={(i) => `#${i + 1} trending this week`} />
}
