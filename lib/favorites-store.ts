// Favorites and local profile cache.
//
// Favorites are stored in Firestore at users/{uid}/favorites/{category}_{id} when signed in,
// with a localStorage copy so isFavorite() can answer synchronously in the UI.
// Every change dispatches a window "favorites-changed" event.

import { collection, deleteDoc, doc, getDocs, setDoc } from "firebase/firestore"
import { getCurrentUser, getDb } from "@/lib/firebase"

export type FavoriteCategory = "movie" | "anime"

export interface FavoriteMovie {
  id: number
  title: string
  poster_path: string
  vote_average: number
  release_date: string
  backdrop_path?: string
  overview?: string
  popularity?: number
  genres?: { id: number; name: string }[]
  category: FavoriteCategory
}

export interface UserProfile {
  name: string
  email: string
  avatar: string
  memberSince: Date | string
  country?: string
  birthday?: string
}

const FAVORITES_KEY = "streamflux_favorites"
const PROFILE_KEY = "streamflux_profile"
const isBrowser = () => typeof window !== "undefined"

function readJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown) {
  if (!isBrowser()) return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage full or disabled: the in-memory UI state still works
  }
}

const favKey = (category: FavoriteCategory, id: number) => `${category}_${id}`

function sanitizeFavorite(f: FavoriteMovie): FavoriteMovie {
  // Firestore rejects undefined values, and we only persist the fields the UI needs
  const clean: FavoriteMovie = {
    id: Number(f.id),
    title: String(f.title ?? "").slice(0, 300),
    poster_path: f.poster_path ?? "",
    vote_average: Number(f.vote_average) || 0,
    release_date: f.release_date ?? "",
    category: f.category === "anime" ? "anime" : "movie",
  }
  if (f.backdrop_path) clean.backdrop_path = f.backdrop_path
  if (f.overview) clean.overview = String(f.overview).slice(0, 2000)
  if (typeof f.popularity === "number") clean.popularity = f.popularity
  if (Array.isArray(f.genres)) clean.genres = f.genres.map((g) => ({ id: Number(g.id), name: String(g.name) }))
  return clean
}

function notify() {
  if (isBrowser()) window.dispatchEvent(new Event("favorites-changed"))
}

export const favoritesStore = {
  getFavorites(): FavoriteMovie[] {
    return readJson<FavoriteMovie[]>(FAVORITES_KEY, [])
  },

  isFavorite(id: number, category: FavoriteCategory = "movie"): boolean {
    return this.getFavorites().some((f) => f.id === id && (f.category ?? "movie") === category)
  },

  setFavorites(favorites: FavoriteMovie[]) {
    writeJson(FAVORITES_KEY, favorites)
    notify()
  },

  /** Adds or removes a favorite. Updates the local cache immediately, then syncs to Firestore. */
  async toggleFavorite(favorite: FavoriteMovie): Promise<boolean> {
    const item = sanitizeFavorite(favorite)
    const current = this.getFavorites()
    const exists = current.some((f) => f.id === item.id && f.category === item.category)
    const next = exists
      ? current.filter((f) => !(f.id === item.id && f.category === item.category))
      : [item, ...current]
    writeJson(FAVORITES_KEY, next)
    notify()

    const user = getCurrentUser()
    if (user) {
      const ref = doc(getDb(), "users", user.uid, "favorites", favKey(item.category, item.id))
      try {
        if (exists) await deleteDoc(ref)
        else await setDoc(ref, { ...item, addedAt: Date.now() })
      } catch (err) {
        console.error("Failed to sync favorite", err)
        // roll back the optimistic update
        writeJson(FAVORITES_KEY, current)
        notify()
        throw err
      }
    }
    return !exists
  },

  /** Loads favorites from Firestore for the signed-in user (local cache otherwise). */
  async fetchFavoritesFromDb(): Promise<FavoriteMovie[]> {
    const user = getCurrentUser()
    if (!user) return this.getFavorites()
    const snap = await getDocs(collection(getDb(), "users", user.uid, "favorites"))
    const favorites = snap.docs
      .map((d) => d.data() as FavoriteMovie & { addedAt?: number })
      .sort((a, b) => (b.addedAt ?? 0) - (a.addedAt ?? 0))
      .map((f) => {
        const { addedAt, ...rest } = f
        void addedAt
        return rest as FavoriteMovie
      })
    // Only refresh the cache; don't emit an event, since listeners call this function
    writeJson(FAVORITES_KEY, favorites)
    return favorites
  },
}

const DEFAULT_PROFILE: UserProfile = { name: "", email: "", avatar: "", memberSince: new Date(0).toISOString() }

export const profileStore = {
  getProfile(): UserProfile {
    return { ...DEFAULT_PROFILE, ...readJson<Partial<UserProfile>>(PROFILE_KEY, {}) }
  },

  updateProfile(update: Partial<UserProfile>) {
    const next = { ...this.getProfile(), ...update }
    // Never cache large inline images
    if (typeof next.avatar === "string" && next.avatar.startsWith("data:")) next.avatar = ""
    writeJson(PROFILE_KEY, next)
  },
}
