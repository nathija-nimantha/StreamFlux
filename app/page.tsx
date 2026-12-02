import Image from "next/image"
import { Command, Film, Heart, PlayCircle, Sparkles, Star, TrendingUp } from "lucide-react"
import { LandingNav } from "@/components/landing-nav"
import { LandingCta } from "@/components/landing-cta"
import { PosterCard } from "@/components/poster-card"
import { MediaRail, RailItem } from "@/components/media-rail"
import { SiteFooter } from "@/components/site-footer"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { getTrendingMovies, type Movie } from "@/lib/tmdb-actions"
import { getPopularAnime, type AniListMedia } from "@/lib/anilist-actions"
import { genreNames, tmdbImage, yearOf } from "@/lib/genres"

// Rebuild the landing page at most once an hour with fresh posters
export const revalidate = 3600

async function loadPosters() {
  const [movies, anime] = await Promise.all([
    getTrendingMovies("week").catch((): Movie[] => []),
    getPopularAnime(1, 20).catch((): AniListMedia[] => []),
  ])
  return { movies, anime }
}

export default async function LandingPage() {
  const { movies, anime } = await loadPosters()

  const posters = [
    ...movies.filter((m) => m.poster_path).map((m) => ({ key: `m${m.id}`, src: tmdbImage(m.poster_path, "w342"), alt: m.title })),
    ...anime
      .filter((a) => a.coverImage?.large)
      .map((a) => ({ key: `a${a.id}`, src: a.coverImage!.large!, alt: a.title.english || a.title.romaji || "Anime poster" })),
  ]
  // interleave movie/anime posters into 5 columns
  const columns = Array.from({ length: 5 }, (_, c) => posters.filter((_, i) => i % 5 === c))
  const top10 = movies.slice(0, 10)

  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <LandingNav />

      {/* ───────────── Hero ───────────── */}
      <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden">
        <PosterWall columns={columns} />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_20%_40%,oklch(0.13_0.01_275/0.95),oklch(0.13_0.01_275/0.55)_60%,transparent)]" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-t from-background to-transparent" />
        <div className="absolute -left-40 top-1/4 -z-10 size-[520px] rounded-full bg-brand/20 blur-[140px]" />

        <div className="mx-auto w-full max-w-7xl px-4 pb-20 pt-32 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-8">
            <div className="inline-flex animate-fade-in-up items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-1 pr-3 text-xs text-muted-foreground backdrop-blur">
              <span className="rounded-full bg-brand-gradient px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
                New
              </span>
              Movies and anime, now in one place
            </div>
            <h1
              className="animate-fade-in-up text-5xl font-semibold leading-[0.98] tracking-tight text-balance sm:text-7xl lg:text-[5.5rem]"
              style={{ animationDelay: "80ms" }}
            >
              Find your next
              <br />
              <span className="font-display text-[1.12em] font-normal italic text-brand-gradient pr-2">obsession.</span>
            </h1>
            <p
              className="max-w-xl animate-fade-in-up text-lg leading-relaxed text-muted-foreground text-pretty sm:text-xl"
              style={{ animationDelay: "160ms" }}
            >
              Live trending charts, trailers, cast and recommendations for every movie and anime, with a watchlist
              that follows you to every device.
            </p>
            <div className="animate-fade-in-up" style={{ animationDelay: "240ms" }}>
              <LandingCta />
            </div>
            <div
              className="flex animate-fade-in-up items-center gap-6 pt-2 text-xs text-muted-foreground"
              style={{ animationDelay: "320ms" }}
            >
              <span className="flex items-center gap-1.5">
                <Star className="size-3.5 fill-star text-star" /> Ratings from TMDB &amp; AniList
              </span>
              <span className="hidden items-center gap-1.5 sm:flex">
                <Heart className="size-3.5 text-brand-2" /> Free, synced watchlist
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Features ───────────── */}
      <section id="features" className="relative mx-auto max-w-7xl scroll-mt-24 px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
        <SectionHeading
          eyebrow="Why StreamFlux"
          title={
            <>
              Everything you need to decide <span className="font-display italic font-normal text-brand-gradient">what to watch</span>
            </>
          }
          lead="No more jumping between tabs. Discovery, details and your list, in one beautifully fast app."
        />

        <div className="mt-14 grid gap-4 md:grid-cols-6 md:grid-rows-[auto_auto]">
          {/* Trending chart tile */}
          <FeatureTile className="md:col-span-4" icon={TrendingUp} title="Live trending charts" text="See what the world is watching today and this week, then filter by genre, rating and year.">
            <ol className="mt-6 grid gap-2 sm:grid-cols-2">
              {top10.slice(0, 4).map((m, i) => (
                <li key={m.id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] p-2">
                  <span className="w-6 text-center font-display text-2xl italic text-brand-gradient">{i + 1}</span>
                  <div className="relative h-12 w-9 shrink-0 overflow-hidden rounded-md bg-muted">
                    {m.poster_path && <Image src={tmdbImage(m.poster_path, "w185")} alt="" fill sizes="36px" className="object-cover" />}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{m.title}</p>
                    <p className="text-xs text-muted-foreground">{[yearOf(m.release_date), genreNames(m.genre_ids, 1)[0]].filter(Boolean).join(" · ")}</p>
                  </div>
                </li>
              ))}
            </ol>
          </FeatureTile>

          <FeatureTile className="md:col-span-2" icon={Command} title="Search at the speed of thought" text="Press ⌘K anywhere and find any movie or anime as you type.">
            <div className="mt-6 rounded-xl border border-white/10 bg-background/60 p-3 text-sm shadow-2xl">
              <div className="flex items-center gap-2 border-b border-white/[0.06] pb-2 text-muted-foreground">
                <Command className="size-4" /> dune<span className="h-4 w-px animate-pulse bg-foreground" />
              </div>
              <div className="space-y-1 pt-2">
                {["Dune: Part Two", "Dune", "Dune: Prophecy"].map((t, i) => (
                  <div key={t} className={`rounded-md px-2 py-1.5 ${i === 0 ? "bg-white/[0.07]" : "text-muted-foreground"}`}>
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </FeatureTile>

          <FeatureTile className="md:col-span-2" icon={Sparkles} title="Anime, first-class" text="Characters, studios and recommendations straight from AniList.">
            <div className="relative mt-6 h-36">
              {anime.slice(0, 3).map((a, i) => (
                <div
                  key={a.id}
                  className="absolute top-0 h-36 w-24 overflow-hidden rounded-lg shadow-2xl ring-1 ring-white/10"
                  style={{ left: `${i * 26}%`, transform: `rotate(${(i - 1) * 6}deg) translateY(${i === 1 ? -6 : 4}px)`, zIndex: i === 1 ? 2 : 1 }}
                >
                  {a.coverImage?.large && <Image src={a.coverImage.large} alt="" fill sizes="96px" className="object-cover" />}
                </div>
              ))}
            </div>
          </FeatureTile>

          <FeatureTile className="md:col-span-2" icon={Heart} title="One list, every device" text="Save titles once and pick up on your phone, laptop or TV browser.">
            <ul className="mt-6 space-y-2">
              {movies.slice(4, 7).map((m, i) => (
                <li key={m.id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] p-2 pr-3">
                  <div className="relative h-10 w-7 shrink-0 overflow-hidden rounded bg-muted">
                    {m.poster_path && <Image src={tmdbImage(m.poster_path, "w185")} alt="" fill sizes="28px" className="object-cover" />}
                  </div>
                  <p className="min-w-0 flex-1 truncate text-sm">{m.title}</p>
                  <Heart className={`size-4 ${i < 2 ? "fill-brand-2 text-brand-2" : "text-muted-foreground"}`} />
                </li>
              ))}
            </ul>
          </FeatureTile>

          <FeatureTile className="md:col-span-2" icon={PlayCircle} title="Trailers, cast & more" text="Watch trailers in one tap and dive into cast, budgets and similar titles.">
            {movies.find((m) => m.backdrop_path) && (
              <div className="relative mt-6 aspect-video overflow-hidden rounded-xl ring-1 ring-white/10">
                <Image
                  src={tmdbImage(movies.slice(1).find((m) => m.backdrop_path)?.backdrop_path, "w780")}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 90vw, 30vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 grid place-items-center bg-black/30">
                  <span className="grid size-14 place-items-center rounded-full bg-white/90 text-background shadow-2xl transition-transform duration-300 group-hover:scale-110">
                    <PlayCircle className="size-7" />
                  </span>
                </div>
              </div>
            )}
          </FeatureTile>
        </div>
      </section>

      {/* ───────────── Trending ───────────── */}
      <section id="trending" className="scroll-mt-24 pb-8">
        <div className="mx-auto mb-10 max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="This week" title="Trending now" lead="Updated hourly from TMDB." align="left" />
        </div>
        <MediaRail title="" contained empty={top10.length === 0}>
          {top10.map((m, i) => (
            <RailItem key={m.id} className="sm:w-[200px] lg:w-[220px]">
              <PosterCard
                href={`/movie/${m.id}`}
                title={m.title}
                image={tmdbImage(m.poster_path, "w342")}
                rating={m.vote_average}
                year={yearOf(m.release_date)}
                meta={genreNames(m.genre_ids, 1)[0]}
                rank={i + 1}
                index={i}
              />
            </RailItem>
          ))}
        </MediaRail>
      </section>

      {/* ───────────── FAQ ───────────── */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="FAQ" title="Questions, answered" />
        <Accordion type="single" collapsible className="mt-10 divide-y divide-white/[0.06] rounded-2xl border border-white/[0.06] bg-card/40 px-6">
          {FAQ.map((f) => (
            <AccordionItem key={f.q} value={f.q} className="border-0">
              <AccordionTrigger className="py-5 text-base hover:no-underline">{f.q}</AccordionTrigger>
              <AccordionContent className="pb-5 text-[15px] leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* ───────────── Final CTA ───────────── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grain relative isolate overflow-hidden rounded-3xl border border-white/10 px-6 py-16 text-center sm:px-16 sm:py-24">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(80%_120%_at_50%_0%,oklch(0.82_0.15_70/0.35),transparent_60%),radial-gradient(60%_100%_at_100%_100%,oklch(0.7_0.2_15/0.35),transparent_60%)]" />
          <div className="absolute inset-0 -z-10 bg-card/60" />
          <h2 className="mx-auto max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Your next favourite is <span className="font-display italic font-normal">one click</span> away.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-muted-foreground">Create a free account in seconds. No credit card, no ads.</p>
          <div className="mt-8 flex justify-center">
            <LandingCta secondary={false} />
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}

const FAQ = [
  {
    q: "Can I watch full movies on StreamFlux?",
    a: "StreamFlux is a discovery app. It helps you find what to watch with trailers, ratings, cast and recommendations, but it doesn't host or stream full titles.",
  },
  { q: "Is it free?", a: "Yes. Create an account with your email to save titles to My List, sync it across devices and personalise your profile." },
  {
    q: "Where does the data come from?",
    a: "Movie information comes from The Movie Database (TMDB) and anime information comes from AniList. Both are refreshed regularly.",
  },
  {
    q: "Is my data safe?",
    a: "Your list and profile are stored in Google Firebase and protected by rules that only let you read and change your own data.",
  },
]

function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "center",
}: {
  eyebrow: string
  title: React.ReactNode
  lead?: string
  align?: "center" | "left"
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h2>
      {lead && <p className="mt-4 text-lg text-muted-foreground text-pretty">{lead}</p>}
    </div>
  )
}

function FeatureTile({
  icon: Icon,
  title,
  text,
  className = "",
  children,
}: {
  icon: typeof Film
  title: string
  text: string
  className?: string
  children?: React.ReactNode
}) {
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-b from-card to-card/40 p-6 transition-colors hover:border-white/[0.12] sm:p-8 ${className}`}
    >
      <div className="absolute -right-20 -top-20 size-56 rounded-full bg-brand/10 opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-100" />
      <span className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04]">
        <Icon className="size-5 text-brand" />
      </span>
      <h3 className="mt-5 text-lg font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{text}</p>
      {children}
    </div>
  )
}

function PosterWall({ columns }: { columns: { key: string; src: string; alt: string }[][] }) {
  if (columns.every((c) => c.length === 0)) {
    return <div className="absolute inset-0 -z-20 bg-[radial-gradient(80%_80%_at_80%_20%,oklch(0.3_0.08_40),transparent)]" />
  }
  return (
    <div className="pointer-events-none absolute inset-0 -z-20 overflow-hidden" aria-hidden="true">
      <div
        className="absolute -right-[20%] -top-[10%] grid h-[130%] w-[110%] grid-cols-3 gap-4 opacity-70 sm:-right-[8%] sm:w-[80%] sm:grid-cols-5 lg:w-[65%]"
        style={{ transform: "perspective(1400px) rotateX(14deg) rotateY(-16deg) rotateZ(6deg)" }}
      >
        {columns.map((col, c) => (
          <div key={c} className={c >= 3 ? "hidden sm:block" : ""}>
            <div className={`flex flex-col gap-4 ${c % 2 === 0 ? "animate-marquee-up" : "animate-marquee-down"}`} style={{ animationDuration: `${70 + c * 9}s` }}>
              {[...col, ...col].map((p, i) => (
                <div key={`${p.key}-${i}`} className="relative aspect-[2/3] w-full overflow-hidden rounded-xl ring-1 ring-white/10">
                  <Image src={p.src} alt="" fill priority={i < 3} sizes="(max-width: 640px) 30vw, 14vw" className="object-cover" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-background/10" />
      <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-transparent to-background" />
    </div>
  )
}
