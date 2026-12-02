"use client"

import type React from "react"
import { Label } from "@/components/ui/label"

interface AuthFieldProps {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  type: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  autoComplete?: string
  minLength?: number
  hint?: React.ReactNode
  labelAction?: React.ReactNode
  trailing?: React.ReactNode
}

export function AuthField({ id, label, icon: Icon, type, value, onChange, placeholder, autoComplete, minLength, hint, labelAction, trailing }: AuthFieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id} className="text-sm text-foreground/90">
          {label}
        </Label>
        {labelAction}
      </div>
      <div className="group relative">
        <Icon className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-foreground" />
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          minLength={minLength}
          required
          className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-11 pr-11 text-[15px] outline-none transition-all placeholder:text-muted-foreground/70 focus:border-white/25 focus:bg-white/[0.06] focus:shadow-[0_0_0_4px_oklch(0.82_0.15_70/0.12)]"
        />
        {trailing && <div className="absolute right-4 top-1/2 flex -translate-y-1/2">{trailing}</div>}
      </div>
      {hint}
    </div>
  )
}
