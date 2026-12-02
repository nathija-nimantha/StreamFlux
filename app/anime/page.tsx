import type { Metadata } from "next"
import { MainNav } from "@/components/main-nav"
import { RequireAuth } from "@/components/require-auth"
import { AnimeRow } from "@/components/anime-row"
import { AnimeHeroCarousel } from "@/components/anime-hero-carousel"
import { SiteFooter } from "@/components/site-footer"

export const metadata: Metadata = { title: "Anime" }

export default function AnimeHomePage() {
  return (
    <RequireAuth>
      <div className="min-h-screen bg-background">
        <MainNav />
        <main>
          <AnimeHeroCarousel />
          <div className="relative z-10 -mt-10 space-y-12 sm:-mt-16 sm:space-y-16">
            <AnimeRow title="Top 10 anime right now" eyebrow="Trending" category="trending" ranked />
            <AnimeRow title="Fan favourites" eyebrow="Most popular" category="popular" />
            <AnimeRow title="Highest rated of all time" eyebrow="Top rated" category="top_rated" />
          </div>
        </main>
        <SiteFooter />
      </div>
    </RequireAuth>
  )
}
