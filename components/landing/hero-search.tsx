"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, Search } from "lucide-react"
import { useIsLoggedIn } from "@/components/landing-cta"

export function HeroSearch({ suggestions }: { suggestions: string[] }) {
  const router = useRouter()
  const loggedIn = useIsLoggedIn()
  const [query, setQuery] = useState("")
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (suggestions.length < 2) return
    const t = setInterval(() => setIndex((i) => (i + 1) % suggestions.length), 2800)
    return () => clearInterval(t)
  }, [suggestions.length])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = query.trim().slice(0, 100)
    if (!loggedIn) return router.push("/auth?mode=signup")
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search")
  }

  const hint = suggestions[index]

  return (
    <form onSubmit={submit} role="search" className="group relative mx-auto w-full max-w-xl">
      <div className="absolute -inset-x-6 -bottom-8 top-6 -z-10 rounded-full bg-brand/25 opacity-60 blur-3xl transition-opacity group-focus-within:opacity-100" />
      <div className="relative flex h-16 items-center gap-3 rounded-full border border-white/12 bg-white/[0.06] p-2 pl-6 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-all focus-within:border-white/25 focus-within:bg-white/[0.08]">
        <Search className="size-5 shrink-0 text-muted-foreground transition-colors group-focus-within:text-foreground" />
        <div className="relative h-full min-w-0 flex-1">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={100}
            aria-label="Search movies and anime"
            className="h-full w-full bg-transparent text-base outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {!query && (
            <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 flex items-center truncate text-base text-muted-foreground">
              {hint ? (
                <>
                  Try&nbsp;
                  <span key={hint} className="animate-fade-in-up truncate text-foreground/70">
                    “{hint}”
                  </span>
                </>
              ) : (
                "Search movies and anime"
              )}
            </span>
          )}
        </div>
        <button
          type="submit"
          className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-transform hover:scale-[1.03] active:scale-[0.98]"
        >
          <span className="hidden sm:inline">Search</span>
          <ArrowRight className="size-4" />
        </button>
      </div>
    </form>
  )
}
