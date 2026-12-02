"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useRouter, useSearchParams } from "next/navigation"
import { Heart, Star, TrendingUp } from "lucide-react"
import { Logo } from "@/components/brand/logo"
import { LoginForm } from "@/components/auth/login-form"
import { RegisterForm } from "@/components/auth/register-form"
import { getTrendingMovies } from "@/lib/tmdb-actions"
import { tmdbImage } from "@/lib/genres"

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const searchParams = useSearchParams()
  const router = useRouter()

  useEffect(() => {
    let handled = false
    try {
      if (sessionStorage.getItem("auth.showSignup") === "1") {
        setIsLogin(false)
        sessionStorage.removeItem("auth.showSignup")
        handled = true
      }
    } catch {
      // ignore sessionStorage errors
    }
    if (!handled) setIsLogin(searchParams.get("mode") !== "signup")
  }, [searchParams])

  const switchTo = (login: boolean) => {
    setIsLogin(login)
    router.replace(login ? "/auth?mode=signin" : "/auth?mode=signup", { scroll: false })
  }

  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-[1.1fr_1fr]">
      <ShowcasePanel />

      <div className="relative flex flex-col px-5 py-6 sm:px-10">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,oklch(0.82_0.15_70/0.08),transparent)]" />
        <div className="flex items-center justify-between">
          <Logo className="lg:invisible" />
        </div>

        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">
          <div className="mb-8 grid grid-cols-2 rounded-full border border-white/10 bg-white/[0.04] p-1" role="tablist" aria-label="Account">
            {[
              { login: true, label: "Sign in" },
              { login: false, label: "Create account" },
            ].map((t) => (
              <button
                key={t.label}
                type="button"
                role="tab"
                aria-selected={isLogin === t.login}
                onClick={() => switchTo(t.login)}
                className={`rounded-full py-2 text-sm font-medium transition-all ${
                  isLogin === t.login ? "bg-foreground text-background shadow" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div key={isLogin ? "login" : "register"} className="animate-fade-in-up">
            {isLogin ? <LoginForm onSwitch={() => switchTo(false)} /> : <RegisterForm onSwitch={() => switchTo(true)} />}
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Movie data from TMDB · Anime data from AniList
        </p>
      </div>
    </div>
  )
}

function ShowcasePanel() {
  const [posters, setPosters] = useState<string[]>([])

  useEffect(() => {
    getTrendingMovies("week")
      .then((m) => setPosters(m.filter((x) => x.poster_path).slice(0, 12).map((x) => tmdbImage(x.poster_path, "w342"))))
      .catch(() => {})
  }, [])

  return (
    <aside className="relative hidden overflow-hidden border-r border-white/[0.06] lg:block">
      <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_30%_20%,oklch(0.82_0.15_70/0.25),transparent_60%),radial-gradient(60%_60%_at_80%_90%,oklch(0.7_0.2_15/0.25),transparent_60%)]" />
      <div
        className="absolute -right-24 -top-20 grid w-[115%] grid-cols-4 gap-4 opacity-60"
        style={{ transform: "rotate(-8deg)" }}
        aria-hidden="true"
      >
        {(posters.length ? posters : Array.from({ length: 12 }, () => "")).map((src, i) => (
          <div
            key={i}
            className="relative aspect-[2/3] overflow-hidden rounded-xl bg-white/[0.04] ring-1 ring-white/10"
            style={{ transform: `translateY(${(i % 4) * 28}px)` }}
          >
            {src && <Image src={src} alt="" fill priority={i < 8} sizes="15vw" className="animate-fade-in object-cover" />}
          </div>
        ))}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/20" />

      <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
        <Logo />
        <div className="max-w-md space-y-8">
          <h1 className="text-5xl font-semibold leading-[1.02] tracking-tight xl:text-6xl">
            Every story,
            <br />
            <span className="font-display italic font-normal text-brand-gradient">one list.</span>
          </h1>
          <ul className="space-y-3 text-sm text-foreground/80">
            {[
              { icon: TrendingUp, text: "Daily and weekly trending charts" },
              { icon: Star, text: "Ratings, trailers, cast and studios" },
              { icon: Heart, text: "A watchlist that syncs everywhere" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <span className="grid size-8 place-items-center rounded-lg border border-white/10 bg-white/[0.06] backdrop-blur">
                  <Icon className="size-4 text-brand" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  )
}
