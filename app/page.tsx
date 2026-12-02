import type React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, Check, Clapperboard, Sparkles, Star } from "lucide-react"
import { GithubIcon } from "@/components/brand/github-icon"
import { LandingNav } from "@/components/landing-nav"
import { LandingCta } from "@/components/landing-cta"
import { SiteFooter } from "@/components/site-footer"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Hero, type RingPoster } from "@/components/landing/hero"
import { TopTen } from "@/components/landing/top-ten"
import { MoodPicker } from "@/components/landing/mood-picker"
import { FeatureStory } from "@/components/landing/feature-story"
import { RevealObserver, Spotlight } from "@/components/landing/effects"
import { SectionHeading, Serif } from "@/components/landing/section-heading"
import { MOODS, titleHref, type LandingTitle, type MoodId } from "@/components/landing/types"
import { getMoviesByGenre, getTrendingMovies, type Movie } from "@/lib/tmdb-actions"
import type { AniListMedia } from "@/lib/anilist-actions"
import { getAnimeList } from "@/lib/anime-catalog"
import { animeTitle, withoutAnimeDuplicates } from "@/lib/anime-match"
import { genreNames, plainText, tmdbImage, yearOf } from "@/lib/genres"

// Rebuild the landing page at most once an hour with fresh charts
export const revalidate = 3600

const clip = (text: string | undefined, max = 220) => (text && text.length > max ? `${text.slice(0, max).trimEnd()}…` : text)

function fromMovie(m: Movie): LandingTitle {
  return {
    id: m.id,
    kind: "movie",
    title: m.title,
    poster: tmdbImage(m.poster_path, "w342"),
    backdrop: m.backdrop_path ? tmdbImage(m.backdrop_path, "w1280") : null,
    rating: m.vote_average || null,
    year: yearOf(m.release_date),
    genres: genreNames(m.genre_ids, 3),
    overview: clip(m.overview),
  }
}

function fromAnime(a: AniListMedia): LandingTitle {
  return {
    id: a.id,
    kind: "anime",
    title: animeTitle(a),
    poster: a.coverImage?.extraLarge || a.coverImage?.large || "",
    backdrop: a.bannerImage ?? null,
    rating: a.averageScore ? a.averageScore / 10 : null,
    year: a.seasonYear ? String(a.seasonYear) : yearOf(a.startDate?.year),
    genres: a.genres?.slice(0, 3) ?? [],
    overview: clip(plainText(a.description)),
  }
}

async function loadData() {
  const [trending, animeRaw, ...moodLists] = await Promise.all([
    getTrendingMovies("week").catch((): Movie[] => []),
    getAnimeList("trending", 16).catch((): AniListMedia[] => []),
    ...MOODS.map((m) => getMoviesByGenre(m.genre).catch((): Movie[] => [])),
  ])

  const animeList = (animeRaw as AniListMedia[]).slice(0, 16)
  // Anime films trending on TMDB are shown once, as anime
  const movies = withoutAnimeDuplicates(trending as Movie[], animeList).filter((m) => m.poster_path).map(fromMovie)
  const anime = animeList.map(fromAnime).filter((a) => a.poster)

  const moods: Partial<Record<MoodId, LandingTitle[]>> = {}
  MOODS.forEach((mood, i) => {
    const list = (moodLists[i] as Movie[]).filter((m) => m.poster_path).map(fromMovie)
    // Lead with a title that has a backdrop for the featured card
    const lead = list.findIndex((t) => t.backdrop)
    if (lead > 0) list.unshift(...list.splice(lead, 1))
    moods[mood.id] = list.slice(0, 5)
  })

  return { movies, anime, moods }
}

export default async function LandingPage() {
  const { movies, anime, moods } = await loadData()

  // Interleave movies and anime around the hero ring
  const ring: RingPoster[] = []
  for (let i = 0; ring.length < 16 && (i < movies.length || i < anime.length); i++) {
    if (movies[i]) ring.push({ key: `m${movies[i].id}`, src: movies[i].poster, alt: movies[i].title })
    if (anime[i] && ring.length < 16 && i % 2 === 0) ring.push({ key: `a${anime[i].id}`, src: anime[i].poster, alt: anime[i].title })
  }
  const suggestions = [...movies.slice(0, 4), ...anime.slice(0, 3)].map((t) => t.title).filter((t) => t.length <= 32)

  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <RevealObserver />
      <LandingNav />
      <main>
        <Hero posters={ring} suggestions={suggestions} />
        <GenreMarquee />
        <TopTen items={movies} />
        <Worlds movies={movies} anime={anime} />
        <MoodPicker titles={moods} />
        <FeatureStory movies={movies} anime={anime} />
        <AnimeSpotlight anime={anime} />
        <Pricing />
        <Faq />
        <FinalCta posters={[...movies.slice(0, 3), ...anime.slice(0, 2)]} />
      </main>
      <Wordmark />
      <SiteFooter />
    </div>
  )
}

