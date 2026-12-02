"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Clapperboard, Flame, LayoutGrid, SlidersHorizontal, Sparkles, X } from "lucide-react"
import { MainNav } from "@/components/main-nav"
import { RequireAuth } from "@/components/require-auth"
import { MovieCard } from "@/components/movie-card"
import { AnimeCard, animeTitle } from "@/components/anime-card"
import { WideCard } from "@/components/rail-cards"
import { animeHref } from "@/lib/anime-ref"
import { PosterCardSkeleton } from "@/components/poster-card"
import { CardGrid, EmptyState, PageHeader, Segmented } from "@/components/page-shell"
import { SiteFooter } from "@/components/site-footer"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { genreNames, MOVIE_GENRES, tmdbImage, yearOf } from "@/lib/genres"
import type { AniListMedia } from "@/lib/anilist-actions"

interface TrendingItem {
  id: number
  title: string
  poster_path: string
  vote_average: number
  release_date: string
  overview?: string
  backdrop_path?: string
  genre_ids?: number[]
  type?: "movie" | "anime"
  anime?: AniListMedia
}

type ContentType = "all" | "movies" | "anime"
type TimeWindow = "day" | "week"

const currentYear = new Date().getFullYear()
const YEARS = Array.from({ length: 30 }, (_, i) => currentYear + 1 - i)

