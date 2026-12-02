import { cn } from "@/lib/utils"

/** Slow-drifting brand-coloured light behind a section (decorative). */
export function Aurora({ className, subtle }: { className?: string; subtle?: boolean }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 -z-20 overflow-hidden", className)}>
      <div className={cn("absolute -left-[10%] -top-[20%] h-[70%] w-[55%] animate-aurora rounded-full blur-[130px]", subtle ? "bg-brand/15" : "bg-brand/25")} />
      <div
        className={cn("absolute -right-[10%] top-[5%] h-[65%] w-[50%] animate-aurora rounded-full blur-[130px]", subtle ? "bg-brand-2/15" : "bg-brand-2/25")}
        style={{ animationDelay: "-6s" }}
      />
      <div
        className="absolute bottom-[0%] left-[30%] h-[45%] w-[40%] animate-aurora rounded-full bg-[oklch(0.55_0.18_290/0.18)] blur-[140px]"
        style={{ animationDelay: "-12s" }}
      />
    </div>
  )
}
