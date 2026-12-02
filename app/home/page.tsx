import type { Metadata } from "next"
import { MainNav } from "@/components/main-nav"
import { RequireAuth } from "@/components/require-auth"
import { HeroCarousel } from "@/components/hero-carousel"
import { MovieRow } from "@/components/movie-row"
import { GenreGrid } from "@/components/genre-grid"
import { MovieSpotlight } from "@/components/spotlight-band"
import { SiteFooter } from "@/components/site-footer"
import { Serif } from "@/components/landing/section-heading"

export const metadata: Metadata = { title: "Movies" }

export default function HomePage() {
  return (
    <RequireAuth>
      <div className="min-h-screen bg-background">
        <MainNav />
        <main>
          <HeroCarousel />
          <div className="relative z-10 -mt-8 space-y-16 sm:-mt-14 sm:space-y-24">
            <MovieRow
              title={
                <>
                  Top 10 <Serif>this week</Serif>
                </>
              }
              eyebrow="Trending"
              category="trending"
              ranked
              href="/trending"
            />
            <MovieRow title="Popular right now" eyebrow="Everyone's watching" category="popular" />
            <MovieSpotlight />
            <MovieRow
              title={
                <>
                  Coming <Serif>soon</Serif>
                </>
              }
              eyebrow="On the horizon"
              description="Mark your calendar: the releases worth waiting for."
              category="upcoming"
              wide
            />
            <GenreGrid />
            <MovieRow
              title={
                <>
                  Critically <Serif>acclaimed</Serif>
                </>
              }
              eyebrow="Top rated"
              category="top_rated"
            />
            <MovieRow title="Edge-of-your-seat action" eyebrow="Adrenaline" genre={28} />
            <MovieRow
              title={
                <>
                  Worlds of <Serif>science fiction</Serif>
                </>
              }
              eyebrow="Big ideas"
              genre={878}
              wide
            />
            <MovieRow title="Comedy picks" eyebrow="Feel-good" genre={35} />
            <MovieRow title="Drama worth your time" eyebrow="Stories that stay" genre={18} />
          </div>
        </main>
        <SiteFooter />
      </div>
    </RequireAuth>
  )
}
