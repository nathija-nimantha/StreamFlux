import type { Metadata } from "next"
import { MainNav } from "@/components/main-nav"
import { RequireAuth } from "@/components/require-auth"
import { HeroCarousel } from "@/components/hero-carousel"
import { MovieRow } from "@/components/movie-row"
import { GenreGrid } from "@/components/genre-grid"
import { SiteFooter } from "@/components/site-footer"

export const metadata: Metadata = { title: "Movies" }

export default function HomePage() {
  return (
    <RequireAuth>
      <div className="min-h-screen bg-background">
        <MainNav />
        <main>
          <HeroCarousel />
          <div className="relative z-10 -mt-10 space-y-12 sm:-mt-16 sm:space-y-16">
            <MovieRow title="Top 10 this week" eyebrow="Trending" category="trending" ranked href="/trending" />
            <MovieRow title="Popular right now" category="popular" />
            <GenreGrid />
            <MovieRow title="Critically acclaimed" eyebrow="Top rated" category="top_rated" />
            <MovieRow title="Coming soon" eyebrow="Upcoming" category="upcoming" />
            <MovieRow title="Edge-of-your-seat action" genre={28} />
            <MovieRow title="Comedy picks" genre={35} />
            <MovieRow title="Drama worth your time" genre={18} />
            <MovieRow title="Science fiction" genre={878} />
          </div>
        </main>
        <SiteFooter />
      </div>
    </RequireAuth>
  )
}
