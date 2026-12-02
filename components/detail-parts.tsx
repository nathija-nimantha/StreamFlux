"use client"

import type React from "react"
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
}

export function DetailHero({ backdrop, poster, eyebrow, title, subtitle, meta, genres, overview, trailerKey, favorite }: DetailHeroProps) {
  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10 h-[78vh] min-h-[560px]">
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
        <div className="mx-auto w-44 animate-fade-in-up sm:w-56 md:mx-0 md:w-full">
          <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-muted shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10">
            {poster ? <Image src={poster} alt={title} fill priority sizes="(max-width: 768px) 60vw, 300px" className="object-cover" /> : null}
          </div>
        </div>

        <div className="max-w-3xl space-y-5 text-center md:text-left">
          {eyebrow && (
            <p className="animate-fade-in-up text-[11px] font-semibold uppercase tracking-[0.2em] text-brand" style={{ animationDelay: "40ms" }}>
              {eyebrow}
            </p>
          )}
          <div className="animate-fade-in-up space-y-2" style={{ animationDelay: "80ms" }}>
            <h1 className="text-4xl font-semibold leading-[1.02] tracking-tight text-balance sm:text-6xl">{title}</h1>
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
          {overview && (
            <p
              className="mx-auto max-w-2xl animate-fade-in-up text-base leading-relaxed text-foreground/75 text-pretty sm:text-lg md:mx-0"
              style={{ animationDelay: "200ms" }}
            >
              {overview}
            </p>
          )}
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
    <aside className="rounded-2xl border border-white/[0.06] bg-card/50 p-6">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{title}</h2>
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

export function PeopleRail({ title, people }: { title: string; people: Person[] }) {
  if (people.length === 0) return null
  return (
    <MediaRail title={title}>
      {people.map((p) => (
        <RailItem key={p.id} className="w-[108px] sm:w-[128px] lg:w-[136px]">
          <div className="group text-center">
            <div className="relative mx-auto aspect-square w-full overflow-hidden rounded-full bg-muted ring-1 ring-white/10 transition-transform duration-500 group-hover:scale-[1.03]">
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
