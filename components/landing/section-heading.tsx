import type React from "react"
import { cn } from "@/lib/utils"

export function Serif({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("font-display font-normal italic text-brand-gradient pr-[0.08em]", className)}>{children}</span>
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: {
  eyebrow?: string
  title: React.ReactNode
  description?: React.ReactNode
  align?: "left" | "center"
  className?: string
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && (
        <p className={cn("flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-brand", align === "center" && "justify-center")}>
          <span className="h-px w-6 bg-brand/60" aria-hidden />
          {eyebrow}
          {align === "center" && <span className="h-px w-6 bg-brand/60" aria-hidden />}
        </p>
      )}
      <h2 className="mt-4 text-4xl font-semibold leading-[1.02] tracking-[-0.035em] text-balance sm:text-5xl lg:text-6xl">{title}</h2>
      {description && <p className="mt-5 text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">{description}</p>}
    </div>
  )
}
