"use client"

import { Heart, Star, TrendingUp } from "lucide-react"
import { DetailHero, FactsCard, MetaDot, PeopleRail, TrailerPreview } from "@/components/detail-parts"
import { RailHeading } from "@/components/media-rail"
import { Serif } from "@/components/landing/section-heading"
import { MediaRail, RailItem } from "@/components/media-rail"
import { AnimeCard, animeTitle } from "@/components/anime-card"
import { SiteFooter } from "@/components/site-footer"
import type { AniListMedia, AniListMediaDetails } from "@/lib/anilist-actions"
import { plainText } from "@/lib/genres"

const pretty = (v?: string | null) => (v ? v.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : null)

export function AnimeDetailClient({ anime }: { anime: AniListMediaDetails }) {
  const title = animeTitle(anime)
  const subtitle = anime.title?.native && anime.title.native !== title ? anime.title.native : anime.title?.romaji !== title ? anime.title?.romaji : undefined
  const year = String(anime.seasonYear || anime.startDate?.year || "")
  const score = anime.averageScore ? anime.averageScore / 10 : null
  const description = plainText(anime.description)
  const trailerKey = anime.trailer?.site === "youtube" ? anime.trailer.id : null
  const poster = anime.coverImage?.extraLarge || anime.coverImage?.large || ""

  const meta = (
    <>
      {score && (
        <span className="flex items-center gap-1.5 font-semibold text-foreground">
          <Star className="size-4 fill-star text-star" />
          {score.toFixed(1)}
        </span>
      )}
      {year && (
        <>
          <MetaDot />
          <span>{year}</span>
        </>
      )}
      {anime.format && (
        <>
          <MetaDot />
          <span>{pretty(anime.format)?.replace("Tv", "TV").replace("Ova", "OVA").replace("Ona", "ONA")}</span>
        </>
      )}
      {anime.episodes ? (
        <>
          <MetaDot />
          <span>{anime.episodes} episodes</span>
        </>
      ) : null}
    </>
  )

  const characters = (anime.characters?.edges ?? []).map((e) => ({
    id: e.node.id,
    name: e.node.name?.full || "Unknown",
    // AniList gives a role (Main/Supporting); TMDB gives the voice actor's name
    role: (anime.tmdb ? e.role : pretty(e.role)) ?? undefined,
    image: e.node.image?.large,
  }))
  const recs = (anime.recommendations?.edges ?? [])
    .map((e) => e.node.mediaRecommendation)
    .filter((r): r is NonNullable<typeof r> => !!r)

  return (
    <main>
      <DetailHero
        backdrop={anime.bannerImage || poster || undefined}
        poster={poster || undefined}
        eyebrow="Anime"
        title={title}
        subtitle={subtitle ?? undefined}
        meta={meta}
        genres={anime.genres ?? []}
        overview={description}
        trailerKey={trailerKey}
        score={score}
        favorite={{
          id: anime.id,
          title,
          poster_path: poster,
          vote_average: score ?? 0,
          release_date: year,
          backdrop_path: anime.bannerImage ?? undefined,
          overview: description.slice(0, 600),
          genres: (anime.genres ?? []).map((g, i) => ({ id: i, name: g })),
          category: "anime",
        }}
      />

      <div className="mx-auto grid max-w-[1600px] items-start gap-12 pt-10 lg:grid-cols-[1fr_360px] lg:px-10">
        <div className="min-w-0 space-y-16 [&>section>div:first-child]:lg:px-0 [&>section>div:last-child]:lg:px-0">
          {!anime.tmdb && (
            <div className="grid grid-cols-3 gap-3 px-4 sm:px-6 lg:px-0">
              <Stat icon={Star} label="Mean score" value={anime.meanScore ? `${anime.meanScore}%` : "—"} />
              <Stat icon={TrendingUp} label="Popularity" value={anime.popularity ? compact(anime.popularity) : "—"} />
              <Stat icon={Heart} label="Favourites" value={anime.favourites ? compact(anime.favourites) : "—"} />
            </div>
          )}
          {trailerKey && (
            <TrailerPreview
              title={title}
              trailerKey={trailerKey}
              cover={anime.bannerImage}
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
          <PeopleRail
            eyebrow={anime.tmdb ? "Cast" : "Characters"}
            title={anime.tmdb ? <>The <Serif>voices</Serif></> : <>Meet the <Serif>cast</Serif></>}
            people={characters}
          />
          {recs.length > 0 && (
            <MediaRail eyebrow="Keep watching" title={<>If you <Serif>liked this</Serif></>}>
              {recs.map((r, i) => (
                <RailItem key={r.id}>
                  <AnimeCard anime={r as AniListMedia} index={i} />
                </RailItem>
              ))}
            </MediaRail>
          )}
        </div>
        <div className="px-4 sm:px-6 lg:px-0">
          <FactsCard
            facts={[
              ["Status", pretty(anime.status)],
              ["Format", pretty(anime.format)?.replace("Tv", "TV")],
              ["Episodes", anime.episodes ?? null],
              ["Year", year],
              ["Studio", anime.studios?.edges?.map((s) => s.node.name).join(", ")],
              ["Romaji", anime.title?.romaji !== title ? anime.title?.romaji : null],
              ["Source", anime.tmdb ? "TMDB (not listed on AniList)" : "AniList"],
            ]}
          />
        </div>
      </div>
      <SiteFooter />
    </main>
  )
}

const compact = (n: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n)

function Stat({ icon: Icon, label, value }: { icon: typeof Star; label: string; value: string }) {
  return (
    <div className="relative overflow-hidden rounded-[1.5rem] border border-white/[0.08] bg-white/[0.03] p-4 sm:p-6">
      <div aria-hidden className="absolute -right-6 -top-6 size-24 rounded-full bg-brand/10 blur-2xl" />
      <Icon className="size-4 text-brand" />
      <p className="mt-4 font-display text-3xl italic leading-none sm:text-4xl">{value}</p>
      <p className="mt-2 text-xs text-muted-foreground">{label}</p>
    </div>
  )
}