/* ───────────────────────── Genre marquee ───────────────────────── */

const GENRES_A = ["Sci‑Fi", "Shōnen", "Thriller", "Romance", "Isekai", "Noir", "Slice of Life", "Heist", "Mecha", "Horror"]
const GENRES_B = ["Fantasy", "Mystery", "Comedy", "Seinen", "Documentary", "Action", "Sports", "Western", "Psychological", "Drama"]

function GenreMarquee() {
  return (
    <section aria-hidden className="relative space-y-3 overflow-hidden border-y border-white/[0.06] bg-white/[0.015] py-8 mask-fade-x">
      <MarqueeRow words={GENRES_A} className="font-display text-5xl italic text-foreground/85 sm:text-7xl" />
      <MarqueeRow words={GENRES_B} reverse className="text-4xl font-semibold uppercase tracking-tight text-outline sm:text-6xl" />
    </section>
  )
}

function MarqueeRow({ words, reverse, className }: { words: string[]; reverse?: boolean; className?: string }) {
  const content = (
    <div className="flex shrink-0 items-center">
      {words.map((w) => (
        <span key={w} className="flex items-center">
          <span className="whitespace-nowrap px-6 sm:px-8">{w}</span>
          <span className="text-2xl not-italic text-brand [-webkit-text-stroke:0] sm:text-3xl">✦</span>
        </span>
      ))}
    </div>
  )
  return (
    <div
      className={`flex w-max animate-marquee-x ${reverse ? "[animation-direction:reverse]" : ""} ${className}`}
      style={{ "--marquee-duration": reverse ? "55s" : "45s" } as React.CSSProperties}
    >
      {content}
      {content}
    </div>
  )
}

/* ───────────────────────── Two worlds ───────────────────────── */

