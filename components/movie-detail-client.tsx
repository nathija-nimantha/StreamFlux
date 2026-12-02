"use client"

import { Star } from "lucide-react"
import { DetailHero, FactsCard, MetaDot, PeopleRail, TrailerPreview } from "@/components/detail-parts"
import { RailHeading } from "@/components/media-rail"
import { Serif } from "@/components/landing/section-heading"
import { MediaRail, RailItem } from "@/components/media-rail"
import { MovieCard } from "@/components/movie-card"
import { SiteFooter } from "@/components/site-footer"
import type { MovieDetails } from "@/lib/tmdb-actions"
import { tmdbImage, yearOf } from "@/lib/genres"

const usd = (n?: number) =>
  n && n > 0 ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }).format(n) : null

const runtime = (m?: number | null) => (m ? `${Math.floor(m / 60)}h ${m % 60}m` : null)

const language = (code?: string) => {
  if (!code) return null
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(code) ?? code.toUpperCase()
  } catch {
    return code.toUpperCase()
  }
}

export function MovieDetailClient({ movie }: { movie: MovieDetails }) {
  const trailer =
    movie.videos?.results?.find((v) => v.type === "Trailer" && v.site === "YouTube") ??
    movie.videos?.results?.find((v) => v.site === "YouTube")
  const genres = movie.genres?.map((g) => g.name) ?? []
  const year = yearOf(movie.release_date)

  const meta = (
    <>
      {movie.vote_average > 0 && (
        <span className="flex items-center gap-1.5 font-semibold text-foreground">
          <Star className="size-4 fill-star text-star" />
          {movie.vote_average.toFixed(1)}
          {movie.vote_count ? <span className="font-normal text-muted-foreground">({movie.vote_count.toLocaleString()})</span> : null}
        </span>
      )}
      {year && (
        <>
          <MetaDot />
          <span>{year}</span>
        </>
      )}
      {runtime(movie.runtime) && (
        <>
          <MetaDot />
          <span>{runtime(movie.runtime)}</span>
        </>
      )}
      {movie.adult !== undefined && (
        <span className="rounded border border-white/25 px-1.5 py-px text-[11px] font-semibold tracking-wide">{movie.adult ? "18+" : "PG"}</span>
      )}
    </>
  )

  const cast = (movie.credits?.cast ?? []).slice(0, 16).map((c) => ({
    id: c.id,
    name: c.name,
    role: c.character,
    image: c.profile_path ? tmdbImage(c.profile_path, "w185") : null,
  }))
  const similar = (movie.similar?.results ?? []).filter((m) => m.poster_path).slice(0, 16)

  return (
    <main>
      <DetailHero
        backdrop={movie.backdrop_path ? tmdbImage(movie.backdrop_path, "original") : undefined}
        poster={movie.poster_path ? tmdbImage(movie.poster_path, "w500") : undefined}
        eyebrow="Movie"
        title={movie.title}
        subtitle={movie.tagline || undefined}
        meta={meta}
        genres={genres}
        overview={movie.overview ?? ""}
        trailerKey={trailer?.key}
        score={movie.vote_average}
        favorite={{
          id: movie.id,
          title: movie.title,
          poster_path: movie.poster_path,
          vote_average: movie.vote_average,
          release_date: movie.release_date,
          backdrop_path: movie.backdrop_path,
          popularity: movie.popularity,
          genres: movie.genres,
          overview: movie.overview,
          category: "movie",
        }}
      />

      <div className="mx-auto grid max-w-[1600px] items-start gap-12 pt-10 lg:grid-cols-[1fr_360px] lg:px-10">
        <div className="min-w-0 space-y-16 [&>section>div:first-child]:lg:px-0 [&>section>div:last-child]:lg:px-0">
          {trailer?.key && (
            <TrailerPreview
              title={movie.title}
              trailerKey={trailer.key}
              cover={movie.backdrop_path ? tmdbImage(movie.backdrop_path, "w1280") : null}
              heading={
                <RailHeading
                  eyebrow="Trailer"
                  title={
                    <>
                      See it <Serif>in motion</Serif>
                    </>
                  }
                />
              }
            />
          )}
          <PeopleRail eyebrow="Cast" title={<>The <Serif>faces</Serif> on screen</>} people={cast} />
          {similar.length > 0 && (
            <MediaRail eyebrow="Keep watching" title={<>More <Serif>like this</Serif></>}>
              {similar.map((m, i) => (
                <RailItem key={m.id}>
                  <MovieCard movie={m} index={i} />
                </RailItem>
              ))}
            </MediaRail>
          )}
        </div>
        <div className="px-4 sm:px-6 lg:px-0">
          <FactsCard
            facts={[
              ["Status", movie.status],
              ["Released", movie.release_date ? new Date(movie.release_date).toLocaleDateString("en-US", { dateStyle: "medium" }) : null],
              ["Runtime", runtime(movie.runtime)],
              ["Language", language(movie.original_language)],
              ["Budget", usd(movie.budget)],
              ["Box office", usd(movie.revenue)],
              ["Studios", movie.production_companies?.slice(0, 3).map((c) => c.name).join(", ")],
            ]}
          />
        </div>
      </div>
      <SiteFooter />
    </main>
  )
}
