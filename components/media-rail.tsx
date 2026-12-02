"use client"

import type React from "react"
import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react"
import { PosterCardSkeleton } from "@/components/poster-card"
import { cn } from "@/lib/utils"

interface MediaRailProps {
  title: string
  eyebrow?: string
  href?: string
  loading?: boolean
  empty?: boolean
  children: React.ReactNode
  itemClassName?: string
  /** Align with max-w-7xl page content instead of the wide app layout */
  contained?: boolean
}

export function MediaRail({ title, eyebrow, href, loading, empty, children, itemClassName, contained }: MediaRailProps) {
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
          contained ? "mb-5 max-w-7xl lg:px-8" : "mb-4 max-w-[1600px] lg:px-10",
        )}
      >
        <div>
          {eyebrow && <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">{eyebrow}</p>}
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2>
        </div>
        <div className="flex items-center gap-2">
          {href && (
            <Link
              href={href}
              className="group/link flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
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
          "scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-4 pb-2 sm:gap-4 sm:px-6 [scroll-padding-inline:1rem] sm:[scroll-padding-inline:1.5rem]",
          contained
            ? "lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:[scroll-padding-inline:max(2rem,calc((100vw-80rem)/2+2rem))]"
            : "lg:px-10 lg:[scroll-padding-inline:2.5rem]",
        )}
      >
        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className={cn("w-[42%] shrink-0 snap-start sm:w-[180px] lg:w-[200px]", itemClassName)}>
                <PosterCardSkeleton />
              </div>
            ))
          : children}
      </div>
    </section>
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
