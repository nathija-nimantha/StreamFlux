"use client"

import type React from "react"
import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ChevronLeft, ChevronRight, Star } from "lucide-react"
import { SectionHeading, Serif } from "@/components/landing/section-heading"
import { titleHref, type LandingTitle } from "@/components/landing/types"
import { cn } from "@/lib/utils"

export function TopTen({ items }: { items: LandingTitle[] }) {
  const ref = useRef<HTMLOListElement>(null)
  const [edges, setEdges] = useState({ left: false, right: true })

  const update = useCallback(() => {
    const el = ref.current
    if (!el) return
    setEdges({ left: el.scrollLeft > 8, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 8 })
  }, [])

  useEffect(() => {
    update()
    const el = ref.current
    el?.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      el?.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [update])

  if (items.length === 0) return null
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" })

  return (
    <section id="top-10" className="scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto flex max-w-7xl items-end justify-between gap-6 px-4 sm:px-6 lg:px-8" data-reveal>
        <SectionHeading
          eyebrow="This week"
          title={
            <>
              Top 10, <Serif>right now</Serif>
            </>
          }
          description="The movies everyone is watching this week, ranked by TMDB and refreshed every hour."
        />
        <div className="hidden shrink-0 gap-2 sm:flex">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              aria-label={dir < 0 ? "Scroll left" : "Scroll right"}
              disabled={dir < 0 ? !edges.left : !edges.right}
              onClick={() => scroll(dir)}
              className="grid size-11 place-items-center rounded-full border border-white/10 bg-white/[0.04] transition-all hover:bg-white/10 disabled:pointer-events-none disabled:opacity-30"
            >
              {dir < 0 ? <ChevronLeft className="size-5" /> : <ChevronRight className="size-5" />}
            </button>
          ))}
        </div>
      </div>

      <ol
        ref={ref}
        className="scrollbar-hide mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto sm:gap-8 scroll-smooth px-4 pb-4 pt-6 sm:px-6 lg:px-[max(2rem,calc((100vw_-_80rem)/2_+_2rem))] [scroll-padding-inline:1rem] lg:[scroll-padding-inline:max(2rem,calc((100vw_-_80rem)/2_+_2rem))]"
      >
        {items.slice(0, 10).map((t, i) => (
          <li key={t.id} className="group flex shrink-0 snap-start items-end" data-reveal style={{ "--reveal-delay": `${i * 50}ms` } as React.CSSProperties}>
            <span
              aria-hidden
              className={cn(
                "text-outline select-none bg-gradient-to-b from-white/[0.14] to-transparent bg-clip-text text-[10.5rem] font-bold leading-[0.72] tracking-[-0.1em] [-webkit-text-stroke-color:oklch(1_0_0/0.42)] transition-[-webkit-text-stroke-color] duration-500 group-hover:[-webkit-text-stroke-color:var(--brand)] sm:text-[15rem]",
                i === 9 && "tracking-[-0.14em]",
              )}
            >
              {i + 1}
            </span>
            <Link
              href={titleHref(t)}
              className="relative -ml-4 block aspect-[2/3] w-32 overflow-hidden rounded-xl bg-muted shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-2 sm:-ml-6 sm:w-40"
            >
              <Image src={t.poster} alt={t.title} fill sizes="160px" className="object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-2.5 pt-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <p className="truncate text-xs font-semibold">{t.title}</p>
                {t.rating ? (
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-foreground/80">
                    <Star className="size-3 fill-star text-star" /> {t.rating.toFixed(1)}
                    {t.year && <span className="text-foreground/50">· {t.year}</span>}
                  </p>
                ) : null}
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
