"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Check, Plus, Star } from "lucide-react"
import { Serif } from "@/components/landing/section-heading"
import { useFavorite } from "@/hooks/use-favorite"
import { fetchAnime } from "@/lib/anime-api"
import { animeTitle } from "@/lib/anime-match"
import { animeHref } from "@/lib/anime-ref"
import type { FavoriteMovie } from "@/lib/favorites-store"
import { genreNames, MOVIE_GENRES, plainText, tmdbImage, yearOf } from "@/lib/genres"
import { getMoviesByCategory } from "@/lib/tmdb-actions"

export interface SpotlightItem {
  href: string
  title: string
  backdrop: string
  poster: string
  overview: string
  rating?: number | null
  year?: string
  tags: string[]
  favorite: FavoriteMovie
}

/** A new pick each day from a list of candidates (picked after load, so render stays pure). */
const dailyPick = <T,>(list: T[]) => list[Math.floor(Date.now() / 86_400_000) % list.length]

export function SpotlightBand({ item, eyebrow }: { item: SpotlightItem | null; eyebrow: string }) {
  if (!item) return <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10"><div className="skeleton h-[440px] rounded-[2rem] opacity-50" /></div>
  return (
    <section className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
      <div className="relative isolate overflow-hidden rounded-[2rem] ring-1 ring-white/[0.08]">
        <Image src={item.backdrop} alt="" fill sizes="(max-width: 1600px) 100vw, 1600px" className="-z-10 object-cover object-[center_30%]" />
        <div className="grain absolute inset-0 -z-10" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-background via-background/85 to-background/20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background/80 via-transparent to-transparent" />

        <div className="grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:p-14">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand">
              <span className="h-px w-5 bg-brand/60" aria-hidden />
              {eyebrow}
            </p>
            <h2 className="mt-4 text-4xl font-semibold leading-[1.02] tracking-[-0.035em] text-balance sm:text-5xl lg:text-6xl">
              {item.title}
            </h2>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-foreground/75">
              {item.rating ? (
                <span className="flex items-center gap-1 font-semibold text-foreground">
                  <Star className="size-4 fill-star text-star" />
                  {item.rating.toFixed(1)}
                </span>
              ) : null}
              {item.year && <span>{item.year}</span>}
              {item.tags.map((t) => (
                <span key={t} className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-xs backdrop-blur">
                  {t}
                </span>
              ))}
            </div>
            {item.overview && (
              <blockquote className="mt-6 line-clamp-4 font-display text-xl leading-snug text-foreground/85 text-pretty sm:text-2xl">
                <Serif className="text-3xl leading-none">“</Serif>
                {item.overview}
              </blockquote>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={item.href}
                className="group flex h-12 items-center gap-2 rounded-full bg-foreground px-6 text-[15px] font-semibold text-background transition-transform hover:scale-[1.03]"
              >
                Why it&apos;s worth it <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <SpotlightFavorite favorite={item.favorite} />
            </div>
          </div>

          {item.poster && (
            <Link href={item.href} aria-hidden tabIndex={-1} className="relative hidden w-56 rotate-[4deg] transition-transform duration-700 hover:rotate-0 lg:block xl:w-64">
              <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-brand/25 blur-3xl" />
              <div className="relative aspect-[2/3] overflow-hidden rounded-2xl shadow-[0_40px_80px_-24px_rgba(0,0,0,0.95)] ring-1 ring-white/15">
                <Image src={item.poster} alt="" fill sizes="256px" className="object-cover" />
              </div>
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}

function SpotlightFavorite({ favorite }: { favorite: FavoriteMovie }) {
  const { isFavorite, toggle } = useFavorite(favorite.id, favorite.category)
  return (
    <button
      type="button"
      aria-pressed={isFavorite}
      onClick={() => toggle(favorite)}
      className="flex h-12 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 text-[15px] font-semibold backdrop-blur-md transition-colors hover:bg-white/20"
    >
      {isFavorite ? <Check className="size-5" /> : <Plus className="size-5" />}
      {isFavorite ? "In My List" : "My List"}
    </button>
  )
}

/** Today's pick from well-known, highly rated movies. */
export function MovieSpotlight() {
  const [item, setItem] = useState<SpotlightItem | null>(null)
  useEffect(() => {
    let active = true
    getMoviesByCategory("top_rated")
      .then((list) => {
        const pool = list.filter((m) => m.backdrop_path && m.overview && (m.vote_count ?? 0) >= 2000)
        const m = pool.length ? dailyPick(pool) : list.find((x) => x.backdrop_path)
        if (!active || !m) return
        setItem({
          href: `/movie/${m.id}`,
          title: m.title,
          backdrop: tmdbImage(m.backdrop_path, "original"),
          poster: tmdbImage(m.poster_path, "w500"),
          overview: m.overview ?? "",
          rating: m.vote_average,
          year: yearOf(m.release_date),
          tags: genreNames(m.genre_ids, 3),
          favorite: {
            id: m.id,
            title: m.title,
            poster_path: m.poster_path,
            vote_average: m.vote_average,
            release_date: m.release_date,
            backdrop_path: m.backdrop_path,
            overview: m.overview,
            genres: (m.genre_ids ?? []).map((id) => ({ id, name: MOVIE_GENRES[id] ?? "Unknown" })),
            category: "movie",
          },
        })
      })
      .catch((e) => console.warn("Spotlight failed", e))
    return () => {
      active = false
    }
  }, [])
  return <SpotlightBand item={item} eyebrow="Today's pick · A certified classic" />
}

/** Today's pick from the highest-rated anime. */
export function AnimeSpotlight() {
  const [item, setItem] = useState<SpotlightItem | null>(null)
  useEffect(() => {
    let active = true
    fetchAnime({ list: "top_rated" })
      .then((list) => {
        const pool = list.filter((a) => a.bannerImage && a.description)
        const a = pool.length ? dailyPick(pool) : null
        if (!active || !a) return
        const title = animeTitle(a)
        const year = String(a.seasonYear || a.startDate?.year || "")
        const poster = a.coverImage?.extraLarge || a.coverImage?.large || ""
        setItem({
          href: animeHref(a.id),
          title,
          backdrop: a.bannerImage!,
          poster,
          overview: plainText(a.description),
          rating: a.averageScore ? a.averageScore / 10 : null,
          year,
          tags: (a.genres ?? []).slice(0, 3),
          favorite: {
            id: a.id,
            title,
            poster_path: poster,
            vote_average: (a.averageScore ?? 0) / 10,
            release_date: year,
            backdrop_path: a.bannerImage ?? undefined,
            overview: plainText(a.description).slice(0, 600),
            genres: (a.genres ?? []).map((g, i) => ({ id: i, name: g })),
            category: "anime",
          },
        })
      })
      .catch((e) => console.warn("Spotlight failed", e))
    return () => {
      active = false
    }
  }, [])
  return <SpotlightBand item={item} eyebrow="Today's pick · Among the best ever made" />
}
