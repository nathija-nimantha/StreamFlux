"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AuthField } from "@/components/auth/auth-field"
import { loginWithEmail, LOCAL_USER_KEY, resetPassword } from "@/lib/firebase"
import { toast } from "@/hooks/use-toast"
import { authErrorMessage } from "./auth-errors"

export function LoginForm({ onSwitch }: { onSwitch?: () => void }) {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({ email: "", password: "" })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const { user } = await loginWithEmail(formData.email, formData.password)
      // Cache non-sensitive profile info for instant UI (never the password)
      localStorage.setItem(
        LOCAL_USER_KEY,
        JSON.stringify({ uid: user.uid, email: user.email, displayName: user.displayName, photoURL: user.photoURL }),
      )
      toast({ title: "Welcome back", description: "Good to see you again." })
      router.push("/home")
    } catch (err: unknown) {
      setError(authErrorMessage(err, "signin"))
      setLoading(false)
    }
  }

  const handleReset = async () => {
    if (!formData.email.trim()) {
      setError("Enter your email above, then tap “Forgot password?” again.")
      return
    }
    try {
      await resetPassword(formData.email)
    } catch {
      // Don't reveal whether the account exists
    }
    setError(null)
    toast({ title: "Check your inbox", description: "If an account exists for that email, a reset link is on its way." })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate={false}>
      <div className="space-y-1.5">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Welcome back</h2>
        <p className="text-sm text-muted-foreground">Sign in to pick up where you left off.</p>
      </div>

      <div className="space-y-4">
        <AuthField
          id="email"
          label="Email"
          icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={formData.email}
          onChange={(v) => setFormData({ ...formData, email: v })}
        />
        <AuthField
          id="password"
          label="Password"
          icon={Lock}
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          placeholder="••••••••"
          value={formData.password}
          onChange={(v) => setFormData({ ...formData, password: v })}
          labelAction={
            <button type="button" onClick={handleReset} className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
              Forgot password?
            </button>
          }
          trailing={
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(!showPassword)}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          }
        />
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive-foreground">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" disabled={loading} className="group h-12 w-full rounded-xl text-[15px] font-semibold">
        {loading ? <Loader2 className="size-4 animate-spin" /> : null}
        {loading ? "Signing in…" : "Sign in"}
        {!loading && <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />}
      </Button>

      {onSwitch && (
        <p className="text-center text-sm text-muted-foreground">
          New to StreamFlux?{" "}
          <button type="button" onClick={onSwitch} className="font-medium text-foreground underline-offset-4 hover:underline">
            Create an account
          </button>
        </p>
      )}
    </form>
  )
}
