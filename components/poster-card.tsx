"use client"

import type React from "react"
import Image from "next/image"
import Link from "next/link"
import { Heart, Star } from "lucide-react"
import { cn } from "@/lib/utils"

export interface PosterCardProps {
  href: string
  title: string
  image: string
  rating?: number | null
  year?: string
  meta?: string
  rank?: number
  isFavorite?: boolean
  onToggleFavorite?: () => void
  index?: number
  priority?: boolean
  className?: string
}

export function PosterCard({
  href,
  title,
  image,
  rating,
  year,
  meta,
  rank,
  isFavorite,
  onToggleFavorite,
  index = 0,
  priority,
  className,
}: PosterCardProps) {
  const handleFav = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    onToggleFavorite?.()
  }
  const score = typeof rating === "number" && rating > 0 ? rating.toFixed(1) : null

  return (
    <Link
      href={href}
      className={cn("group block animate-fade-in-up outline-none", className)}
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-muted ring-hairline transition-all duration-500 ease-out group-hover:-translate-y-1 group-hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.8)] group-focus-visible:ring-2 group-focus-visible:ring-ring">
        {image ? (
          <Image
            src={image}
            alt={title}
            fill
            priority={priority}
            sizes="(max-width: 640px) 42vw, (max-width: 1024px) 26vw, 200px"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-secondary to-muted p-4 text-center text-sm text-muted-foreground">
            {title}
          </div>
        )}

        {/* hover sheen */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/10 opacity-60 transition-opacity duration-500 group-hover:opacity-100" />

        {typeof rank === "number" && (
          <span className="absolute bottom-2 left-2.5 font-display text-5xl italic leading-none text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            {rank}
          </span>
        )}

        {score && (
          <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">
            <Star className="size-3 fill-star text-star" />
            {score}
          </span>
        )}

        {onToggleFavorite && (
          <button
            type="button"
            onClick={handleFav}
            aria-label={isFavorite ? `Remove ${title} from My List` : `Add ${title} to My List`}
            aria-pressed={isFavorite}
            className={cn(
              "absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-black/55 text-white backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-black/75",
              isFavorite ? "opacity-100" : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100",
            )}
          >
            <Heart className={cn("size-4 transition-colors", isFavorite && "fill-brand-2 text-brand-2")} />
          </button>
        )}
      </div>

      <div className="mt-2.5 space-y-0.5 px-0.5">
        <h3 className="truncate text-sm font-medium text-foreground/90 transition-colors group-hover:text-foreground">{title}</h3>
        <p className="truncate text-xs text-muted-foreground">{[year, meta].filter(Boolean).join(" · ") || " "}</p>
      </div>
    </Link>
  )
}

export function PosterCardSkeleton() {
  return (
    <div>
      <div className="skeleton aspect-[2/3] rounded-xl" />
      <div className="skeleton mt-3 h-3 w-3/4 rounded" />
      <div className="skeleton mt-2 h-2.5 w-1/3 rounded" />
    </div>
  )
}
