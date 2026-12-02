"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Logo } from "@/components/brand/logo"
import { useIsLoggedIn } from "@/components/landing-cta"
import { cn } from "@/lib/utils"

const LINKS = [
  ["Top 10", "#top-10"],
  ["Moods", "#moods"],
  ["Features", "#features"],
  ["Anime", "#anime"],
  ["FAQ", "#faq"],
] as const

export function LandingNav() {
  const [scrolled, setScrolled] = useState(false)
  const isLoggedIn = useIsLoggedIn()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:pt-4">
      <div
        className={cn(
          "flex w-full items-center justify-between gap-4 rounded-full border py-2 pl-4 pr-2 transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)]",
          scrolled
            ? "max-w-4xl border-white/10 bg-background/70 shadow-[0_16px_50px_-16px_rgba(0,0,0,0.8)] backdrop-blur-xl"
            : "max-w-7xl border-transparent bg-transparent",
        )}
      >
        <Logo />
        <nav className="hidden items-center gap-1 text-sm text-muted-foreground md:flex" aria-label="Sections">
          {LINKS.map(([label, href]) => (
            <a key={href} href={href} className="rounded-full px-3.5 py-2 transition-colors hover:bg-white/[0.06] hover:text-foreground">
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          {isLoggedIn ? (
            <Link
              href="/home"
              className="flex h-10 items-center gap-1.5 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-transform hover:scale-[1.03]"
            >
              Open app <ArrowRight className="size-4" />
            </Link>
          ) : (
            <>
              <Link href="/auth" className="hidden h-10 items-center rounded-full px-4 text-sm font-medium text-foreground/80 transition-colors hover:text-foreground sm:flex">
                Sign in
              </Link>
              <Link
                href="/auth?mode=signup"
                className="flex h-10 items-center gap-1.5 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-transform hover:scale-[1.03]"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
