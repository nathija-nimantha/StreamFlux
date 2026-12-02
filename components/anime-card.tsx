"use client"

import { PosterCard } from "@/components/poster-card"
import { useFavorite } from "@/hooks/use-favorite"
import type { AniListMedia } from "@/lib/anilist-actions"
import { plainText } from "@/lib/genres"

interface AnimeCardProps {
  anime: AniListMedia
  index?: number
  rank?: number
}

const FORMAT_LABEL: Record<string, string> = { TV: "TV", TV_SHORT: "TV Short", MOVIE: "Film", OVA: "OVA", ONA: "ONA", SPECIAL: "Special", MUSIC: "Music" }

export function animeTitle(anime: Pick<AniListMedia, "title">) {
  return anime.title?.english || anime.title?.romaji || anime.title?.native || "Untitled"
}

export function AnimeCard({ anime, index = 0, rank }: AnimeCardProps) {
  const { isFavorite, toggle } = useFavorite(anime.id, "anime")
  const title = animeTitle(anime)
  const image = anime.coverImage?.extraLarge || anime.coverImage?.large || ""
  const year = String(anime.seasonYear || anime.startDate?.year || "")

  return (
    <PosterCard
      href={`/anime/${anime.id}`}
      title={title}
      image={image}
      rating={anime.averageScore ? anime.averageScore / 10 : null}
      year={year}
      meta={anime.format ? FORMAT_LABEL[anime.format] ?? anime.format : anime.genres?.[0] ?? undefined}
      rank={rank}
      index={index}
      isFavorite={isFavorite}
      onToggleFavorite={() =>
        toggle({
          id: anime.id,
          title,
          poster_path: image,
          vote_average: (anime.averageScore ?? 0) / 10,
          release_date: year,
          backdrop_path: anime.bannerImage ?? undefined,
          overview: plainText(anime.description).slice(0, 600),
          genres: (anime.genres ?? []).map((g, i) => ({ id: i, name: g })),
          category: "anime",
        })
      }
    />
  )
}
