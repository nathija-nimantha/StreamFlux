"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useCurrentUser } from "@/hooks/use-current-user"
import { LogoMark } from "@/components/brand/logo"

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useCurrentUser()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) router.replace("/auth")
  }, [user, loading, router])

  if (loading || !user) {
    return (
      <div className="grid min-h-dvh place-items-center bg-background" aria-busy="true" aria-label="Loading">
        <LogoMark className="size-12 animate-pulse" />
      </div>
    )
  }

  return <>{children}</>
}
