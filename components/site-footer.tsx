import Link from "next/link"
import { Logo } from "@/components/brand/logo"

export function SiteFooter({ minimal = false }: { minimal?: boolean }) {
  return (
    <footer className="relative mt-24 border-t border-white/[0.06]">
      <div className="mx-auto max-w-[1600px] px-4 py-12 sm:px-6 lg:px-10">
        {!minimal && (
          <div className="flex flex-col justify-between gap-10 md:flex-row">
            <div className="max-w-sm space-y-4">
              <Logo />
              <p className="text-sm leading-relaxed text-muted-foreground">
                Discover what to watch next. Trending movies and anime, trailers and a watchlist that follows you everywhere.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-x-16 gap-y-3 text-sm sm:grid-cols-3">
              <FooterCol title="Browse" links={[["Movies", "/home"], ["Anime", "/anime"], ["Trending", "/trending"]]} />
              <FooterCol title="You" links={[["My List", "/favorites"], ["Profile", "/profile"], ["Search", "/search"]]} />
              <FooterCol
                title="Project"
                links={[
                  ["GitHub", "https://github.com/nathija-nimantha/StreamFlux"],
                  ["Security", "https://github.com/nathija-nimantha/StreamFlux/security"],
                ]}
              />
            </div>
          </div>
        )}
        <div className={`flex flex-col gap-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between ${minimal ? "" : "mt-12 border-t border-white/[0.06] pt-6"}`}>
          <p>© {new Date().getFullYear()} StreamFlux. For discovery only, no content is hosted here.</p>
          <p>
            Data from{" "}
            <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-foreground hover:underline">
              TMDB
            </a>{" "}
            and{" "}
            <a href="https://anilist.co" target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-foreground hover:underline">
              AniList
            </a>
            . This product uses the TMDB API but is not endorsed or certified by TMDB.
          </p>
        </div>
      </div>
      {/* room for the mobile tab bar */}
      <div className="h-24 md:hidden" />
    </footer>
  )
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-foreground/60">{title}</p>
      <ul className="space-y-2">
        {links.map(([label, href]) => (
          <li key={href}>
            {href.startsWith("http") ? (
              <a href={href} target="_blank" rel="noreferrer" className="text-muted-foreground transition-colors hover:text-foreground">
                {label}
              </a>
            ) : (
              <Link href={href} className="text-muted-foreground transition-colors hover:text-foreground">
                {label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
