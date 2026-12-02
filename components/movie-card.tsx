"use client"

import { PosterCard } from "@/components/poster-card"
import { useFavorite } from "@/hooks/use-favorite"
import { genreNames, MOVIE_GENRES, tmdbImage, yearOf } from "@/lib/genres"
import { animeHref } from "@/lib/anime-ref"

interface MovieCardProps {
  movie: {
    id: number
    title: string
    poster_path: string
    vote_average: number
    release_date: string
    backdrop_path?: string
    category?: "movie" | "anime"
    popularity?: number
    genres?: { id: number; name: string }[]
    genre_ids?: number[]
    overview?: string
  }
  index?: number
  rank?: number
  priority?: boolean
}

export function MovieCard({ movie, index = 0, rank, priority }: MovieCardProps) {
  const category = movie.category ?? "movie"
  const { isFavorite, toggle } = useFavorite(movie.id, category)

  const genres = movie.genres ?? movie.genre_ids?.map((id) => ({ id, name: MOVIE_GENRES[id] || "Unknown" }))
  const meta = movie.genres?.[0]?.name ?? genreNames(movie.genre_ids, 1)[0] ?? (category === "anime" ? "Anime" : undefined)

  return (
    <PosterCard
      href={category === "anime" ? animeHref(movie.id) : `/movie/${movie.id}`}
      title={movie.title}
      image={tmdbImage(movie.poster_path, "w342")}
      rating={movie.vote_average}
      year={yearOf(movie.release_date)}
      meta={meta}
      rank={rank}
      index={index}
      priority={priority}
      isFavorite={isFavorite}
      onToggleFavorite={() =>
        toggle({
          id: movie.id,
          title: movie.title,
          poster_path: movie.poster_path,
          vote_average: movie.vote_average,
          release_date: movie.release_date,
          backdrop_path: movie.backdrop_path,
          popularity: movie.popularity,
          genres,
          overview: movie.overview,
          category,
        })
      }
    />
  )
}
