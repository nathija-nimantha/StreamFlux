"use client"

import type React from "react"
import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react"
import { PosterCardSkeleton } from "@/components/poster-card"
import { RankedCardSkeleton, WideCardSkeleton } from "@/components/rail-cards"
import { cn } from "@/lib/utils"

interface MediaRailProps {
  title: React.ReactNode
  eyebrow?: string
  description?: string
  href?: string
  loading?: boolean
  empty?: boolean
  children: React.ReactNode
  itemClassName?: string
  /** Align with max-w-7xl page content instead of the wide app layout */
  contained?: boolean
  /** Placeholder shape while loading */
  skeleton?: "poster" | "ranked" | "wide"
}

export function MediaRail({ title, eyebrow, description, href, loading, empty, children, itemClassName, contained, skeleton = "poster" }: MediaRailProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [canLeft, setCanLeft] = useState(false)
  const [canRight, setCanRight] = useState(false)

  const update = useCallback(() => {
    const el = ref.current
    if (!el) return
    setCanLeft(el.scrollLeft > 8)
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8)
  }, [])

  useEffect(() => {
    update()
    const el = ref.current
    if (!el) return
    el.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      el.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [update, loading])

  const scroll = (dir: 1 | -1) => {
    const el = ref.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" })
  }

  if (!loading && empty) return null

  return (
    <section className="group/rail relative">
      <div
        className={cn(
          "mx-auto flex items-end justify-between gap-4 px-4 sm:px-6",
          contained ? "mb-5 max-w-7xl lg:px-8" : "mb-5 max-w-[1600px] lg:px-10",
        )}
      >
        <RailHeading eyebrow={eyebrow} title={title} description={description} />
        <div className="flex items-center gap-2">
          {href && (
            <Link
              href={href}
              className="group/link flex h-8 items-center gap-1 rounded-full border border-white/10 px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-white/25 hover:text-foreground"
            >
              See all
              <ArrowUpRight className="size-4 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
            </Link>
          )}
          <div className="hidden items-center gap-1.5 sm:flex">
            <RailButton label="Scroll left" disabled={!canLeft} onClick={() => scroll(-1)}>
              <ChevronLeft className="size-4" />
            </RailButton>
            <RailButton label="Scroll right" disabled={!canRight} onClick={() => scroll(1)}>
              <ChevronRight className="size-4" />
            </RailButton>
          </div>
        </div>
      </div>

      <div
        ref={ref}
        className={cn(
          "scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-4 pb-4 pt-2 sm:gap-4 sm:px-6 [scroll-padding-inline:1rem] sm:[scroll-padding-inline:1.5rem]",
          contained
            ? "lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:[scroll-padding-inline:max(2rem,calc((100vw-80rem)/2+2rem))]"
            : "lg:px-10 lg:[scroll-padding-inline:2.5rem]",
        )}
      >
        {loading
          ? Array.from({ length: skeleton === "wide" ? 4 : 8 }).map((_, i) =>
              skeleton === "ranked" ? (
                <RankedCardSkeleton key={i} />
              ) : skeleton === "wide" ? (
                <WideCardSkeleton key={i} />
              ) : (
                <div key={i} className={cn("w-[42%] shrink-0 snap-start sm:w-[180px] lg:w-[200px]", itemClassName)}>
                  <PosterCardSkeleton />
                </div>
              ),
            )
          : children}
      </div>
    </section>
  )
}

/** Section heading used across the app: a lined eyebrow over a large title (titles may include <Serif>). */
export function RailHeading({ eyebrow, title, description }: { eyebrow?: string; title: React.ReactNode; description?: string }) {
  return (
    <div className="min-w-0">
      {eyebrow && (
        <p className="mb-2 flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand">
          <span className="h-px w-5 bg-brand/60" aria-hidden />
          {eyebrow}
        </p>
      )}
      <h2 className="text-2xl font-semibold tracking-[-0.025em] text-balance sm:text-[1.75rem]">{title}</h2>
      {description && <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">{description}</p>}
    </div>
  )
}

/** Wrap each rail child so sizing/snap is consistent. */
export function RailItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("w-[42%] shrink-0 snap-start sm:w-[180px] lg:w-[200px]", className)}>{children}</div>
}

function RailButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-foreground transition-all hover:bg-white/10 disabled:cursor-default disabled:opacity-30"
    >
      {children}
    </button>
  )
}
