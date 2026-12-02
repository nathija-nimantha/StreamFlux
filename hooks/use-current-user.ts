"use client"

import { useEffect, useState } from "react"
import type { User } from "firebase/auth"
import { LOCAL_USER_KEY, onAuthChange, subscribeToUserDocument, type UserDocument } from "@/lib/firebase"
import { favoritesStore } from "@/lib/favorites-store"

export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  // The latest profile snapshot, tagged with the uid it belongs to
  const [snapshot, setSnapshot] = useState<{ uid: string; data: UserDocument | null } | null>(null)

  useEffect(() => {
    return onAuthChange((u) => {
      setUser(u)
      setLoading(false)
      if (!u) {
        try {
          localStorage.removeItem(LOCAL_USER_KEY)
        } catch {
          // ignore
        }
      }
    })
  }, [])

  const uid = user?.uid
  useEffect(() => {
    if (!uid) return
    // Keep the local favorites cache in sync with Firestore for this user
    favoritesStore
      .fetchFavoritesFromDb()
      .then(() => window.dispatchEvent(new Event("favorites-changed")))
      .catch((err) => console.warn("Failed to sync favorites", err))
    return subscribeToUserDocument(
      uid,
      (data) => setSnapshot({ uid, data }),
      (err) => {
        console.warn("Failed to load profile", err)
        setSnapshot((s) => ({ uid, data: s?.uid === uid ? s.data : null }))
      },
    )
  }, [uid])

  const current = uid && snapshot?.uid === uid ? snapshot : null
  const profile = current?.data ?? null
  const profileFetching = !!uid && !current

  return { user, loading, profile, profileLoading: loading || profileFetching }
}
