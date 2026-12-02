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
  /** Portrait art for the "Up next" queue */
  poster?: string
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
          <p className="flex animate-fade-in-up items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand">
            <span className="font-display text-2xl font-normal normal-case italic tracking-normal text-foreground">
              {String(index + 1).padStart(2, "0")}
              <span className="text-foreground/40"> / {String(items.length).padStart(2, "0")}</span>
            </span>
            <span className="h-px w-6 bg-brand/60" aria-hidden />
            {eyebrow(index)}
          </p>
          <h1
            className={cn(
              "line-clamp-3 animate-fade-in-up font-semibold leading-[0.98] tracking-[-0.04em] text-balance drop-shadow-[0_4px_30px_rgba(0,0,0,0.5)]",
              // long titles (common for anime) get a smaller size so they never run under the nav
              current.title.length > 36
                ? "text-3xl sm:text-5xl lg:text-[3.5rem]"
                : current.title.length > 22
                  ? "text-4xl sm:text-6xl lg:text-[4.25rem]"
                  : "text-[2.6rem] sm:text-6xl lg:text-[5.25rem]",
            )}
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
            <Button asChild size="lg" className="h-12 rounded-full px-7 text-[15px] font-semibold shadow-[0_10px_40px_-10px_rgba(255,255,255,0.35)] transition-transform hover:scale-[1.03]">
              <Link href={current.href}>
                <Info className="size-5" />
                View details
              </Link>
            </Button>
            <BillboardFavorite item={current} />
          </div>
        </div>

        {/* Up next queue (desktop) */}
        <div
          className="absolute bottom-20 right-10 hidden w-[340px] rounded-3xl border border-white/10 bg-background/45 p-3 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl xl:block"
          role="tablist"
          aria-label="Choose featured title"
        >
          <p className="px-2 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Up next</p>
          <ul className="space-y-1">
            {items.map((item, i) => (
              <li key={item.id}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  onClick={() => setIndex(i)}
                  className={cn(
                    "group/q relative flex w-full items-center gap-3 overflow-hidden rounded-2xl p-2 text-left transition-colors",
                    i === index ? "bg-white/[0.09]" : "hover:bg-white/[0.05]",
                  )}
                >
                  <span className="relative h-[60px] w-10 shrink-0 overflow-hidden rounded-md bg-muted ring-1 ring-white/10">
                    {(item.poster || item.backdrop) && (
                      <Image src={item.poster || item.backdrop} alt="" fill sizes="40px" className="object-cover" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-sm font-medium", i === index ? "text-foreground" : "text-foreground/70")}>{item.title}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {[item.year, ...item.tags.slice(0, 1)].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <span className={cn("font-display text-xl italic", i === index ? "text-brand" : "text-foreground/25")}>{i + 1}</span>
                  <span className="absolute inset-x-3 bottom-0 h-0.5 overflow-hidden rounded-full">
                    {i === index && (
                      <span
                        className="block h-full origin-left animate-progress bg-brand-gradient"
                        style={{ ["--progress-duration" as string]: `${interval}s`, animationPlayState: paused ? "paused" : "running" }}
                        onAnimationEnd={next}
                      />
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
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