export default function TrendingPage() {
  const searchParams = useSearchParams()
  const initialGenre = searchParams.get("genre")

  const [items, setItems] = useState<TrendingItem[]>([])
  const [loading, setLoading] = useState(true)
  const [timeWindow, setTimeWindow] = useState<TimeWindow>("week")
  const [contentType, setContentType] = useState<ContentType>(initialGenre ? "movies" : "all")
  const [genre, setGenre] = useState<string>(initialGenre && MOVIE_GENRES[Number(initialGenre)] ? initialGenre : "all")
  const [sortBy, setSortBy] = useState("popularity.desc")
  const [minRating, setMinRating] = useState("any")
  const [year, setYear] = useState("any")

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        const params = new URLSearchParams({ timeWindow, genre, contentType, sortBy })
        if (minRating !== "any") params.set("minVote", minRating)
        if (year !== "any") params.set("year", year)
        const res = await fetch(`/api/trending?${params.toString()}`)
        const json = await res.json()
        if (active) setItems(json.results || [])
      } catch (error) {
        console.error("Error fetching trending:", error)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [timeWindow, genre, sortBy, minRating, year, contentType])

  const filtersActive = genre !== "all" || minRating !== "any" || year !== "any"
  // The top three get landscape cards when they all have wide art
  const top = items.slice(0, 3)
  const podium = items.length >= 8 && top.every((t) => podiumArt(t)) ? top : []
  const rest = items.slice(podium.length)
  const reset = () => {
    setGenre("all")
    setMinRating("any")
    setYear("any")
  }

  return (
    <RequireAuth>
      <div className="min-h-screen bg-background">
        <MainNav />
        <PageHeader
          eyebrow="Charts"
          title={
            <>
              What everyone&apos;s <span className="font-display italic font-normal text-brand-gradient">watching</span>
            </>
          }
          description="The most-watched movies and anime right now, updated continuously."
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Segmented<ContentType>
                label="Content type"
                value={contentType}
                onChange={setContentType}
                options={[
                  { value: "all", label: "All", icon: LayoutGrid },
                  { value: "movies", label: "Movies", icon: Clapperboard },
                  { value: "anime", label: "Anime", icon: Sparkles },
                ]}
              />
              <Segmented<TimeWindow>
                label="Time window"
                value={timeWindow}
                onChange={setTimeWindow}
                options={[
                  { value: "day", label: "Today" },
                  { value: "week", label: "This week" },
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SlidersHorizontal className="mr-1 size-4 text-muted-foreground" />
              <FilterSelect value={genre} onChange={setGenre} label="Genre" disabled={contentType === "anime"}>
                <SelectItem value="all">All genres</SelectItem>
                {Object.entries(MOVIE_GENRES).map(([id, name]) => (
                  <SelectItem key={id} value={id}>
                    {name}
                  </SelectItem>
                ))}
              </FilterSelect>
              <FilterSelect value={sortBy} onChange={setSortBy} label="Sort">
                <SelectItem value="popularity.desc">Most popular</SelectItem>
                <SelectItem value="vote_average.desc">Highest rated</SelectItem>
                <SelectItem value="release_date.desc">Newest</SelectItem>
              </FilterSelect>
              <FilterSelect value={minRating} onChange={setMinRating} label="Rating">
                <SelectItem value="any">Any rating</SelectItem>
                {["6", "7", "8"].map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}+ stars
                  </SelectItem>
                ))}
              </FilterSelect>
              <FilterSelect value={year} onChange={setYear} label="Year">
                <SelectItem value="any">Any year</SelectItem>
                {YEARS.map((y) => (
                  <SelectItem key={y} value={String(y)}>
                    {y}
                  </SelectItem>
                ))}
              </FilterSelect>
              {filtersActive && (
                <button
                  type="button"
                  onClick={reset}
                  className="flex h-9 items-center gap-1 rounded-full px-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  <X className="size-4" /> Clear
                </button>
              )}
            </div>
          </div>
        </PageHeader>

        <main className="mx-auto max-w-[1600px] px-4 pt-10 sm:px-6 lg:px-10">
          {loading ? (
            <CardGrid>
              {Array.from({ length: 14 }).map((_, i) => (
                <PosterCardSkeleton key={i} />
              ))}
            </CardGrid>
          ) : items.length === 0 ? (
            <EmptyState
              icon={Flame}
              title="Nothing matches those filters"
              description="Try a different genre, rating or year to see more titles."
              action={
                filtersActive ? (
                  <button type="button" onClick={reset} className="rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background">
                    Clear filters
                  </button>
                ) : undefined
              }
            />
          ) : (
            <>
              {podium.length === 3 && (
                <section aria-label="Top three" className="mb-14">
                  <p className="mb-5 flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand">
                    <span className="h-px w-5 bg-brand/60" aria-hidden />
                    Leading the chart
                  </p>
                  <div className="grid gap-4 md:grid-cols-3">
                    {podium.map((item, i) => (
                      <WideCard key={`${item.type}-${item.id}`} index={i} rank={i + 1} className="w-full sm:w-full lg:w-full" item={podiumTitle(item)} badge={item.type === "anime" ? "Anime" : "Movie"} />
                    ))}
                  </div>
                </section>
              )}
              <p className="mb-6 flex items-center gap-3 text-sm text-muted-foreground">
                <span className="font-display text-2xl italic text-foreground">{items.length}</span> titles on the chart
              </p>
              <CardGrid>
                {rest.map((item, i) => {
                  const rank = i + 1 + podium.length
                  return item.type === "anime" && item.anime ? (
                    <AnimeCard key={`a-${item.id}`} anime={item.anime} index={i} rank={rank} />
                  ) : (
                    <MovieCard key={`m-${item.id}`} movie={item} index={i} rank={rank} />
                  )
                })}
              </CardGrid>
            </>
          )}
        </main>
        <SiteFooter />
      </div>
    </RequireAuth>
  )
}

function podiumArt(t: TrendingItem) {
  return t.type === "anime" ? t.anime?.bannerImage || "" : t.backdrop_path ? tmdbImage(t.backdrop_path, "w780") : ""
}

function podiumTitle(t: TrendingItem) {
  if (t.type === "anime" && t.anime) {
    const a = t.anime
    return {
      key: t.id,
      href: animeHref(a.id),
      title: animeTitle(a),
      image: podiumArt(t),
      rating: a.averageScore ? a.averageScore / 10 : null,
      year: String(a.seasonYear || a.startDate?.year || ""),
      meta: (a.genres ?? []).slice(0, 2).join(", "),
    }
  }
  return { key: t.id, href: `/movie/${t.id}`, title: t.title, image: podiumArt(t), rating: t.vote_average, year: yearOf(t.release_date), meta: genreNames(t.genre_ids, 2).join(", ") }
}

function FilterSelect({
  value,
  onChange,
  label,
  disabled,
  children,
}: {
  value: string
  onChange: (v: string) => void
  label: string
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger aria-label={label} className="h-9 rounded-full border-white/10 bg-white/[0.04] px-4 text-sm hover:bg-white/[0.07]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="max-h-72 rounded-xl border-white/10">{children}</SelectContent>
    </Select>
  )
}
