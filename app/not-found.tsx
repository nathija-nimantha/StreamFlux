import Link from "next/link"
import { ArrowLeft, Flame } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Logo } from "@/components/brand/logo"

export default function NotFound() {
  return (
    <main className="grain relative isolate grid min-h-dvh place-items-center overflow-hidden bg-background px-6">
      <div className="absolute left-1/2 top-1/3 -z-10 size-[560px] -translate-x-1/2 rounded-full bg-brand/15 blur-[140px]" />
      <div className="absolute left-6 top-6 sm:left-10 sm:top-8">
        <Logo />
      </div>
      <div className="max-w-xl text-center">
        <p className="font-display text-[9rem] italic leading-none text-brand-gradient sm:text-[12rem]">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">This scene was cut.</h1>
        <p className="mt-3 text-muted-foreground">
          We couldn&apos;t find the page you were looking for. It may have moved, or never made it out of the editing room.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="rounded-full px-6">
            <Link href="/home">
              <ArrowLeft className="size-4" /> Back to browsing
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-full border-white/15 bg-white/[0.04] px-6">
            <Link href="/trending">
              <Flame className="size-4 text-brand" /> See what&apos;s trending
            </Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
