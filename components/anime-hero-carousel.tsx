"use client"

import { useEffect, useState } from "react"
import { Billboard, type BillboardItem } from "@/components/billboard"
import { animeTitle } from "@/components/anime-card"
import { fetchAnime } from "@/lib/anime-api"
import { animeHref } from "@/lib/anime-ref"
import { plainText } from "@/lib/genres"

export function AnimeHeroCarousel() {
  const [items, setItems] = useState<BillboardItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetchAnime({ list: "trending", limit: 12 })
      .then((list) => {
        if (!active) return
        setItems(
          list
            .filter((a) => a.bannerImage)
            .slice(0, 5)
            .map((a) => {
              const title = animeTitle(a)
              const year = String(a.seasonYear || a.startDate?.year || "")
              return {
                id: a.id,
                title,
                backdrop: a.bannerImage!,
                poster: a.coverImage?.large || undefined,
                overview: plainText(a.description),
                rating: a.averageScore ? a.averageScore / 10 : null,
                year,
                tags: (a.genres ?? []).slice(0, 3),
                href: animeHref(a.id),
                favorite: {
                  id: a.id,
                  title,
                  poster_path: a.coverImage?.extraLarge || a.coverImage?.large || "",
                  vote_average: (a.averageScore ?? 0) / 10,
                  release_date: year,
                  backdrop_path: a.bannerImage ?? undefined,
                  overview: plainText(a.description).slice(0, 600),
                  genres: (a.genres ?? []).map((g, i) => ({ id: i, name: g })),
                  category: "anime" as const,
                },
              }
            }),
        )
      })
      .catch((e) => console.warn("Error fetching featured anime:", e))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  return <Billboard items={items} loading={loading} eyebrow={(i) => `Trending anime · #${i + 1}`} />
}
