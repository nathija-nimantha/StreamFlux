"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowRight, Clapperboard, Heart, LayoutGrid, Sparkles } from "lucide-react"
import { MainNav } from "@/components/main-nav"
import { RequireAuth } from "@/components/require-auth"
import { MovieCard } from "@/components/movie-card"
import { PosterCardSkeleton } from "@/components/poster-card"
import { CardGrid, EmptyState, PageHeader, Segmented } from "@/components/page-shell"
import { SiteFooter } from "@/components/site-footer"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { favoritesStore, type FavoriteMovie } from "@/lib/favorites-store"
import { useCurrentUser } from "@/hooks/use-current-user"

type Tab = "all" | "movie" | "anime"
type Sort = "recent" | "rating" | "release" | "title"

/** Older favorites may lack genres/popularity: fill them in from TMDB, a few at a time. */
async function enrich(list: FavoriteMovie[]): Promise<FavoriteMovie[]> {
  const out: FavoriteMovie[] = []
  for (let i = 0; i < list.length; i += 5) {
    const chunk = await Promise.all(
      list.slice(i, i + 5).map(async (m) => {
        if (m.category === "anime" || (m.genres?.length && m.popularity)) return m
        try {
          const res = await fetch(`/api/movie/${m.id}`)
          if (!res.ok) return m
          const d = await res.json()
          return {
            ...m,
            poster_path: d.poster_path ?? m.poster_path,
            vote_average: d.vote_average ?? m.vote_average,
            release_date: d.release_date ?? m.release_date,
            popularity: d.popularity ?? m.popularity,
            genres: d.genres?.map((g: { id: number; name: string }) => ({ id: g.id, name: g.name })) ?? m.genres,
          }
        } catch {
          return m
        }
      }),
    )
    out.push(...chunk)
  }
  return out
}

export default function FavoritesPage() {
  const { user } = useCurrentUser()
  const [favorites, setFavorites] = useState<FavoriteMovie[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>("all")
  const [sort, setSort] = useState<Sort>("recent")
  const enrichedRef = useRef(false)

  useEffect(() => {
    let active = true
    const load = async () => {
      setError(null)
      try {
        const stored = user ? await favoritesStore.fetchFavoritesFromDb() : favoritesStore.getFavorites()
        if (!active) return
        setFavorites(stored)
        setLoading(false)
        if (!enrichedRef.current && stored.some((m) => m.category === "movie" && !m.genres?.length)) {
          enrichedRef.current = true
          const detailed = await enrich(stored)
          if (active) setFavorites(detailed)
        }
      } catch (e) {
        console.warn("Failed to load favorites", e)
        if (active) {
          setError("We couldn't load your list. Please try again.")
          setLoading(false)
        }
      }
    }
    load()

    // Toggles update the local cache immediately, so just re-read it
    const onChange = () => setFavorites(favoritesStore.getFavorites())
    window.addEventListener("favorites-changed", onChange)
    return () => {
      active = false
      window.removeEventListener("favorites-changed", onChange)
    }
  }, [user])

  const visible = favorites
    .filter((f) => tab === "all" || f.category === tab)
    .slice()
    .sort((a, b) => {
      if (sort === "rating") return (b.vote_average ?? 0) - (a.vote_average ?? 0)
      if (sort === "release")
        return (Date.parse(b.release_date) || Number(b.release_date) || 0) - (Date.parse(a.release_date) || Number(a.release_date) || 0)
      if (sort === "title") return a.title.localeCompare(b.title)
      return 0
    })

  const movieCount = favorites.filter((f) => f.category === "movie").length
  const animeCount = favorites.length - movieCount

  return (
    <RequireAuth>
      <div className="min-h-screen bg-background">
        <MainNav />
        <PageHeader
          eyebrow="Your collection"
          title={
            <>
              My <span className="font-display italic font-normal text-brand-gradient">List</span>
            </>
          }
          description={
            loading
              ? "Loading your saved titles…"
              : `${favorites.length} saved ${favorites.length === 1 ? "title" : "titles"}, synced across your devices.`
          }
        >
          {favorites.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <Segmented<Tab>
                label="Filter list"
                value={tab}
                onChange={setTab}
                options={[
                  { value: "all", label: `All · ${favorites.length}`, icon: LayoutGrid },
                  { value: "movie", label: `Movies · ${movieCount}`, icon: Clapperboard },
                  { value: "anime", label: `Anime · ${animeCount}`, icon: Sparkles },
                ]}
              />
              <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
                <SelectTrigger aria-label="Sort" className="h-10 rounded-full border-white/10 bg-white/[0.04] px-4 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-white/10">
                  <SelectItem value="recent">Recently added</SelectItem>
                  <SelectItem value="rating">Highest rated</SelectItem>
                  <SelectItem value="release">Newest release</SelectItem>
                  <SelectItem value="title">Title A–Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </PageHeader>

        <main className="mx-auto max-w-[1600px] px-4 pt-10 sm:px-6 lg:px-10">
          {loading ? (
            <CardGrid>
              {Array.from({ length: 7 }).map((_, i) => (
                <PosterCardSkeleton key={i} />
              ))}
            </CardGrid>
          ) : error ? (
            <EmptyState icon={Heart} title="Something went wrong" description={error} />
          ) : favorites.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="Your list is empty"
              description="Tap the heart on any movie or anime to save it here. Your list syncs across every device you sign in on."
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  <Button asChild className="rounded-full px-5">
                    <Link href="/home">
                      Browse movies <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="rounded-full border-white/15 bg-white/[0.04] px-5">
                    <Link href="/anime">Browse anime</Link>
                  </Button>
                </div>
              }
            />
          ) : visible.length === 0 ? (
            <EmptyState icon={Heart} title="Nothing here yet" description="You haven't saved any titles of this type." />
          ) : (
            <CardGrid>
              {visible.map((item, index) => (
                <MovieCard
                  key={`${item.category}-${item.id}`}
                  movie={{ ...item, backdrop_path: item.backdrop_path ?? undefined, overview: item.overview ?? undefined }}
                  index={index}
                />
              ))}
            </CardGrid>
          )}
        </main>
        <SiteFooter />
      </div>
    </RequireAuth>
  )
}
