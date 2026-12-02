"use client"

import { useEffect, useState } from "react"
import type { User } from "firebase/auth"
import { LOCAL_USER_KEY, onAuthChange, subscribeToUserDocument, type UserDocument } from "@/lib/firebase"
import { favoritesStore } from "@/lib/favorites-store"

export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<UserDocument | null>(null)
  const [profileFetching, setProfileFetching] = useState(false)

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
    if (!uid) {
      setProfile(null)
      setProfileFetching(false)
      return
    }
    setProfileFetching(true)
    // Keep the local favorites cache in sync with Firestore for this user
    favoritesStore
      .fetchFavoritesFromDb()
      .then(() => window.dispatchEvent(new Event("favorites-changed")))
      .catch((err) => console.warn("Failed to sync favorites", err))
    return subscribeToUserDocument(
      uid,
      (data) => {
        setProfile(data)
        setProfileFetching(false)
      },
      (err) => {
        console.warn("Failed to load profile", err)
        setProfileFetching(false)
      },
    )
  }, [uid])

  return { user, loading, profile, profileLoading: loading || profileFetching }
}
