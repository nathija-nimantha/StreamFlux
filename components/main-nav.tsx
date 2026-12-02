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
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-300",
        scrolled
          ? "border-b border-white/[0.06] bg-background/75 backdrop-blur-xl backdrop-saturate-150"
          : "border-b border-transparent bg-gradient-to-b bg-origin-border from-background/80 to-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-6 px-4 sm:px-6 lg:px-10">
        <Logo href="/home" />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/")
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                  active ? "bg-white/10 text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={open}
            aria-label="Search"
            className="group flex h-9 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 text-sm text-muted-foreground transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-foreground sm:w-64"
          >
            <Search className="size-4" />
            <span className="hidden flex-1 text-left sm:inline">Search titles…</span>
            <span className="hidden items-center gap-0.5 sm:flex">
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </span>
          </button>

          <Link href="/profile" aria-label="Profile" className="rounded-full ring-2 ring-transparent transition hover:ring-white/20">
            <Avatar className="size-9 border border-white/10">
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
