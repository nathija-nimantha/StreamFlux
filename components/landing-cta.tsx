"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Flame } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LOCAL_USER_KEY } from "@/lib/firebase"

export function useIsLoggedIn() {
  const [loggedIn, setLoggedIn] = useState(false)
  useEffect(() => {
    try {
      setLoggedIn(!!localStorage.getItem(LOCAL_USER_KEY))
    } catch {
      // storage unavailable
    }
  }, [])
  return loggedIn
}

export function LandingCta({ secondary = true }: { secondary?: boolean }) {
  const loggedIn = useIsLoggedIn()
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Button asChild size="lg" className="h-12 rounded-full px-7 text-[15px] font-semibold shadow-[0_10px_40px_-10px_oklch(0.82_0.15_70/0.6)]">
        <Link href={loggedIn ? "/home" : "/auth?mode=signup"}>
          {loggedIn ? "Continue browsing" : "Start exploring, it's free"}
          <ArrowRight className="size-4" />
        </Link>
      </Button>
      {secondary && (
        <Button
          asChild
          size="lg"
          variant="outline"
          className="h-12 rounded-full border-white/15 bg-white/[0.04] px-7 text-[15px] backdrop-blur hover:bg-white/10"
        >
          <a href="#trending">
            <Flame className="size-4 text-brand" />
            See what&apos;s trending
          </a>
        </Button>
      )}
    </div>
  )
}
