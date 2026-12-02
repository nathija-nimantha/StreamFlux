"use client"

import type React from "react"
import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Ghost, Heart, Laugh, Orbit, Palette, Star, Zap } from "lucide-react"
import { SectionHeading, Serif } from "@/components/landing/section-heading"
import { MOODS, titleHref, type LandingTitle, type MoodId } from "@/components/landing/types"
import { cn } from "@/lib/utils"

const ICONS: Record<MoodId, React.ComponentType<{ className?: string }>> = {
  thrill: Zap,
  laugh: Laugh,
  mind: Orbit,
  feel: Heart,
  scare: Ghost,
  animated: Palette,
}

export function MoodPicker({ titles }: { titles: Partial<Record<MoodId, LandingTitle[]>> }) {
  const moods = MOODS.filter((m) => (titles[m.id]?.length ?? 0) >= 5)
  const [active, setActive] = useState<MoodId | undefined>(moods[0]?.id)
  if (!active || moods.length === 0) return null

  const list = titles[active] ?? []
  const [featured, ...rest] = list

  return (
    <section id="moods" className="scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,380px)_1fr] lg:gap-16 lg:px-8">
        <div data-reveal>
          <SectionHeading
            eyebrow="Mood picker"
            title={
              <>
                What are you <Serif>in the mood</Serif> for?
              </>
            }
          />
          <div role="tablist" aria-label="Moods" className="mt-8 grid grid-cols-2 gap-2 lg:grid-cols-1">
            {moods.map((m) => {
              const Icon = ICONS[m.id]
              const on = m.id === active
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActive(m.id)}
                  className={cn(
                    "group flex items-center gap-3 rounded-2xl border p-3 text-left transition-all duration-300",
                    on ? "border-white/15 bg-white/[0.07]" : "border-transparent hover:bg-white/[0.04]",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-xl transition-all duration-300",
                      on ? "bg-brand-gradient text-primary-foreground shadow-[0_8px_24px_-8px_var(--brand)]" : "bg-white/[0.06] text-muted-foreground",
                    )}
                  >
                    <Icon className="size-[18px]" />
                  </span>
                  <span className="min-w-0">
                    <span className={cn("block truncate text-sm font-semibold", !on && "text-foreground/80")}>{m.label}</span>
                    <span className="hidden truncate text-xs text-muted-foreground sm:block">{m.blurb}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="min-w-0" data-reveal>
        <div key={active} role="tabpanel">
          {featured && (
            <Link
              href={titleHref(featured)}
              className="group relative block aspect-[16/10] animate-fade-in overflow-hidden rounded-3xl bg-muted ring-1 ring-white/10 sm:aspect-[21/10]"
            >
              {featured.backdrop && (
                <Image
                  src={featured.backdrop}
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 100vw, 800px"
                  className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
                <div className="flex flex-wrap gap-1.5">
                  {featured.genres?.map((g) => (
                    <span key={g} className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium backdrop-blur">
                      {g}
                    </span>
                  ))}
                </div>
                <h3 className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-4xl">{featured.title}</h3>
                <div className="mt-2 flex items-center gap-3 text-sm text-foreground/80">
                  {featured.rating ? (
                    <span className="flex items-center gap-1">
                      <Star className="size-4 fill-star text-star" /> {featured.rating.toFixed(1)}
                    </span>
                  ) : null}
                  {featured.year && <span>{featured.year}</span>}
                </div>
                {featured.overview && (
                  <p className="mt-3 hidden max-w-xl text-sm leading-relaxed text-foreground/70 sm:line-clamp-2">{featured.overview}</p>
                )}
              </div>
              <span className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-white/10 opacity-0 backdrop-blur transition-all duration-300 group-hover:opacity-100 sm:right-6 sm:top-6">
                <ArrowUpRight className="size-5" />
              </span>
            </Link>
          )}

          <ul className="mt-4 grid grid-cols-4 gap-3 sm:gap-4">
            {rest.slice(0, 4).map((t, i) => (
              <li key={t.id} className="animate-fade-in-up" style={{ animationDelay: `${120 + i * 70}ms` }}>
                <Link href={titleHref(t)} className="group block">
                  <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-muted ring-1 ring-white/10">
                    <Image
                      src={t.poster}
                      alt={t.title}
                      fill
                      sizes="(max-width: 1024px) 25vw, 200px"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-2 hidden truncate text-sm font-medium sm:block">{t.title}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        </div>
      </div>
    </section>
  )
}
