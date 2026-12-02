"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Flame, Heart, Home, Search, Sparkles } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Logo } from "@/components/brand/logo"
import { CommandSearchProvider, Kbd, useCommandSearch } from "@/components/command-search"
import { useCurrentUser } from "@/hooks/use-current-user"
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { href: "/home", label: "Movies", icon: Home },
  { href: "/anime", label: "Anime", icon: Sparkles },
  { href: "/trending", label: "Trending", icon: Flame },
  { href: "/favorites", label: "My List", icon: Heart },
]

export function MainNav() {
  return (
    <CommandSearchProvider>
      <TopBar />
      <BottomTabs />
    </CommandSearchProvider>
  )
}

function useScrolled(threshold = 12) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [threshold])
  return scrolled
}

function TopBar() {
  const pathname = usePathname()
  const scrolled = useScrolled()
  const { open } = useCommandSearch()
  const { profile, user } = useCurrentUser()
  const name = profile?.fullName || user?.displayName || user?.email || ""
  const initials = name
    .split(/[\s@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("")

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4">
      <div
        className={cn(
          "mx-auto flex h-14 items-center gap-4 rounded-full border pl-4 pr-2 transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] sm:pl-5",
          scrolled
            ? "max-w-6xl border-white/10 bg-background/70 shadow-[0_16px_50px_-16px_rgba(0,0,0,0.85)] backdrop-blur-xl backdrop-saturate-150"
            : "max-w-[1600px] border-white/[0.07] bg-background/25 backdrop-blur-md",
        )}
      >
        <Logo href="/home" />

        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Main">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/")
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  active ? "bg-white/[0.09] text-foreground" : "text-muted-foreground hover:bg-white/[0.05] hover:text-foreground",
                )}
              >
                {item.label}
                {active && <span aria-hidden className="absolute bottom-1 left-1/2 h-[3px] w-3 -translate-x-1/2 rounded-full bg-brand-gradient" />}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={open}
            aria-label="Search"
            className="group flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3.5 text-sm text-muted-foreground transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-foreground sm:w-60"
          >
            <Search className="size-4" />
            <span className="hidden flex-1 text-left sm:inline">Search titles…</span>
            <span className="hidden items-center gap-0.5 sm:flex">
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </span>
          </button>

          <Link href="/profile" aria-label="Profile" className="rounded-full p-0.5 ring-1 ring-white/10 transition hover:ring-brand/60">
            <Avatar className="size-9">
              <AvatarImage src={profile?.avatar || undefined} alt={name || "Profile"} className="object-cover" />
              <AvatarFallback className="bg-brand-gradient text-xs font-semibold text-primary-foreground">
                {initials || "SF"}
              </AvatarFallback>
            </Avatar>
          </Link>
        </div>
      </div>
    </header>
  )
}

function BottomTabs() {
  const pathname = usePathname()
  const { open } = useCommandSearch()
  const items = [NAV_ITEMS[0], NAV_ITEMS[1], { href: "#search", label: "Search", icon: Search }, NAV_ITEMS[2], NAV_ITEMS[3]]

  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-3 bottom-3 z-50 rounded-2xl border border-white/10 bg-background/80 p-1.5 shadow-2xl shadow-black/50 backdrop-blur-xl md:hidden"
      style={{ paddingBottom: "max(0.375rem, env(safe-area-inset-bottom))" }}
    >
      <ul className="grid grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon
          const active = item.href !== "#search" && (pathname === item.href || pathname.startsWith(item.href + "/"))
          const inner = (
            <span
              className={cn(
                "flex flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-medium transition-colors",
                active ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <span className={cn("grid h-7 w-12 place-items-center rounded-full transition-colors", active && "bg-white/10")}>
                <Icon className={cn("size-[18px]", active && item.href === "/favorites" && "fill-current")} />
              </span>
              {item.label}
            </span>
          )
          return (
            <li key={item.href}>
              {item.href === "#search" ? (
                <button type="button" onClick={open} className="w-full">
                  {inner}
                </button>
              ) : (
                <Link href={item.href} className="block">
                  {inner}
                </Link>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
