import type React from "react"
import Image from "next/image"
import Link from "next/link"
import { Star } from "lucide-react"
import { HeroSearch } from "@/components/landing/hero-search"
import { Serif } from "@/components/landing/section-heading"

export interface RingPoster {
  key: string
  src: string
  alt: string
}

export function Hero({ posters, suggestions }: { posters: RingPoster[]; suggestions: string[] }) {
  return (
    <section className="relative isolate overflow-hidden pt-32 sm:pt-40">
      <Aurora />
      {/* dotted grid */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(oklch(1_0_0/0.07)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(70%_60%_at_50%_30%,#000,transparent)]" />

      <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
        <div className="mx-auto inline-flex animate-fade-in-up items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs text-muted-foreground backdrop-blur">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
          </span>
          Live charts for movies and anime
        </div>

        <h1
          className="mt-7 animate-fade-in-up text-[clamp(3.1rem,10vw,8rem)] font-semibold leading-[0.9] tracking-[-0.055em]"
          style={{ animationDelay: "80ms" }}
        >
          Stop scrolling.
          <br />
          <Serif className="tracking-[-0.03em]">Start watching.</Serif>
        </h1>

        <p
          className="mx-auto mt-7 max-w-xl animate-fade-in-up text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg"
          style={{ animationDelay: "160ms" }}
        >
          Trending charts, trailers and one watchlist for every movie and anime, in an app that&apos;s free forever.
        </p>

        <div className="mt-9 animate-fade-in-up" style={{ animationDelay: "240ms" }}>
          <HeroSearch suggestions={suggestions} />
        </div>

        <div
          className="mt-6 flex animate-fade-in-up flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground"
          style={{ animationDelay: "320ms" }}
        >
          <span className="flex items-center gap-1.5">
            <Star className="size-3.5 fill-star text-star" /> Ratings from TMDB &amp; AniList
          </span>
          <span className="hidden size-1 rounded-full bg-white/20 sm:block" />
          <span>No ads</span>
          <span className="hidden size-1 rounded-full bg-white/20 sm:block" />
          <Link href="/auth" className="underline-offset-4 transition-colors hover:text-foreground hover:underline">
            Already a member? Sign in
          </Link>
        </div>
      </div>

      <PosterRing posters={posters} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
    </section>
  )
}

function Aurora() {
  return (
    <div aria-hidden className="absolute inset-0 -z-20 overflow-hidden">
      <div className="absolute -left-[10%] -top-[20%] h-[70%] w-[55%] animate-aurora rounded-full bg-brand/25 blur-[130px]" />
      <div
        className="absolute -right-[10%] top-[5%] h-[65%] w-[50%] animate-aurora rounded-full bg-brand-2/25 blur-[130px]"
        style={{ animationDelay: "-6s" }}
      />
      <div
        className="absolute bottom-[0%] left-[30%] h-[45%] w-[40%] animate-aurora rounded-full bg-[oklch(0.55_0.18_290/0.22)] blur-[140px]"
        style={{ animationDelay: "-12s" }}
      />
    </div>
  )
}

/** A slowly turning 3D ring of posters (pure CSS). */
function PosterRing({ posters }: { posters: RingPoster[] }) {
  const n = posters.length
  if (n < 8) return <div className="h-24" />
  return (
    <div
      aria-hidden
      className="relative mt-10 h-[calc(var(--w)*2.35_+_3rem)] [--w:7rem] [mask-image:linear-gradient(to_right,transparent,#000_14%,#000_86%,transparent)] [perspective-origin:50%_10%] [perspective:1800px] sm:mt-16 sm:[--w:9rem] lg:[--w:10.5rem]"
      style={{ "--n": n } as React.CSSProperties}
    >
      <div className="absolute left-1/2 top-6 aspect-[2/3] w-[var(--w)] -translate-x-1/2 animate-ring [--r:calc(var(--w)*var(--n)/6.2832*1.06)] [--ring-tilt:-7deg] [transform-style:preserve-3d]">
        {posters.map((p, i) => (
          <div
            key={p.key}
            className="reflect-below absolute inset-0 overflow-hidden rounded-xl bg-muted ring-1 ring-white/10 [backface-visibility:hidden]"
            style={{ transform: `rotateY(${(i * 360) / n}deg) translateZ(var(--r))` }}
          >
            <Image src={p.src} alt="" fill sizes="(max-width: 640px) 120px, 180px" priority={i < 3 || i > n - 3} className="object-cover" />
          </div>
        ))}
      </div>
      {/* floor glow */}
      <div className="absolute inset-x-0 bottom-6 mx-auto h-24 w-2/3 rounded-[100%] bg-brand/20 blur-3xl" />
    </div>
  )
}
