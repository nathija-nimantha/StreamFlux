"use client"

import { useCallback, useEffect, useState } from "react"
import { favoritesStore, type FavoriteCategory, type FavoriteMovie } from "@/lib/favorites-store"
import { toast } from "@/hooks/use-toast"

/** Live favorite state for one title, plus a toggle that reports failures. */
export function useFavorite(id: number, category: FavoriteCategory) {
  const [isFavorite, setIsFavorite] = useState(false)

  useEffect(() => {
    const sync = () => setIsFavorite(favoritesStore.isFavorite(id, category))
    sync()
    window.addEventListener("favorites-changed", sync)
    return () => window.removeEventListener("favorites-changed", sync)
  }, [id, category])

  const toggle = useCallback(async (item: FavoriteMovie) => {
    try {
      const added = await favoritesStore.toggleFavorite(item)
      toast({ title: added ? "Added to My List" : "Removed from My List", description: item.title })
    } catch {
      toast({ title: "Couldn't update My List", description: "Please check your connection and try again." })
    }
  }, [])

  return { isFavorite, toggle }
}
