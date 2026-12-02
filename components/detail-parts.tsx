"use client"

import type React from "react"
import { useState } from "react"
import Image from "next/image"
import { Check, Play, Plus, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { MediaRail, RailItem } from "@/components/media-rail"
import { useFavorite } from "@/hooks/use-favorite"
import type { FavoriteMovie } from "@/lib/favorites-store"
import { toast } from "@/hooks/use-toast"

interface DetailHeroProps {
  backdrop?: string
  poster?: string
  eyebrow?: string
  title: string
  subtitle?: string
  meta: React.ReactNode
  genres: string[]
  overview: string
  trailerKey?: string | null
  favorite: FavoriteMovie
  /** 0–10, shown as a ring on the poster */
  score?: number | null
}

export function DetailHero({ backdrop, poster, eyebrow, title, subtitle, meta, genres, overview, trailerKey, favorite, score }: DetailHeroProps) {
  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10 min-h-[560px]">
        {backdrop ? (
          <Image src={backdrop} alt="" fill priority sizes="100vw" className="animate-ken-burns object-cover object-[center_20%]" />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(80%_80%_at_70%_20%,oklch(0.35_0.08_40),transparent)]" />
        )}
        <div className="grain absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/50 to-transparent" />
      </div>

      <div className="mx-auto grid max-w-[1600px] items-end gap-8 px-4 pb-10 pt-28 sm:px-6 sm:pt-40 md:grid-cols-[240px_1fr] lg:grid-cols-[300px_1fr] lg:gap-12 lg:px-10">
        <div className="relative mx-auto w-44 animate-fade-in-up sm:w-56 md:mx-0 md:w-full">
          {/* soft glow of the poster's own colours */}
          {poster && (
            <div aria-hidden className="absolute inset-4 -z-10 opacity-70 blur-3xl">
              <Image src={poster} alt="" fill sizes="200px" className="object-cover" />
            </div>
          )}
          <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-muted shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/15">
            {poster ? <Image src={poster} alt={title} fill priority sizes="(max-width: 768px) 60vw, 300px" className="object-cover" /> : null}
          </div>
          {typeof score === "number" && score > 0 && <ScoreRing score={score} className="absolute -bottom-5 -right-5" />}
        </div>

        <div className="max-w-3xl space-y-5 text-center md:text-left">
          {eyebrow && (
            <p
              className="flex animate-fade-in-up items-center justify-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-brand md:justify-start"
              style={{ animationDelay: "40ms" }}
            >
              <span className="h-px w-6 bg-brand/60" aria-hidden />
              {eyebrow}
            </p>
          )}
          <div className="animate-fade-in-up space-y-2" style={{ animationDelay: "80ms" }}>
            <h1
              className={
                title.length > 40
                  ? "text-4xl font-semibold leading-[1.02] tracking-[-0.035em] text-balance sm:text-5xl"
                  : "text-[2.75rem] font-semibold leading-[0.98] tracking-[-0.04em] text-balance sm:text-6xl lg:text-7xl"
              }
            >
              {title}
            </h1>
            {subtitle && <p className="font-display text-xl italic text-foreground/70 sm:text-2xl">{subtitle}</p>}
          </div>
          <div
            className="flex animate-fade-in-up flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-foreground/80 md:justify-start"
            style={{ animationDelay: "120ms" }}
          >
            {meta}
          </div>
          {genres.length > 0 && (
            <div className="flex animate-fade-in-up flex-wrap justify-center gap-2 md:justify-start" style={{ animationDelay: "160ms" }}>
              {genres.map((g) => (
                <span key={g} className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-medium backdrop-blur">
                  {g}
                </span>
              ))}
            </div>
          )}
          {overview && <Overview text={overview} />}
          <div className="flex animate-fade-in-up flex-wrap justify-center gap-3 pt-1 md:justify-start" style={{ animationDelay: "240ms" }}>
            {trailerKey && <TrailerButton title={title} trailerKey={trailerKey} />}
            <FavoriteButton favorite={favorite} />
            <ShareButton title={title} />
          </div>
        </div>
      </div>
    </section>
  )
}

