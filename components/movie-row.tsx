"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { MovieCard } from "@/components/movie-card"
import { MediaRail, RailItem } from "@/components/media-rail"
import { RankedCard, WideCard } from "@/components/rail-cards"
import { getMoviesByCategory, getMoviesByGenre, type Movie } from "@/lib/tmdb-actions"
import { genreNames, MOVIE_GENRES, tmdbImage, yearOf } from "@/lib/genres"

interface MovieRowProps {
  title: React.ReactNode
  eyebrow?: string
  description?: string
  category?: string
  genre?: number
  /** Top 10 with big outlined numerals */
  ranked?: boolean
  /** Landscape backdrop cards instead of posters */
  wide?: boolean
  href?: string
}

const releaseLabel = (date: string) => {
  const d = new Date(`${date}T00:00:00`)
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

export function MovieRow({ title, eyebrow, description, category, genre, ranked, wide, href }: MovieRowProps) {
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const data = category ? await getMoviesByCategory(category) : genre ? await getMoviesByGenre(genre) : []
        if (active) setMovies(data)
      } catch (error) {
        console.error("Error fetching movies:", error)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [category, genre])

  const shared = { title, eyebrow, description, href, loading, skeleton: ranked ? "ranked" : wide ? "wide" : "poster" } as const

  if (ranked) {
    const items = movies.filter((m) => m.poster_path).slice(0, 10)
    return (
      <MediaRail {...shared} empty={items.length === 0}>
        {items.map((m, i) => (
          <RankedCard
            key={m.id}
            rank={i + 1}
            item={{ key: m.id, href: `/movie/${m.id}`, title: m.title, image: tmdbImage(m.poster_path, "w342"), rating: m.vote_average, year: yearOf(m.release_date) }}
          />
        ))}
      </MediaRail>
    )
  }

  if (wide) {
    const items = movies.filter((m) => m.backdrop_path)
    return (
      <MediaRail {...shared} empty={items.length === 0}>
        {items.map((m, i) => (
          <WideCard
            key={m.id}
            index={i}
            badge={category === "upcoming" && m.release_date ? `In cinemas ${releaseLabel(m.release_date)}` : genreNames(m.genre_ids, 1)[0]}
            item={{ key: m.id, href: `/movie/${m.id}`, title: m.title, image: tmdbImage(m.backdrop_path, "w780"), rating: m.vote_average, year: yearOf(m.release_date), meta: genreNames(m.genre_ids, 2).join(", ") }}
            favorite={{
              id: m.id,
              title: m.title,
              poster_path: m.poster_path,
              vote_average: m.vote_average,
              release_date: m.release_date,
              backdrop_path: m.backdrop_path,
              popularity: m.popularity,
              overview: m.overview,
              genres: (m.genre_ids ?? []).map((id) => ({ id, name: MOVIE_GENRES[id] ?? "Unknown" })),
              category: "movie",
            }}
          />
        ))}
      </MediaRail>
    )
  }

  return (
    <MediaRail {...shared} empty={movies.length === 0}>
      {movies.map((movie, index) => (
        <RailItem key={movie.id}>
          <MovieCard movie={movie} index={index} />
        </RailItem>
      ))}
    </MediaRail>
  )
}
