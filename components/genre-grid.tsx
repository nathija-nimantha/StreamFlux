import Link from "next/link"
import { Bomb, Drama, Ghost, Heart, Laugh, Rocket, Swords, Wand2 } from "lucide-react"

const GENRES = [
  { id: 28, name: "Action", icon: Bomb, hue: 25 },
  { id: 878, name: "Sci-Fi", icon: Rocket, hue: 230 },
  { id: 35, name: "Comedy", icon: Laugh, hue: 85 },
  { id: 27, name: "Horror", icon: Ghost, hue: 330 },
  { id: 10749, name: "Romance", icon: Heart, hue: 5 },
  { id: 14, name: "Fantasy", icon: Wand2, hue: 290 },
  { id: 18, name: "Drama", icon: Drama, hue: 200 },
  { id: 12, name: "Adventure", icon: Swords, hue: 150 },
]

export function GenreGrid() {
  return (
    <section className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
      <div className="mb-4">
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">Explore</p>
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Browse by genre</h2>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-8">
        {GENRES.map(({ id, name, icon: Icon, hue }) => (
          <Link
            key={id}
            href={`/trending?genre=${id}`}
            className="group relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-xl p-4 ring-hairline transition-transform duration-300 hover:-translate-y-1 lg:aspect-[4/5]"
            style={{
              background: `radial-gradient(120% 90% at 100% 0%, oklch(0.55 0.16 ${hue} / 0.55), transparent 60%), linear-gradient(160deg, oklch(0.26 0.05 ${hue}), oklch(0.17 0.02 ${hue}))`,
            }}
          >
            <Icon className="size-6 text-white/80 transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110" />
            <span className="text-base font-semibold tracking-tight text-white">{name}</span>
            <Icon className="absolute -bottom-4 -right-4 size-24 text-white/[0.07] transition-transform duration-700 group-hover:scale-110" />
          </Link>
        ))}
      </div>
    </section>
  )
}
