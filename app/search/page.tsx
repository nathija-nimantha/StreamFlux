"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Clapperboard, LayoutGrid, Loader2, Search, SearchX, Sparkles, X } from "lucide-react"
import { MainNav } from "@/components/main-nav"
import { RequireAuth } from "@/components/require-auth"
import { MovieCard } from "@/components/movie-card"
import { AnimeCard } from "@/components/anime-card"
import { PosterCardSkeleton } from "@/components/poster-card"
import { CardGrid, EmptyState, PageHeader, Segmented } from "@/components/page-shell"
import { SiteFooter } from "@/components/site-footer"
import { MovieRow } from "@/components/movie-row"
import { AnimeRow } from "@/components/anime-row"
import { Serif } from "@/components/landing/section-heading"
import { searchMovies, type Movie } from "@/lib/tmdb-actions"
import type { AniListMedia } from "@/lib/anilist-actions"
import { fetchAnime } from "@/lib/anime-api"
import { withoutAnimeDuplicates } from "@/lib/anime-match"

type Tab = "all" | "movies" | "anime"
const SUGGESTIONS = ["Dune", "Spirited Away", "Interstellar", "Attack on Titan", "The Batman", "Your Name"]

export default function SearchPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get("q") || ""

  const [query, setQuery] = useState(initialQuery)
  const [tab, setTab] = useState<Tab>("all")
  const [movies, setMovies] = useState<Movie[]>([])
  const [anime, setAnime] = useState<AniListMedia[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState("")
  const requestId = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const q = query.trim()
    const timer = setTimeout(async () => {
      router.replace(q ? `/search?q=${encodeURIComponent(q)}` : "/search", { scroll: false })
      if (!q) {
        setMovies([])
        setAnime([])
        setSearched("")
        return
      }
      const id = ++requestId.current
      setLoading(true)
      const [m, a] = await Promise.all([searchMovies(q).catch(() => []), fetchAnime({ q, limit: 24 }).catch(() => [])])
      if (id !== requestId.current) return
      // Anime films appear once, under Anime
      setMovies(withoutAnimeDuplicates(m, a))
      setAnime(a)
      setSearched(q)
      setLoading(false)
    }, 350)
    return () => clearTimeout(timer)
  }, [query, router])

  const showMovies = tab !== "anime"
  const showAnime = tab !== "movies"
  const total = (showMovies ? movies.length : 0) + (showAnime ? anime.length : 0)

  return (
    <RequireAuth>
      <div className="min-h-screen bg-background">
        <MainNav />
        <PageHeader
          eyebrow="Search"
          title={
            <>
              Find something <Serif>to watch</Serif>
            </>
          }
        >
          <div className="space-y-5">
            <label className="group relative block max-w-3xl">
              <span className="sr-only">Search movies and anime</span>
              <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-foreground" />
              <input
                ref={inputRef}
                autoFocus
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                maxLength={100}
                placeholder="Titles, characters, franchises…"
                className="h-[4.25rem] w-full rounded-full border border-white/10 bg-white/[0.05] pl-14 pr-14 text-lg shadow-[0_20px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl outline-none transition-all placeholder:text-muted-foreground focus:border-white/25 focus:bg-white/[0.06] focus:shadow-[0_0_0_6px_oklch(0.82_0.15_70/0.12)] [&::-webkit-search-cancel-button]:hidden"
              />
              {loading ? (
                <Loader2 className="absolute right-5 top-1/2 size-5 -translate-y-1/2 animate-spin text-muted-foreground" />
              ) : (
                query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setQuery("")
                      inputRef.current?.focus()
                    }}
                    className="absolute right-4 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-white/10 hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                )
              )}
            </label>
            <Segmented<Tab>
              label="Result type"
              value={tab}
              onChange={setTab}
              options={[
                { value: "all", label: "All", icon: LayoutGrid },
                { value: "movies", label: `Movies${searched ? ` · ${movies.length}` : ""}`, icon: Clapperboard },
                { value: "anime", label: `Anime${searched ? ` · ${anime.length}` : ""}`, icon: Sparkles },
              ]}
            />
          </div>
        </PageHeader>

        <main className="mx-auto max-w-[1600px] space-y-12 px-4 pt-10 sm:px-6 lg:px-10">
          {loading && !searched ? (
            <CardGrid>
              {Array.from({ length: 12 }).map((_, i) => (
                <PosterCardSkeleton key={i} />
              ))}
            </CardGrid>
          ) : !searched ? (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm text-muted-foreground">Try</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setQuery(s)}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:bg-white/[0.08]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : total === 0 ? (
            <EmptyState icon={SearchX} title={`No results for “${searched}”`} description="Check the spelling or try a broader title, franchise or character name." />
          ) : (
            <>
              {showMovies && movies.length > 0 && (
                <ResultSection title="Movies" count={movies.length}>
                  {movies.map((m, i) => (
                    <MovieCard key={m.id} movie={m} index={i} />
                  ))}
                </ResultSection>
              )}
              {showAnime && anime.length > 0 && (
                <ResultSection title="Anime" count={anime.length}>
                  {anime.map((a, i) => (
                    <AnimeCard key={a.id} anime={a} index={i} />
                  ))}
                </ResultSection>
              )}
            </>
          )}
        </main>
        {!searched && !loading && (
          <div className="mt-16 space-y-16 sm:space-y-20">
            <MovieRow
              title={
                <>
                  Trending <Serif>movies</Serif>
                </>
              }
              eyebrow="Not sure yet?"
              category="trending"
              ranked
            />
            <AnimeRow
              title={
                <>
                  Trending <Serif>anime</Serif>
                </>
              }
              eyebrow="Or something animated"
              category="trending"
              wide
            />
          </div>
        )}
        <SiteFooter />
      </div>
    </RequireAuth>
  )
}

function ResultSection({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-5 flex items-baseline gap-2 text-xl font-semibold tracking-tight">
        {title} <span className="text-sm font-normal text-muted-foreground">{count}</span>
      </h2>
      <CardGrid>{children}</CardGrid>
    </section>
  )
}