/** The synopsis, clamped when long (AniList descriptions can run to many paragraphs). */
function Overview({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false)
  const long = text.length > 380
  return (
    <div className="mx-auto max-w-2xl animate-fade-in-up md:mx-0" style={{ animationDelay: "200ms" }}>
      <p className={`text-base leading-relaxed text-foreground/75 text-pretty sm:text-lg ${long && !expanded ? "line-clamp-4" : ""}`}>{text}</p>
      {long && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="mt-2 text-sm font-semibold text-brand underline-offset-4 hover:underline"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  )
}

/** A circular 0–10 score, drawn with a conic gradient. */
export function ScoreRing({ score, className }: { score: number; className?: string }) {
  const pct = Math.max(0, Math.min(score / 10, 1)) * 100
  return (
    <div
      className={`grid size-[4.5rem] place-items-center rounded-full p-[5px] shadow-[0_16px_40px_-10px_rgba(0,0,0,0.9)] ${className ?? ""}`}
      style={{ background: `conic-gradient(var(--brand) 0%, var(--brand-2) ${pct}%, oklch(1 0 0 / 0.12) ${pct}% 100%)` }}
      role="img"
      aria-label={`Rated ${score.toFixed(1)} out of 10`}
    >
      <div className="grid size-full place-items-center rounded-full bg-background">
        <span className="font-display text-2xl italic leading-none">{score.toFixed(1)}</span>
      </div>
    </div>
  )
}

/** A large trailer thumbnail that opens the player. */
export function TrailerPreview({
  title,
  trailerKey,
  heading,
  cover,
}: {
  title: string
  trailerKey: string
  heading?: React.ReactNode
  /** Sharp wide art for the thumbnail; YouTube's own thumbnail is low-resolution */
  cover?: string | null
}) {
  return (
    <section className="px-4 sm:px-6 lg:px-0">
      {heading && <div className="mb-5">{heading}</div>}
      <Dialog>
        <DialogTrigger asChild>
          <button
            type="button"
            aria-label={`Play trailer for ${title}`}
            className="group relative block aspect-video w-full overflow-hidden rounded-[1.75rem] bg-muted ring-1 ring-white/10 transition-all duration-500 hover:ring-white/25"
          >
            <Image
              src={cover || `https://i.ytimg.com/vi/${encodeURIComponent(trailerKey)}/hqdefault.jpg`}
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 1100px"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20" />
            <span className="absolute inset-0 grid place-items-center">
              <span className="relative grid size-20 place-items-center rounded-full bg-white/15 ring-1 ring-white/30 backdrop-blur-md transition-transform duration-500 group-hover:scale-110">
                <span className="absolute inset-0 animate-ping rounded-full bg-white/10 [animation-duration:2.4s]" />
                <Play className="ml-1 size-8 fill-white text-white" />
              </span>
            </span>
            <span className="absolute bottom-5 left-6 text-left">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.22em] text-white/70">Official trailer</span>
              <span className="mt-1 block text-lg font-semibold text-white sm:text-xl">{title}</span>
            </span>
          </button>
        </DialogTrigger>
        <DialogContent className="w-[min(92vw,1100px)] max-w-none overflow-hidden border-white/10 bg-black p-0 sm:max-w-none">
          <DialogTitle className="sr-only">Trailer for {title}</DialogTitle>
          <div className="aspect-video w-full">
            <iframe
              title={`Trailer for ${title}`}
              src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(trailerKey)}?autoplay=1&rel=0`}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        </DialogContent>
      </Dialog>
    </section>
  )
}

export function TrailerButton({ title, trailerKey }: { title: string; trailerKey: string }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="lg" className="h-12 rounded-full px-7 text-[15px] font-semibold">
          <Play className="size-5 fill-current" />
          Watch trailer
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[min(92vw,1100px)] max-w-none overflow-hidden border-white/10 bg-black p-0 sm:max-w-none">
        <DialogTitle className="sr-only">Trailer for {title}</DialogTitle>
        <div className="aspect-video w-full">
          <iframe
            title={`Trailer for ${title}`}
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(trailerKey)}?autoplay=1&rel=0`}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="h-full w-full"
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}

function FavoriteButton({ favorite }: { favorite: FavoriteMovie }) {
  const { isFavorite, toggle } = useFavorite(favorite.id, favorite.category)
  return (
    <Button
      type="button"
      size="lg"
      variant="outline"
      aria-pressed={isFavorite}
      onClick={() => toggle(favorite)}
      className="h-12 rounded-full border-white/20 bg-white/10 px-6 text-[15px] font-semibold backdrop-blur-md hover:bg-white/20"
    >
      {isFavorite ? <Check className="size-5" /> : <Plus className="size-5" />}
      {isFavorite ? "In My List" : "My List"}
    </Button>
  )
}

function ShareButton({ title }: { title: string }) {
  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title, url })
      else {
        await navigator.clipboard.writeText(url)
        toast({ title: "Link copied", description: title })
      }
    } catch {
      // user cancelled
    }
  }
  return (
    <Button
      type="button"
      size="icon"
      variant="outline"
      aria-label="Share"
      onClick={share}
      className="size-12 rounded-full border-white/20 bg-white/10 backdrop-blur-md hover:bg-white/20"
    >
      <Share2 className="size-5" />
    </Button>
  )
}

export function MetaDot() {
  return <span className="size-1 rounded-full bg-foreground/30" aria-hidden />
}

export function FactsCard({ title = "Details", facts }: { title?: string; facts: [string, React.ReactNode][] }) {
  const visible = facts.filter(([, v]) => v !== null && v !== undefined && v !== "" && v !== false)
  if (visible.length === 0) return null
  return (
    <aside className="relative overflow-hidden rounded-[1.75rem] border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur lg:sticky lg:top-24">
      <div aria-hidden className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-brand/60 to-transparent" />
      <h2 className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand">
        <span className="h-px w-5 bg-brand/60" aria-hidden />
        {title}
      </h2>
      <dl className="mt-4 divide-y divide-white/[0.06]">
        {visible.map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-6 py-3 text-sm">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}

export interface Person {
  id: number
  name: string
  role?: string
  image?: string | null
}

export function PeopleRail({ title, eyebrow, people }: { title: React.ReactNode; eyebrow?: string; people: Person[] }) {
  if (people.length === 0) return null
  return (
    <MediaRail title={title} eyebrow={eyebrow}>
      {people.map((p) => (
        <RailItem key={p.id} className="w-[108px] sm:w-[128px] lg:w-[136px]">
          <div className="group text-center">
            <div className="relative mx-auto aspect-square w-full overflow-hidden rounded-full bg-muted ring-1 ring-white/10 ring-offset-4 ring-offset-background transition-all duration-500 group-hover:scale-[1.03] group-hover:ring-brand/60">
              {p.image ? (
                <Image src={p.image} alt={p.name} fill sizes="136px" className="object-cover" />
              ) : (
                <span className="grid h-full place-items-center text-2xl font-semibold text-muted-foreground">{p.name[0]}</span>
              )}
            </div>
            <p className="mt-3 truncate text-sm font-medium">{p.name}</p>
            {p.role && <p className="truncate text-xs text-muted-foreground">{p.role}</p>}
          </div>
        </RailItem>
      ))}
    </MediaRail>
  )
}
