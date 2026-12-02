"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { Check, Compass, Film, Heart, Laptop, Play, Plus, Search, Smartphone, Star, TrendingUp } from "lucide-react"
import { SectionHeading, Serif } from "@/components/landing/section-heading"
import type { LandingTitle } from "@/components/landing/types"
import { cn } from "@/lib/utils"

const STEPS = [
  {
    icon: Compass,
    path: "/home",
    title: "Discover what's hot",
    body: "A cinematic front page of today's most-watched movies and anime, with Top 10 charts and hand-picked rows by genre.",
    points: ["Daily and weekly charts", "Rows for every genre"],
  },
  {
    icon: Search,
    path: "/search",
    title: "Search everything at once",
    body: "Press ⌘K anywhere. One search box finds movies and anime together, with results as you type.",
    points: ["Keyboard-first command search", "Movies and anime side by side"],
  },
  {
    icon: Film,
    path: "/movie",
    title: "Go deeper on every title",
    body: "Trailers, ratings, cast, studios, box office and recommendations, all on one beautiful page.",
    points: ["Watch trailers in-app", "Recommendations that actually fit"],
  },
  {
    icon: Heart,
    path: "/favorites",
    title: "One list, every device",
    body: "Tap the heart to save a title. My List syncs to your account, so it's on your phone and laptop.",
    points: ["Unlimited saves", "Synced through your account"],
  },
] as const

