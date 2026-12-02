import type React from "react"
import { cn } from "@/lib/utils"

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string
  title: React.ReactNode
  description?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <header className="relative isolate overflow-hidden pt-28 sm:pt-32">
      <div className="absolute -top-40 left-1/2 -z-10 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-brand/10 blur-[120px]" />
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
        {eyebrow && <p className="animate-fade-in-up text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">{eyebrow}</p>}
        <h1 className="mt-2 animate-fade-in-up text-4xl font-semibold tracking-tight text-balance sm:text-5xl" style={{ animationDelay: "60ms" }}>
          {title}
        </h1>
        {description && (
          <p className="mt-3 max-w-2xl animate-fade-in-up text-base text-muted-foreground sm:text-lg" style={{ animationDelay: "120ms" }}>
            {description}
          </p>
        )}
        {children && (
          <div className="mt-8 animate-fade-in-up" style={{ animationDelay: "180ms" }}>
            {children}
          </div>
        )}
      </div>
    </header>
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
              "flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all",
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
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 px-6 py-20 text-center">
      <span className="grid size-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.04]">
        <Icon className="size-6 text-brand" />
      </span>
      <h2 className="mt-5 text-xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
