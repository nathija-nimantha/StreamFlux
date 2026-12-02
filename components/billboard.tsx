"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Check, Info, Plus, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useFavorite } from "@/hooks/use-favorite"
import type { FavoriteMovie } from "@/lib/favorites-store"
import { cn } from "@/lib/utils"

export interface BillboardItem {
  id: number
  title: string
  backdrop: string
  overview: string
  rating?: number | null
  year?: string
  tags: string[]
  href: string
  favorite: FavoriteMovie
}

interface BillboardProps {
  items: BillboardItem[]
  loading?: boolean
  eyebrow: (index: number) => string
  interval?: number
}

export function Billboard({ items, loading, eyebrow, interval = 8 }: BillboardProps) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  if (loading || items.length === 0) return <BillboardSkeleton />

  const current = items[index % items.length]
  const next = () => setIndex((i) => (i + 1) % items.length)

  return (
    <section
      className="relative isolate h-[78svh] min-h-[540px] w-full overflow-hidden sm:h-[86svh] sm:min-h-[620px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured titles"
    >
      {/* Backdrops (cross-fade) */}
      {items.map((item, i) => (
        <div
          key={item.id}
          className={cn(
            "absolute inset-0 -z-10 transition-opacity duration-1000 ease-out",
            i === index ? "opacity-100" : "opacity-0",
          )}
          aria-hidden={i !== index}
        >
          {item.backdrop && (
            <Image
              key={i === index ? `active-${index}` : `idle-${item.id}`}
              src={item.backdrop}
              alt=""
              fill
              priority={i === 0}
              sizes="100vw"
              className={cn("object-cover object-[center_25%]", i === index && "animate-ken-burns")}
            />
          )}
        </div>
      ))}

      {/* Legibility gradients + grain */}
      <div className="grain absolute inset-0 -z-10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-background via-background/60 to-transparent" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/20 to-background/30" />

      <div className="mx-auto flex h-full max-w-[1600px] items-end px-4 pb-16 sm:px-6 sm:pb-24 lg:px-10">
        <div key={current.id} className="max-w-2xl space-y-5">
          <p className="animate-fade-in-up text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">{eyebrow(index)}</p>
          <h1
            className="animate-fade-in-up text-4xl font-semibold leading-[1.02] tracking-tight text-balance sm:text-6xl lg:text-7xl"
            style={{ animationDelay: "60ms" }}
          >
            {current.title}
          </h1>
          <div
            className="flex animate-fade-in-up flex-wrap items-center gap-x-3 gap-y-2 text-sm text-foreground/80"
            style={{ animationDelay: "120ms" }}
          >
            {typeof current.rating === "number" && current.rating > 0 && (
              <span className="flex items-center gap-1 font-semibold text-foreground">
                <Star className="size-4 fill-star text-star" />
                {current.rating.toFixed(1)}
              </span>
            )}
            {current.year && <span>{current.year}</span>}
            {current.tags.map((t) => (
              <span key={t} className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-xs backdrop-blur">
                {t}
              </span>
            ))}
          </div>
          {current.overview && (
            <p
              className="line-clamp-3 max-w-xl animate-fade-in-up text-base leading-relaxed text-foreground/75 text-pretty sm:text-lg"
              style={{ animationDelay: "180ms" }}
            >
              {current.overview}
            </p>
          )}
          <div className="flex animate-fade-in-up flex-wrap gap-3 pt-1" style={{ animationDelay: "240ms" }}>
            <Button asChild size="lg" className="h-12 rounded-full px-7 text-[15px] font-semibold shadow-lg shadow-black/30">
              <Link href={current.href}>
                <Info className="size-5" />
                View details
              </Link>
            </Button>
            <BillboardFavorite item={current} />
          </div>
        </div>

        {/* Thumbnail switcher (desktop) */}
        <div className="absolute bottom-24 right-10 hidden gap-3 xl:flex" role="tablist" aria-label="Choose featured title">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={item.title}
              onClick={() => setIndex(i)}
              className={cn(
                "group/thumb relative h-[72px] w-32 overflow-hidden rounded-lg ring-1 transition-all duration-300",
                i === index ? "ring-white/80" : "opacity-60 ring-white/10 hover:opacity-100",
              )}
            >
              {item.backdrop && <Image src={item.backdrop} alt="" fill sizes="128px" className="object-cover" />}
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-white/20">
                {i === index && (
                  <span
                    className="block h-full origin-left animate-progress bg-white"
                    style={{ ["--progress-duration" as string]: `${interval}s`, animationPlayState: paused ? "paused" : "running" }}
                    onAnimationEnd={next}
                  />
                )}
              </span>
            </button>
          ))}
        </div>

        {/* Progress dots (mobile / tablet) */}
        <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 gap-1.5 xl:hidden">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Show ${item.title}`}
              onClick={() => setIndex(i)}
              className={cn("relative h-1 overflow-hidden rounded-full bg-white/25 transition-all", i === index ? "w-8" : "w-3")}
            >
              {i === index && (
                <span
                  className="absolute inset-0 origin-left animate-progress bg-white"
                  style={{ ["--progress-duration" as string]: `${interval}s`, animationPlayState: paused ? "paused" : "running" }}
                  onAnimationEnd={next}
                />
              )}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

function BillboardFavorite({ item }: { item: BillboardItem }) {
  const { isFavorite, toggle } = useFavorite(item.favorite.id, item.favorite.category)
  return (
    <Button
      type="button"
      size="lg"
      variant="outline"
      onClick={() => toggle(item.favorite)}
      aria-pressed={isFavorite}
      className="h-12 rounded-full border-white/20 bg-white/10 px-6 text-[15px] font-semibold text-foreground backdrop-blur-md hover:bg-white/20"
    >
      {isFavorite ? <Check className="size-5" /> : <Plus className="size-5" />}
      {isFavorite ? "In My List" : "My List"}
    </Button>
  )
}

function BillboardSkeleton() {
  return (
    <section className="relative h-[78svh] min-h-[540px] w-full overflow-hidden sm:h-[86svh] sm:min-h-[620px]">
      <div className="skeleton absolute inset-0 opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
      <div className="mx-auto flex h-full max-w-[1600px] items-end px-4 pb-24 sm:px-6 lg:px-10">
        <div className="w-full max-w-2xl space-y-5">
          <div className="skeleton h-3 w-40 rounded" />
          <div className="skeleton h-14 w-4/5 rounded-lg" />
          <div className="skeleton h-4 w-1/3 rounded" />
          <div className="space-y-2">
            <div className="skeleton h-4 w-full rounded" />
            <div className="skeleton h-4 w-5/6 rounded" />
          </div>
          <div className="flex gap-3">
            <div className="skeleton h-12 w-40 rounded-full" />
            <div className="skeleton h-12 w-32 rounded-full" />
          </div>
        </div>
      </div>
    </section>
  )
}
