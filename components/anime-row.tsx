"use client"

import { useEffect, useState } from "react"
import { AnimeCard } from "@/components/anime-card"
import { MediaRail, RailItem } from "@/components/media-rail"
import { getPopularAnime, getTopRatedAnime, getTrendingAnime, type AniListMedia } from "@/lib/anilist-actions"

interface AnimeRowProps {
  title: string
  eyebrow?: string
  category: "trending" | "popular" | "top_rated"
  ranked?: boolean
}

export function AnimeRow({ title, eyebrow, category, ranked }: AnimeRowProps) {
  const [items, setItems] = useState<AniListMedia[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        const data =
          category === "trending"
            ? await getTrendingAnime(1, 20)
            : category === "popular"
              ? await getPopularAnime(1, 20)
              : await getTopRatedAnime(1, 20)
        if (active) setItems(data)
      } catch (e) {
        console.warn("Failed to load anime", e)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [category])

  const list = ranked ? items.slice(0, 10) : items

  return (
    <MediaRail title={title} eyebrow={eyebrow} loading={loading} empty={items.length === 0}>
      {list.map((anime, index) => (
        <RailItem key={anime.id}>
          <AnimeCard anime={anime} index={index} rank={ranked ? index + 1 : undefined} />
        </RailItem>
      ))}
    </MediaRail>
  )
}
