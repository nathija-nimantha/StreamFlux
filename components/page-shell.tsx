import type React from "react"
import { cn } from "@/lib/utils"
import { Aurora } from "@/components/aurora"

export function PageHeader({
  eyebrow,
  title,
  description,
  aside,
  backdrop,
  children,
}: {
  eyebrow?: string
  title: React.ReactNode
  description?: React.ReactNode
  /** Shown to the right of the title on wide screens (stats, art) */
  aside?: React.ReactNode
  /** Optional art behind the header (e.g. a blurred poster collage) */
  backdrop?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <header className="relative isolate overflow-hidden pb-2 pt-28 sm:pt-36">
      <Aurora subtle className="[mask-image:linear-gradient(to_bottom,#000_40%,transparent)]" />
      {backdrop}
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            {eyebrow && (
              <p className="flex animate-fade-in-up items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-brand">
                <span className="h-px w-6 bg-brand/60" aria-hidden />
                {eyebrow}
              </p>
            )}
            <h1
              className="mt-4 animate-fade-in-up text-5xl font-semibold leading-[0.98] tracking-[-0.04em] text-balance sm:text-6xl lg:text-7xl"
              style={{ animationDelay: "60ms" }}
            >
              {title}
            </h1>
            {description && (
              <p className="mt-4 max-w-2xl animate-fade-in-up text-base text-muted-foreground text-pretty sm:text-lg" style={{ animationDelay: "120ms" }}>
                {description}
              </p>
            )}
          </div>
          {aside && (
            <div className="animate-fade-in-up" style={{ animationDelay: "160ms" }}>
              {aside}
            </div>
          )}
        </div>
        {children && (
          <div className="mt-10 animate-fade-in-up" style={{ animationDelay: "180ms" }}>
            {children}
          </div>
        )}
      </div>
    </header>
  )
}

/** A compact figure for page headers: big serif number over a small label. */
export function StatTile({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="min-w-[7.5rem] rounded-2xl border border-white/[0.08] bg-white/[0.03] px-5 py-4 backdrop-blur">
      <p className="font-display text-4xl italic leading-none text-foreground">{value}</p>
      <p className="mt-2 text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string; icon?: React.ComponentType<{ className?: string }> }[]
  label: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full border border-white/10 bg-white/[0.04] p-1">
      {options.map((o) => {
        const active = o.value === value
        const Icon = o.icon
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all",
              active ? "bg-foreground text-background shadow" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {Icon && <Icon className="size-4" />}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export function CardGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7", className)}>
      {children}
    </div>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  art,
}: {
  icon: React.ComponentType<{ className?: string }>
  /** Replaces the icon with richer artwork */
  art?: React.ReactNode
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="relative isolate flex flex-col items-center justify-center overflow-hidden rounded-[2rem] border border-white/[0.08] bg-white/[0.02] px-6 py-20 text-center">
      <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-40 w-96 -translate-x-1/2 rounded-full bg-brand/10 blur-3xl" />
      {art ?? (
        <span className="grid size-16 place-items-center rounded-2xl border border-white/10 bg-white/[0.05] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)]">
          <Icon className="size-6 text-brand" />
        </span>
      )}
      <h2 className="mt-6 text-2xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
