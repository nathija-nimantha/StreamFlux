import { useId } from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"

export function LogoMark({ className }: { className?: string }) {
  // Unique per instance: a shared id breaks when the defining copy is display:none
  const gradientId = `sf-grad-${useId().replace(/:/g, "")}`
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8", className)}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--brand)" />
          <stop offset="100%" stopColor="var(--brand-2)" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill={`url(#${gradientId})`} />
      <path d="M12.5 9.5v13l10-6.5-10-6.5Z" fill="oklch(0.15 0.012 275)" />
      <path d="M8 11.5c-1.3 1.2-2 2.8-2 4.5s.7 3.3 2 4.5" stroke="oklch(0.15 0.012 275)" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity=".55" />
    </svg>
  )
}

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cn("group flex items-center gap-2.5 shrink-0", className)} aria-label="StreamFlux home">
      <LogoMark className="size-8 transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-105" />
      <span className="text-lg font-semibold tracking-tight">
        Stream<span className="font-display italic font-normal text-xl text-brand-gradient pr-0.5">Flux</span>
      </span>
    </Link>
  )
}
