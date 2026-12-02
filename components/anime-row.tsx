"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { AnimeCard } from "@/components/anime-card"
import { MediaRail, RailItem } from "@/components/media-rail"
import { RankedCard, WideCard } from "@/components/rail-cards"
import type { AniListMedia } from "@/lib/anilist-actions"
import { fetchAnime } from "@/lib/anime-api"
import { animeTitle } from "@/lib/anime-match"
import { animeHref } from "@/lib/anime-ref"
import { plainText } from "@/lib/genres"

interface AnimeRowProps {
  title: React.ReactNode
  eyebrow?: string
  description?: string
  category: "trending" | "popular" | "top_rated"
  /** Top 10 with big outlined numerals */
  ranked?: boolean
  /** Landscape banner cards instead of posters */
  wide?: boolean
}

const FORMAT: Record<string, string> = { TV: "TV", TV_SHORT: "TV Short", MOVIE: "Film", OVA: "OVA", ONA: "ONA", SPECIAL: "Special" }
const yearOf = (a: AniListMedia) => String(a.seasonYear || a.startDate?.year || "")
const poster = (a: AniListMedia) => a.coverImage?.extraLarge || a.coverImage?.large || ""

export function AnimeRow({ title, eyebrow, description, category, ranked, wide }: AnimeRowProps) {
  const [items, setItems] = useState<AniListMedia[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetchAnime({ list: category })
      .then((data) => active && setItems(data))
      .catch((e) => console.warn("Failed to load anime", e))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [category])

  const shared = { title, eyebrow, description, loading, skeleton: ranked ? "ranked" : wide ? "wide" : "poster" } as const

  if (ranked) {
    const top = items.filter(poster).slice(0, 10)
    return (
      <MediaRail {...shared} empty={top.length === 0}>
        {top.map((a, i) => (
          <RankedCard
            key={a.id}
            rank={i + 1}
            item={{ key: a.id, href: animeHref(a.id), title: animeTitle(a), image: poster(a), rating: a.averageScore ? a.averageScore / 10 : null, year: yearOf(a) }}
          />
        ))}
      </MediaRail>
    )
  }

  if (wide) {
    const withBanner = items.filter((a) => a.bannerImage)
    return (
      <MediaRail {...shared} empty={withBanner.length === 0}>
        {withBanner.map((a, i) => {
          const name = animeTitle(a)
          const score = a.averageScore ? a.averageScore / 10 : null
          return (
            <WideCard
              key={a.id}
              index={i}
              badge={[a.format ? (FORMAT[a.format] ?? a.format) : null, a.episodes ? `${a.episodes} eps` : null].filter(Boolean).join(" · ") || undefined}
              item={{ key: a.id, href: animeHref(a.id), title: name, image: a.bannerImage!, rating: score, year: yearOf(a), meta: (a.genres ?? []).slice(0, 2).join(", ") }}
              favorite={{
                id: a.id,
                title: name,
                poster_path: poster(a),
                vote_average: score ?? 0,
                release_date: yearOf(a),
                backdrop_path: a.bannerImage ?? undefined,
                overview: plainText(a.description).slice(0, 600),
                genres: (a.genres ?? []).map((g, gi) => ({ id: gi, name: g })),
                category: "anime",
              }}
            />
          )
        })}
      </MediaRail>
    )
  }

  return (
    <MediaRail {...shared} empty={items.length === 0}>
      {items.map((anime, index) => (
        <RailItem key={anime.id}>
          <AnimeCard anime={anime} index={index} />
        </RailItem>
      ))}
    </MediaRail>
  )
}