function Worlds({ movies, anime }: { movies: LandingTitle[]; anime: LandingTitle[] }) {
  if (movies.length < 4 || anime.length < 4) return null
  const panels = [
    {
      href: "/home",
      icon: Clapperboard,
      label: "Movies",
      body: "Blockbusters, festival darlings and cult classics, with trailers, box office and cast.",
      chips: ["Weekly charts", "Trailers", "Box office"],
      bg: movies.find((m) => m.backdrop)?.backdrop,
      fan: movies.slice(1, 4),
    },
    {
      href: "/anime",
      icon: Sparkles,
      label: "Anime",
      body: "Seasonal hits and all-time greats from AniList, with characters, studios and scores.",
      chips: ["Seasonal trending", "Characters", "Studios"],
      bg: anime.find((a) => a.backdrop)?.backdrop,
      fan: anime.slice(1, 4),
    },
  ]

  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-reveal>
          <SectionHeading
            align="center"
            eyebrow="Two worlds"
            title={
              <>
                Movies and anime, <Serif>finally together</Serif>
              </>
            }
            description="Most apps make you pick a side. StreamFlux puts both in one place, with one search and one list."
          />
        </div>

        <div className="mt-14 flex flex-col gap-4 lg:h-[560px] lg:flex-row" data-reveal>
          {panels.map((p) => {
            const Icon = p.icon
            return (
              <Link
                key={p.label}
                href={p.href}
                className="group relative flex min-h-[440px] flex-1 overflow-hidden rounded-[2rem] bg-muted ring-1 ring-white/10 transition-[flex-grow] duration-700 ease-[cubic-bezier(.22,1,.36,1)] lg:hover:flex-[1.6]"
              >
                {p.bg && (
                  <Image
                    src={p.bg}
                    alt=""
                    fill
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-cover opacity-70 transition-all duration-1000 group-hover:scale-105 group-hover:opacity-90"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/10" />

                {/* fanned posters */}
                <div className="absolute right-10 top-6 h-40 w-28 sm:right-16 sm:top-10 sm:h-52 sm:w-36">
                  {p.fan.map((t, i) => (
                    <div
                      key={t.id}
                      className="absolute inset-0 overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/15 transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] [transform:translateX(var(--x0))_rotate(var(--r0))] group-hover:[transform:translateX(var(--x1))_rotate(var(--r1))]"
                      style={
                        {
                          "--r0": `${(i - 1) * 6}deg`,
                          "--x0": `${(i - 1) * 10}px`,
                          "--r1": `${(i - 1) * 14}deg`,
                          "--x1": `${(i - 1) * 46}px`,
                          zIndex: i === 1 ? 2 : 1,
                        } as React.CSSProperties
                      }
                    >
                      <Image src={t.poster} alt="" fill sizes="150px" className="object-cover" />
                    </div>
                  ))}
                </div>

                <div className="relative mt-auto w-full p-7 sm:p-10">
                  <span className="grid size-12 place-items-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-5 flex items-center gap-3 text-5xl font-semibold tracking-[-0.04em] sm:text-6xl">
                    {p.label}
                    <ArrowUpRight className="size-8 opacity-0 transition-all duration-500 group-hover:translate-x-1 group-hover:opacity-100" />
                  </h3>
                  <p className="mt-3 max-w-md text-base text-foreground/75">{p.body}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {p.chips.map((c) => (
                      <span key={c} className="rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-xs font-medium backdrop-blur">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── Anime spotlight ───────────────────────── */

function AnimeSpotlight({ anime }: { anime: LandingTitle[] }) {
  const lead = anime.find((a) => a.backdrop)
  if (!lead?.backdrop) return null
  const rest = anime.filter((a) => a.id !== lead.id).slice(0, 4)
  const rank = (t: LandingTitle) => anime.indexOf(t) + 1

  return (
    <section id="anime" className="scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6" data-reveal>
          <SectionHeading
            eyebrow="Anime"
            title={
              <>
                This season&apos;s <Serif>obsessions</Serif>
              </>
            }
            description="Trending on AniList right now. Scores, studios and characters are one tap away."
          />
          <Link
            href="/anime"
            className="group flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Explore anime <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2" data-reveal>
          <Link
            href={titleHref(lead)}
            className="group relative flex min-h-[440px] overflow-hidden rounded-[2rem] bg-muted ring-1 ring-white/10 sm:col-span-2 lg:row-span-2"
          >
            <Image
              src={lead.backdrop}
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-1000 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/0" />
            <div className="relative mt-auto flex w-full items-end gap-5 p-6 sm:p-8">
              <div className="relative hidden aspect-[2/3] w-28 shrink-0 overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/15 sm:block">
                <Image src={lead.poster} alt={lead.title} fill sizes="120px" className="object-cover" />
              </div>
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-gradient px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                  #{rank(lead)} trending
                </span>
                <h3 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{lead.title}</h3>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-foreground/80">
                  {lead.rating ? (
                    <span className="flex items-center gap-1">
                      <Star className="size-4 fill-star text-star" /> {lead.rating.toFixed(1)}
                    </span>
                  ) : null}
                  {lead.genres?.map((g) => (
                    <span key={g}>{g}</span>
                  ))}
                </div>
                {lead.overview && (
                  <p className="mt-3 hidden max-w-lg text-sm leading-relaxed text-foreground/70 sm:line-clamp-2">{lead.overview}</p>
                )}
              </div>
            </div>
          </Link>

          {rest.map((a) => (
            <Link
              key={a.id}
              href={titleHref(a)}
              className="group relative flex min-h-[210px] overflow-hidden rounded-[1.5rem] bg-muted ring-1 ring-white/10"
            >
              <Image
                src={a.backdrop || a.poster}
                alt=""
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-1000 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              <span className="absolute left-4 top-4 rounded-full bg-black/45 px-2 py-0.5 font-mono text-[11px] text-foreground/85 backdrop-blur">#{rank(a)}</span>
              <div className="relative mt-auto w-full p-4">
                <p className="truncate font-semibold">{a.title}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-foreground/70">
                  {a.rating ? (
                    <>
                      <Star className="size-3 fill-star text-star" /> {a.rating.toFixed(1)}
                    </>
                  ) : null}
                  {a.genres?.[0] && <span>· {a.genres[0]}</span>}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── Pricing ───────────────────────── */

const INCLUDED = [
  "Daily and weekly trending charts",
  "Trailers, ratings, cast and recommendations",
  "Unlimited My List, synced to your account",
  "Movies from TMDB, anime from AniList",
  "⌘K search across everything",
  "No ads",
]

function Pricing() {
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div data-reveal>
          <SectionHeading
            eyebrow="Pricing"
            title={
              <>
                One plan. <Serif>Zero</Serif> dollars.
              </>
            }
            description="No trials, no tiers, no credit card. Create an account and everything is unlocked from day one."
          />
        </div>

        <div data-reveal style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
          <Spotlight className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-card/60 p-8 sm:p-10">
            <div className="absolute -right-24 -top-24 size-64 rounded-full bg-brand/20 blur-3xl" />
            <div className="relative flex items-center justify-between">
              <p className="text-sm font-semibold">StreamFlux</p>
              <span className="rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-medium text-brand">Free forever</span>
            </div>
            <p className="relative mt-6 flex items-end gap-2">
              <span className="font-display text-8xl leading-none tracking-tight">$0</span>
              <span className="pb-2 text-muted-foreground">/ forever</span>
            </p>
            <ul className="relative mt-8 grid gap-3 sm:grid-cols-2">
              {INCLUDED.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-foreground/85">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand-gradient">
                    <Check className="size-3 text-primary-foreground" strokeWidth={3} />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/auth?mode=signup"
              className="relative mt-10 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground text-[15px] font-semibold text-background transition-transform hover:scale-[1.01]"
            >
              Create your free account <ArrowRight className="size-4" />
            </Link>
          </Spotlight>
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── FAQ ───────────────────────── */

const FAQ = [
  {
    q: "Can I watch full movies on StreamFlux?",
    a: "StreamFlux is a discovery app. It helps you find what to watch with trailers, ratings, cast and recommendations, but it doesn't host or stream full titles.",
  },
  { q: "Is it really free?", a: "Yes. Create an account with your email to save titles to My List, sync it across devices and personalise your profile." },
  {
    q: "Where does the data come from?",
    a: "Movie information comes from The Movie Database (TMDB) and anime information comes from AniList, with TMDB filling in the few anime AniList doesn't list. Both are refreshed regularly.",
  },
  {
    q: "Is my data safe?",
    a: "Your list and profile are stored in Google Firebase and protected by rules that only let you read and change your own data.",
  },
  {
    q: "Is StreamFlux open source?",
    a: "Yes. The full source code is public on GitHub, so you can see exactly how it works.",
  },
]

function Faq() {
  return (
    <section id="faq" className="scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:px-8">
        <div data-reveal>
          <SectionHeading
            eyebrow="FAQ"
            title={
              <>
                Questions, <Serif>answered</Serif>
              </>
            }
          />
          <a
            href="https://github.com/nathija-nimantha/StreamFlux"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <GithubIcon className="size-4" /> View the source on GitHub
          </a>
        </div>
        <div data-reveal>
          <Accordion type="single" collapsible className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
            {FAQ.map((f) => (
              <AccordionItem key={f.q} value={f.q} className="border-0">
                <AccordionTrigger className="py-6 text-left text-lg font-medium hover:no-underline">{f.q}</AccordionTrigger>
                <AccordionContent className="pb-6 text-base leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────── Final CTA ───────────────────────── */

function FinalCta({ posters }: { posters: LandingTitle[] }) {
  return (
    <section className="px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
      <div
        className="grain group relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] border border-white/10 bg-card/40 px-6 pb-16 pt-12 text-center sm:pb-20"
        data-reveal
      >
        <div className="absolute -left-20 -top-32 size-[420px] animate-aurora rounded-full bg-brand/25 blur-[120px]" />
        <div className="absolute -bottom-32 -right-20 size-[420px] animate-aurora rounded-full bg-brand-2/25 blur-[120px]" style={{ animationDelay: "-9s" }} />

        <div className="relative mx-auto h-48 w-full max-w-md sm:h-60">
          {posters.map((t, i) => {
            const offset = i - (posters.length - 1) / 2
            return (
              <div
                key={`${t.kind}${t.id}`}
                className="absolute bottom-0 left-1/2 aspect-[2/3] w-24 overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/15 transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] [transform:translateX(calc(-50%_+_var(--x0)))_rotate(var(--r0))] group-hover:[transform:translateX(calc(-50%_+_var(--x1)))_translateY(-8px)_rotate(var(--r1))] sm:w-32"
                style={
                  {
                    "--x0": `${offset * 44}px`,
                    "--r0": `${offset * 7}deg`,
                    "--x1": `${offset * 70}px`,
                    "--r1": `${offset * 11}deg`,
                    zIndex: 10 - Math.abs(offset),
                  } as React.CSSProperties
                }
              >
                <Image src={t.poster} alt="" fill sizes="130px" className="object-cover" />
              </div>
            )
          })}
        </div>

        <h2 className="relative mx-auto mt-12 max-w-3xl text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-balance sm:text-6xl">
          Your next favorite is <Serif>already trending.</Serif>
        </h2>
        <p className="relative mx-auto mt-5 max-w-lg text-base text-muted-foreground sm:text-lg">Join for free and build a list worth watching.</p>
        <div className="relative mt-9 flex justify-center">
          <LandingCta secondary={false} />
        </div>
      </div>
    </section>
  )
}

function Wordmark() {
  return (
    <div aria-hidden className="pointer-events-none -mb-16 select-none overflow-hidden px-[2vw] pt-6">
      <p className="bg-gradient-to-b from-white/[0.12] to-transparent bg-clip-text pr-[0.06em] text-center text-[18.5vw] font-semibold leading-[0.82] tracking-[-0.07em] text-transparent">
        StreamFlux
      </p>
    </div>
  )
}
