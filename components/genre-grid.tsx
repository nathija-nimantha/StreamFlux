import Link from "next/link"
import { ArrowUpRight, Bomb, Drama, Ghost, Heart, Laugh, Rocket, Swords, Wand2 } from "lucide-react"
import { RailHeading } from "@/components/media-rail"
import { Serif } from "@/components/landing/section-heading"

const GENRES = [
  { id: 28, name: "Action", line: "Explosive", icon: Bomb, hue: 25 },
  { id: 878, name: "Sci-Fi", line: "Mind-bending", icon: Rocket, hue: 230 },
  { id: 35, name: "Comedy", line: "Feel-good", icon: Laugh, hue: 85 },
  { id: 27, name: "Horror", line: "Lights on", icon: Ghost, hue: 330 },
  { id: 10749, name: "Romance", line: "Swoon-worthy", icon: Heart, hue: 5 },
  { id: 14, name: "Fantasy", line: "Other worlds", icon: Wand2, hue: 290 },
  { id: 18, name: "Drama", line: "Hits hard", icon: Drama, hue: 200 },
  { id: 12, name: "Adventure", line: "Go further", icon: Swords, hue: 150 },
]

export function GenreGrid() {
  return (
    <section className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
      <div className="mb-5">
        <RailHeading
          eyebrow="Explore"
          title={
            <>
              Pick a <Serif>genre</Serif>
            </>
          }
        />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 xl:grid-cols-8">
        {GENRES.map(({ id, name, line, icon: Icon, hue }) => (
          <Link
            key={id}
            href={`/trending?genre=${id}`}
            className="group relative isolate flex aspect-[5/4] flex-col justify-between overflow-hidden rounded-2xl p-4 ring-1 ring-white/[0.08] transition-all duration-500 hover:-translate-y-1 hover:ring-white/25 sm:aspect-[4/5] sm:p-5"
            style={{ background: `linear-gradient(165deg, oklch(0.27 0.06 ${hue}), oklch(0.16 0.02 ${hue}) 70%)` }}
          >
            {/* glow that blooms on hover */}
            <span
              aria-hidden
              className="absolute -right-10 -top-10 -z-10 size-40 rounded-full opacity-60 blur-2xl transition-all duration-700 group-hover:scale-150 group-hover:opacity-100"
              style={{ background: `oklch(0.62 0.19 ${hue} / 0.6)` }}
            />
            <span className="flex items-center justify-between">
              <span className="grid size-9 place-items-center rounded-full bg-white/10 ring-1 ring-white/15 backdrop-blur">
                <Icon className="size-4 text-white" />
              </span>
              <ArrowUpRight className="size-4 text-white/0 transition-all duration-300 group-hover:text-white/80" />
            </span>
            <span>
              <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-white/55">{line}</span>
              <span className="mt-1 block font-display text-3xl italic leading-none text-white sm:text-[2.1rem]">{name}</span>
            </span>
            <Icon aria-hidden className="absolute -bottom-6 -right-6 -z-10 size-28 text-white/[0.06] transition-transform duration-700 group-hover:rotate-[-10deg] group-hover:scale-110" />
          </Link>
        ))}
      </div>
    </section>
  )
}