export function FeatureStory({ movies, anime }: { movies: LandingTitle[]; anime: LandingTitle[] }) {
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step))
      },
      { rootMargin: "-45% 0px -45% 0px" },
    )
    refs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  if (movies.length < 11) return null
  const screens = [
    <DiscoverScreen key="d" movies={movies} />,
    <SearchScreen key="s" movies={movies} anime={anime} />,
    <DetailScreen key="m" movie={movies[1]} similar={movies.slice(5, 9)} />,
    <ListScreen key="l" items={[...movies.slice(3, 8), ...anime.slice(0, 5)]} />,
  ]

  return (
    <section id="features" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-reveal>
          <SectionHeading
            align="center"
            eyebrow="Features"
            title={
              <>
                Everything you need to <Serif>pick tonight&apos;s watch</Serif>
              </>
            }
          />
        </div>

        <div className="mt-16 grid gap-16 lg:mt-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
          <div className="space-y-24 lg:space-y-0">
            {STEPS.map((s, i) => {
              const Icon = s.icon
              return (
                <div
                  key={s.title}
                  ref={(el) => {
                    refs.current[i] = el
                  }}
                  data-step={i}
                  className="flex flex-col justify-center lg:min-h-[78vh]"
                >
                  <div className={cn("transition-opacity duration-500", active === i ? "lg:opacity-100" : "lg:opacity-30")}>
                    <div className="flex items-center gap-3">
                      <span className="grid size-11 place-items-center rounded-2xl border border-white/10 bg-white/[0.05]">
                        <Icon className="size-5 text-brand" />
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">0{i + 1} / 0{STEPS.length}</span>
                    </div>
                    <h3 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">{s.title}</h3>
                    <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">{s.body}</p>
                    <ul className="mt-6 space-y-2.5">
                      {s.points.map((pt) => (
                        <li key={pt} className="flex items-center gap-2.5 text-sm text-foreground/85">
                          <span className="grid size-5 place-items-center rounded-full bg-brand/15">
                            <Check className="size-3 text-brand" />
                          </span>
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-10 lg:hidden">
                    <AppWindow path={s.path}>{screens[i]}</AppWindow>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="hidden lg:block">
            <div className="sticky top-[calc(50vh-16rem)]">
              <div className="absolute -inset-10 -z-10 rounded-full bg-brand/10 blur-[100px]" />
              <AppWindow path={STEPS[active].path}>
                {screens.map((screen, i) => (
                  <div
                    key={i}
                    aria-hidden={active !== i}
                    className={cn(
                      "absolute inset-0 transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)]",
                      active === i ? "scale-100 opacity-100" : "pointer-events-none scale-[0.97] opacity-0",
                    )}
                  >
                    {screen}
                  </div>
                ))}
              </AppWindow>
              <div className="mt-6 flex justify-center gap-2">
                {STEPS.map((s, i) => (
                  <span
                    key={s.title}
                    className={cn("h-1 rounded-full transition-all duration-500", active === i ? "w-8 bg-brand" : "w-2 bg-white/15")}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function AppWindow({ path, children }: { path: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[1.6rem] border border-white/10 bg-white/[0.03] p-2 shadow-[0_50px_120px_-40px_rgba(0,0,0,0.95)] backdrop-blur">
      <div className="flex items-center gap-3 px-3 pb-2 pt-1">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
        </div>
        <div className="mx-auto rounded-full bg-white/[0.05] px-4 py-1 font-mono text-[11px] text-muted-foreground">streamflux{path}</div>
        <div className="w-10" />
      </div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.15rem] sm:aspect-[4/3] bg-background ring-1 ring-white/[0.06]">{children}</div>
    </div>
  )
}

function Poster({ t, className, sizes = "120px" }: { t: LandingTitle; className?: string; sizes?: string }) {
  return (
    <div className={cn("relative aspect-[2/3] overflow-hidden rounded-lg bg-muted ring-1 ring-white/10", className)}>
      {t.poster && <Image src={t.poster} alt="" fill sizes={sizes} className="object-cover" />}
    </div>
  )
}

function DiscoverScreen({ movies }: { movies: LandingTitle[] }) {
  const hero = movies.find((m) => m.backdrop) ?? movies[0]
  return (
    <div className="absolute inset-0">
      {hero.backdrop && <Image src={hero.backdrop} alt="" fill sizes="700px" className="object-cover" />}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/80 to-transparent" />
      <div className="absolute left-6 top-6 right-6 space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider backdrop-blur">
          <TrendingUp className="size-3 text-brand" /> #1 this week
        </span>
        <p className="max-w-[70%] text-2xl font-semibold leading-tight tracking-tight">{hero.title}</p>
        <div className="flex items-center gap-2 text-xs text-foreground/80">
          {hero.rating ? (
            <span className="flex items-center gap-1">
              <Star className="size-3 fill-star text-star" /> {hero.rating.toFixed(1)}
            </span>
          ) : null}
          {hero.genres?.slice(0, 2).map((g) => (
            <span key={g}>· {g}</span>
          ))}
        </div>
      </div>
      <div className="absolute inset-x-6 bottom-5">
        <p className="mb-2 text-[11px] font-semibold text-foreground/80">Trending now</p>
        <div className="grid grid-cols-6 gap-2">
          {movies.slice(1, 7).map((m) => (
            <Poster key={m.id} t={m} sizes="90px" />
          ))}
        </div>
      </div>
    </div>
  )
}

function SearchScreen({ movies, anime }: { movies: LandingTitle[]; anime: LandingTitle[] }) {
  const pick = movies[2]
  const query = pick.title.split(" ")[0].slice(0, 6)
  const q = query.toLowerCase()
  const movieHits = [pick, ...movies.filter((m) => m.id !== pick.id && m.title.toLowerCase().includes(q))].slice(0, 3)
  const animeHits = anime.filter((a) => a.title.toLowerCase().includes(q)).slice(0, 2)
  const shown = new Set([...movieHits, ...animeHits].map((t) => `${t.kind}${t.id}`))
  const trending = [...anime.slice(0, 2), ...movies.slice(0, 3)].filter((t) => !shown.has(`${t.kind}${t.id}`))
  const rows = [
    { label: "Movies", items: movieHits },
    { label: "Anime", items: animeHits },
    { label: "Trending now", items: trending.slice(0, Math.max(0, 5 - movieHits.length - animeHits.length)) },
  ].filter((r) => r.items.length > 0)

  return (
    <div className="absolute inset-0 grid place-items-center p-6">
      <div className="absolute inset-0 grid grid-cols-6 gap-2 p-3 opacity-25 blur-[2px]">
        {movies.slice(0, 12).map((m) => (
          <Poster key={m.id} t={m} sizes="80px" />
        ))}
      </div>
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-popover/95 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-3.5">
          <Search className="size-4 text-muted-foreground" />
          <span className="text-sm">
            {query}
            <span className="ml-0.5 inline-block h-4 w-px animate-pulse bg-foreground align-middle" />
          </span>
          <kbd className="ml-auto rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">ESC</kbd>
        </div>
        <div className="p-2">
          {rows.map((r) => (
            <div key={r.label}>
              <p className="px-2 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{r.label}</p>
              {r.items.map((t, i) => (
                <div key={t.id} className={cn("flex items-center gap-3 rounded-lg px-2 py-1.5", r.label === "Movies" && i === 0 && "bg-white/[0.07]")}>
                  <Poster t={t} className="w-7 rounded" sizes="40px" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{t.title}</p>
                    <p className="text-[11px] text-muted-foreground">{t.year}</p>
                  </div>
                  {t.rating ? (
                    <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Star className="size-3 fill-star text-star" /> {t.rating.toFixed(1)}
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function DetailScreen({ movie, similar }: { movie: LandingTitle; similar: LandingTitle[] }) {
  return (
    <div className="absolute inset-0">
      <div className="absolute inset-x-0 top-0 h-[58%]">
        {movie.backdrop && <Image src={movie.backdrop} alt="" fill sizes="700px" className="object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
        <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-background shadow-2xl">
          <Play className="ml-0.5 size-6 fill-current" />
        </span>
      </div>
      <div className="absolute inset-x-6 bottom-5 flex gap-4">
        <Poster t={movie} className="w-24 shrink-0 shadow-2xl" sizes="110px" />
        <div className="min-w-0 flex-1 space-y-2 pt-6">
          <p className="truncate text-xl font-semibold tracking-tight">{movie.title}</p>
          <div className="flex flex-wrap gap-1.5">
            {movie.genres?.slice(0, 3).map((g) => (
              <span key={g} className="rounded-full border border-white/10 px-2 py-0.5 text-[10px]">
                {g}
              </span>
            ))}
          </div>
          <div className="flex gap-2 pt-1">
            <span className="flex items-center gap-1 rounded-full bg-foreground px-3 py-1 text-[11px] font-semibold text-background">
              <Play className="size-3 fill-current" /> Trailer
            </span>
            <span className="flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-[11px] font-semibold">
              <Plus className="size-3" /> My List
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 pt-2">
            {similar.map((m) => (
              <Poster key={m.id} t={m} className="rounded-md" sizes="60px" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function ListScreen({ items }: { items: LandingTitle[] }) {
  return (
    <div className="absolute inset-0 p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <p className="text-xl font-semibold tracking-tight">
          My <span className="font-display font-normal italic text-brand-gradient">List</span>
        </p>
        <span className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
          <Check className="size-3" /> Synced
          <Laptop className="size-3.5" />
          <Smartphone className="size-3.5" />
        </span>
      </div>
      <div className="mt-4 grid grid-cols-5 gap-2 sm:mt-5 sm:gap-3">
        {items.slice(0, 10).map((t) => (
          <div key={`${t.kind}${t.id}`} className="relative">
            <Poster t={t} sizes="110px" />
            <span className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-black/60 backdrop-blur">
              <Heart className="size-3 fill-brand-2 text-brand-2" />
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
