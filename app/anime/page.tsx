import type { Metadata } from "next"
import { MainNav } from "@/components/main-nav"
import { RequireAuth } from "@/components/require-auth"
import { AnimeRow } from "@/components/anime-row"
import { AnimeHeroCarousel } from "@/components/anime-hero-carousel"
import { AnimeSpotlight } from "@/components/spotlight-band"
import { SiteFooter } from "@/components/site-footer"
import { Serif } from "@/components/landing/section-heading"

export const metadata: Metadata = { title: "Anime" }

export default function AnimeHomePage() {
  return (
    <RequireAuth>
      <div className="min-h-screen bg-background">
        <MainNav />
        <main>
          <AnimeHeroCarousel />
          <div className="relative z-10 -mt-8 space-y-16 sm:-mt-14 sm:space-y-24">
            <AnimeRow
              title={
                <>
                  Top 10 anime <Serif>right now</Serif>
                </>
              }
              eyebrow="Trending"
              category="trending"
              ranked
            />
            <AnimeRow
              title={
                <>
                  Fan <Serif>favourites</Serif>
                </>
              }
              eyebrow="Most popular"
              description="The series everyone has seen, or keeps meaning to."
              category="popular"
              wide
            />
            <AnimeSpotlight />
            <AnimeRow
              title={
                <>
                  Highest rated <Serif>of all time</Serif>
                </>
              }
              eyebrow="Top rated"
              category="top_rated"
            />
          </div>
        </main>
        <SiteFooter />
      </div>
    </RequireAuth>
  )
}
