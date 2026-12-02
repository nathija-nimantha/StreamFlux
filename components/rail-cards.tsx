"use client"

import type React from "react"
import Image from "next/image"
import Link from "next/link"
import { Heart, Star } from "lucide-react"
import { useFavorite } from "@/hooks/use-favorite"
import type { FavoriteMovie } from "@/lib/favorites-store"
import { cn } from "@/lib/utils"

export interface RailTitle {
  key: string | number
  href: string
  title: string
  image: string
  rating?: number | null
  year?: string
  meta?: string
}

/** A Top 10 entry: a big outlined numeral with the poster tucked against it. */
export function RankedCard({ item, rank }: { item: RailTitle; rank: number }) {
  return (
    <Link
      href={item.href}
      className="group flex shrink-0 snap-start items-end outline-none animate-fade-in-up"
      style={{ animationDelay: `${Math.min(rank, 10) * 50}ms` }}
      aria-label={`#${rank} ${item.title}`}
    >
      <span
        aria-hidden
        className={cn(
          "text-outline select-none bg-gradient-to-b from-white/[0.12] to-transparent bg-clip-text text-[8.5rem] font-bold leading-[0.74] tracking-[-0.09em] [-webkit-text-stroke-color:oklch(1_0_0/0.38)] transition-[-webkit-text-stroke-color] duration-500 group-hover:[-webkit-text-stroke-color:var(--brand)] sm:text-[11rem]",
          rank === 10 && "tracking-[-0.13em]",
        )}
      >
        {rank}
      </span>
      <span className="relative -ml-3 block aspect-[2/3] w-28 overflow-hidden rounded-xl bg-muted shadow-[0_24px_50px_-18px_rgba(0,0,0,0.9)] ring-1 ring-white/10 transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-1.5 group-hover:ring-brand/50 group-focus-visible:ring-2 group-focus-visible:ring-ring sm:-ml-5 sm:w-36 lg:w-40">
        {item.image && <Image src={item.image} alt={item.title} fill sizes="160px" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-2.5 pt-12 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="block truncate text-xs font-semibold">{item.title}</span>
          <span className="mt-0.5 flex items-center gap-1 text-[11px] text-foreground/80">
            {item.rating ? (
              <>
                <Star className="size-3 fill-star text-star" /> {item.rating.toFixed(1)}
              </>
            ) : null}
            {item.year && <span className="text-foreground/55">{item.rating ? "· " : ""}{item.year}</span>}
          </span>
        </span>
      </span>
    </Link>
  )
}

export function RankedCardSkeleton() {
  return (
    <div className="flex shrink-0 items-end">
      <span className="w-16 sm:w-24" />
      <div className="skeleton aspect-[2/3] w-28 rounded-xl sm:w-36 lg:w-40" />
    </div>
  )
}

/** A landscape card: backdrop art with the title over it. Used for variety between poster rails. */
export function WideCard({
  item,
  badge,
  favorite,
  index = 0,
  className,
  rank,
}: {
  item: RailTitle
  badge?: React.ReactNode
  favorite?: FavoriteMovie
  index?: number
  className?: string
  /** Shows a large outlined rank in the corner */
  rank?: number
}) {
  return (
    <Link
      href={item.href}
      className={cn("group relative block w-[80vw] shrink-0 snap-start animate-fade-in-up outline-none sm:w-[380px] lg:w-[440px]", className)}
      style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
    >
      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-muted ring-1 ring-white/[0.08] transition-all duration-500 group-hover:-translate-y-1 group-hover:shadow-[0_28px_60px_-24px_rgba(0,0,0,0.95)] group-hover:ring-white/20 group-focus-visible:ring-2 group-focus-visible:ring-ring">
        {item.image && (
          <Image src={item.image} alt="" fill sizes="(max-width: 640px) 80vw, 440px" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
        {badge && (
          <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            {badge}
          </span>
        )}
        {favorite && <WideFavorite favorite={favorite} />}
        {typeof rank === "number" && (
          <span
            aria-hidden
            className="text-outline absolute -bottom-3 right-3 select-none text-[7rem] font-bold leading-none tracking-[-0.08em] [-webkit-text-stroke-color:oklch(1_0_0/0.55)] transition-[-webkit-text-stroke-color] duration-500 group-hover:[-webkit-text-stroke-color:var(--brand)] sm:text-[9rem]"
          >
            {rank}
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
          <h3 className="line-clamp-1 text-lg font-semibold tracking-tight text-white sm:text-xl">{item.title}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-white/70">
            {item.rating ? (
              <span className="flex items-center gap-1 font-semibold text-white">
                <Star className="size-3 fill-star text-star" />
                {item.rating.toFixed(1)}
              </span>
            ) : null}
            {[item.year, item.meta].filter(Boolean).map((t) => (
              <span key={t} className="before:mr-1.5 before:text-white/35 before:content-['·'] first:before:hidden">
                {t}
              </span>
            ))}
          </p>
        </div>
      </div>
    </Link>
  )
}

function WideFavorite({ favorite }: { favorite: FavoriteMovie }) {
  const { isFavorite, toggle } = useFavorite(favorite.id, favorite.category)
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggle(favorite)
      }}
      aria-label={isFavorite ? `Remove ${favorite.title} from My List` : `Add ${favorite.title} to My List`}
      aria-pressed={isFavorite}
      className={cn(
        "absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-black/50 text-white backdrop-blur-md transition-all hover:scale-110 hover:bg-black/70",
        isFavorite ? "opacity-100" : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100",
      )}
    >
      <Heart className={cn("size-4", isFavorite && "fill-brand-2 text-brand-2")} />
    </button>
  )
}

export function WideCardSkeleton() {
  return <div className="skeleton aspect-[16/9] w-[80vw] shrink-0 rounded-2xl sm:w-[380px] lg:w-[440px]" />
}
