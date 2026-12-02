"use client"

import { useEffect, useState } from "react"
import { MovieCard } from "@/components/movie-card"
import { MediaRail, RailItem } from "@/components/media-rail"
import { getMoviesByCategory, getMoviesByGenre, type Movie } from "@/lib/tmdb-actions"

interface MovieRowProps {
  title: string
  eyebrow?: string
  category?: string
  genre?: number
  ranked?: boolean
  href?: string
}

export function MovieRow({ title, eyebrow, category, genre, ranked, href }: MovieRowProps) {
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

  const items = ranked ? movies.slice(0, 10) : movies

  return (
    <MediaRail title={title} eyebrow={eyebrow} href={href} loading={loading} empty={movies.length === 0}>
      {items.map((movie, index) => (
        <RailItem key={movie.id}>
          <MovieCard movie={movie} index={index} rank={ranked ? index + 1 : undefined} />
        </RailItem>
      ))}
    </MediaRail>
  )
}
