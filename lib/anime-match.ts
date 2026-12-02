// Title matching between AniList and TMDB, used to keep the same anime from showing up twice.
// Pure functions: safe on both server and client.

import type { AniListMedia } from "@/lib/anilist-actions"

/** TMDB list item fields we read (TV shows use name/original_name, movies title/original_title). */
export interface TmdbTitleFields {
  name?: string | null
  original_name?: string | null
  title?: string | null
  original_title?: string | null
  original_language?: string | null
  genre_ids?: number[] | null
}

const ANIMATION_GENRE = 16

/** Display title: English first, then romaji, then native. */
export function animeTitle(anime: Pick<AniListMedia, "title">) {
  return anime.title?.english || anime.title?.romaji || anime.title?.native || "Untitled"
}

/**
 * Normalizes a title so spelling variants compare equal:
 * "Naruto Shippūden" / "NARUTO: Shippuuden", "Hunter x Hunter (2011)" / "HUNTER×HUNTER".
 * Japanese titles keep their characters, so native titles compare directly.
 */
export function titleKey(title: string | null | undefined): string {
  if (!title) return ""
  return title
    .normalize("NFKC")
    .replace(/\s*\(\d{4}\)\s*$/, "") // trailing "(2011)" disambiguators
    .replace(/×/g, "x")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "") // strip accents and macrons (ū -> u)
    .toLowerCase()
    .replace(/ou/g, "o") // romanization variants: Shippuuden / Shippuden, Shoujo / Shojo
    .replace(/uu/g, "u")
    .replace(/oo/g, "o")
    .replace(/[^\p{L}\p{N}]/gu, "")
}

function keySet(titles: (string | null | undefined)[]): string[] {
  const out = new Set<string>()
  for (const t of titles) {
    const k = titleKey(t)
    if (k.length >= 2) out.add(k)
  }
  return [...out]
}

export function anilistKeys(a: Pick<AniListMedia, "title" | "synonyms">): string[] {
  return keySet([a.title?.english, a.title?.romaji, a.title?.native, ...(a.synonyms ?? [])])
}

export function tmdbKeys(t: TmdbTitleFields): string[] {
  return keySet([t.name, t.original_name, t.title, t.original_title])
}

/** Japanese animation on TMDB, i.e. what AniList would list as anime. */
export function isTmdbAnime(t: TmdbTitleFields): boolean {
  return t.original_language === "ja" && !!t.genre_ids?.includes(ANIMATION_GENRE)
}

/** A lookup of every title key in a list of AniList entries. */
export function titleIndex(anime: Pick<AniListMedia, "title" | "synonyms">[]): Set<string> {
  const index = new Set<string>()
  for (const a of anime) for (const k of anilistKeys(a)) index.add(k)
  return index
}

export const matchesIndex = (keys: string[], index: Set<string>) => keys.some((k) => index.has(k))

/**
 * Whether a TMDB title is an AniList entry, or the series an AniList entry is a season of.
 * TMDB keeps a show as one entry ("Arknights") where AniList lists each season
 * ("Arknights: Prelude to Dawn"), so a prefix counts as the same anime.
 */
export function sameAnime(tmdbTitleKeys: string[], anilistTitleKeys: Iterable<string>): boolean {
  for (const a of anilistTitleKeys) {
    for (const t of tmdbTitleKeys) if (a === t || (t.length >= 4 && a.startsWith(t))) return true
  }
  return false
}

/**
 * Drops TMDB movies that are anime films already shown in an anime list, so mixed views
 * (search, trending, landing) show each title once, as anime.
 */
export function withoutAnimeDuplicates<T extends TmdbTitleFields>(movies: T[], anime: Pick<AniListMedia, "title" | "synonyms">[]): T[] {
  const index = titleIndex(anime)
  return movies.filter((m) => !(isTmdbAnime(m) && matchesIndex(tmdbKeys(m), index)))
}
