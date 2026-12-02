"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Clapperboard, Flame, Heart, Search, Sparkles, Star, Tv } from "lucide-react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { tmdbImage, yearOf } from "@/lib/genres"
import { animeHref } from "@/lib/anime-ref"

interface SearchResult {
  id: number
  title: string
  poster_path?: string | null
  release_date?: string | number | null
  type: "movie" | "anime"
}

const SearchContext = createContext<{ open: () => void }>({ open: () => {} })
export const useCommandSearch = () => useContext(SearchContext)

export function CommandSearchProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setIsOpen((v) => !v)
      } else if (e.key === "/" && !isOpen) {
        const target = e.target as HTMLElement
        if (target.closest("input, textarea, [contenteditable=true]")) return
        e.preventDefault()
        setIsOpen(true)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [isOpen])

  const value = useMemo(() => ({ open: () => setIsOpen(true) }), [])

  return (
    <SearchContext.Provider value={value}>
      {children}
      <CommandSearchDialog open={isOpen} onOpenChange={setIsOpen} />
    </SearchContext.Provider>
  )
}

function CommandSearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  // Results are stored with the query they answer, so "loading" can be derived instead of set
  const [data, setData] = useState<{ q: string; results: SearchResult[] }>({ q: "", results: [] })
  const [wasOpen, setWasOpen] = useState(open)
  const abortRef = useRef<AbortController | null>(null)

  // Start fresh every time the dialog closes (state adjusted during render, not in an effect)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (!open) setQuery("")
  }

  const q = query.trim()
  const active = q.length >= 2
  const results = active ? data.results : []
  const loading = active && data.q !== q

  useEffect(() => {
    if (!active) return
    const timer = setTimeout(async () => {
      abortRef.current?.abort()
      const ctrl = new AbortController()
      abortRef.current = ctrl
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}&limit=12`, { signal: ctrl.signal })
        const json = await res.json()
        setData({ q, results: json.results ?? [] })
      } catch {
        // aborted or failed: keep previous results
        if (!ctrl.signal.aborted) setData((d) => ({ q, results: d.results }))
      }
    }, 220)
    return () => clearTimeout(timer)
  }, [q, active])

  const go = useCallback(
    (href: string) => {
      onOpenChange(false)
      router.push(href)
    },
    [onOpenChange, router],
  )

  const movies = results.filter((r) => r.type === "movie").slice(0, 6)
  const anime = results.filter((r) => r.type === "anime").slice(0, 6)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="top-[12vh] translate-y-0 overflow-hidden border-white/10 bg-popover/95 p-0 shadow-2xl shadow-black/60 backdrop-blur-xl sm:max-w-2xl"
      >
        <Command shouldFilter={false} className="bg-transparent">
          <CommandInput
            value={query}
            onValueChange={setQuery}
            placeholder="Search movies and anime…"
            onKeyDown={(e) => {
              if (e.key === "Enter" && q && !document.querySelector("[cmdk-item][data-selected=true]")) go(`/search?q=${encodeURIComponent(q)}`)
            }}
          />
          <CommandList>
            {q.length < 2 ? (
              <CommandGroup heading="Jump to">
                <QuickLink icon={Clapperboard} label="Browse movies" onSelect={() => go("/home")} />
                <QuickLink icon={Sparkles} label="Browse anime" onSelect={() => go("/anime")} />
                <QuickLink icon={Flame} label="What's trending" onSelect={() => go("/trending")} />
                <QuickLink icon={Heart} label="My list" onSelect={() => go("/favorites")} />
              </CommandGroup>
            ) : (
              <>
                {!loading && results.length === 0 && <CommandEmpty>No titles match &ldquo;{q}&rdquo;.</CommandEmpty>}
                {loading && results.length === 0 && (
                  <div className="space-y-2 p-2">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className="skeleton h-14 w-10 rounded-md" />
                        <div className="flex-1 space-y-2">
                          <div className="skeleton h-3 w-1/2 rounded" />
                          <div className="skeleton h-3 w-1/4 rounded" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {movies.length > 0 && (
                  <CommandGroup heading="Movies">
                    {movies.map((r) => (
                      <ResultItem key={`m-${r.id}`} r={r} onSelect={() => go(`/movie/${r.id}`)} />
                    ))}
                  </CommandGroup>
                )}
                {anime.length > 0 && (
                  <CommandGroup heading="Anime">
                    {anime.map((r) => (
                      <ResultItem key={`a-${r.id}`} r={r} onSelect={() => go(animeHref(r.id))} />
                    ))}
                  </CommandGroup>
                )}
                {results.length > 0 && (
                  <CommandGroup>
                    <CommandItem value="see-all" onSelect={() => go(`/search?q=${encodeURIComponent(q)}`)}>
                      <Search className="size-4 text-muted-foreground" />
                      See all results for &ldquo;{q}&rdquo;
                    </CommandItem>
                  </CommandGroup>
                )}
              </>
            )}
          </CommandList>
          <div className="hidden items-center justify-between border-t px-4 py-2.5 text-[11px] text-muted-foreground sm:flex">
            <span className="flex items-center gap-3">
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd> to navigate <Kbd>↵</Kbd> to open
            </span>
            <span>
              <Kbd>esc</Kbd> to close
            </span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  )
}

function QuickLink({ icon: Icon, label, onSelect }: { icon: typeof Search; label: string; onSelect: () => void }) {
  return (
    <CommandItem value={label} onSelect={onSelect}>
      <span className="grid size-8 place-items-center rounded-lg bg-secondary">
        <Icon className="size-4" />
      </span>
      {label}
    </CommandItem>
  )
}

function ResultItem({ r, onSelect }: { r: SearchResult; onSelect: () => void }) {
  const img = tmdbImage(r.poster_path, "w185")
  return (
    <CommandItem value={`${r.type}-${r.id}`} onSelect={onSelect}>
      <div className="relative h-14 w-10 shrink-0 overflow-hidden rounded-md bg-muted">
        {img ? <Image src={img} alt="" fill sizes="40px" className="object-cover" /> : null}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{r.title}</p>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          {r.type === "anime" ? <Tv className="size-3" /> : <Star className="size-3" />}
          {r.type === "anime" ? "Anime" : "Movie"}
          {yearOf(r.release_date) && <span>· {yearOf(r.release_date)}</span>}
        </p>
      </div>
    </CommandItem>
  )
}

export function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-white/10 bg-white/5 px-1 font-sans text-[10px] font-medium text-muted-foreground">
      {children}
    </kbd>
  )
}
