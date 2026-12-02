"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, Check, Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AuthField } from "@/components/auth/auth-field"
import { createUserDocument, LOCAL_USER_KEY, registerWithEmail } from "@/lib/firebase"
import { toast } from "@/hooks/use-toast"
import { authErrorMessage } from "./auth-errors"
import { cn } from "@/lib/utils"

export function RegisterForm({ onSwitch }: { onSwitch?: () => void }) {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({ name: "", email: "", password: "" })

  const checks = [
    { ok: formData.password.length >= 8, label: "8+ characters" },
    { ok: /[A-Za-z]/.test(formData.password) && /\d/.test(formData.password), label: "Letters & numbers" },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters.")
      return
    }
    setLoading(true)
    try {
      const cred = await registerWithEmail(formData.email, formData.password, formData.name.trim())
      try {
        await createUserDocument(cred.user.uid, { fullName: formData.name, email: formData.email })
      } catch (dbErr) {
        console.error("Failed to create user document", dbErr)
        toast({ title: "Account created", description: "We couldn't save your profile yet. You can update it later." })
      }
      localStorage.setItem(
        LOCAL_USER_KEY,
        JSON.stringify({ uid: cred.user.uid, email: cred.user.email, displayName: formData.name, photoURL: cred.user.photoURL }),
      )
      toast({ title: "Welcome to StreamFlux", description: "Your account is ready." })
      router.push("/home")
    } catch (err: unknown) {
      setError(authErrorMessage(err, "signup"))
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-1.5">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Create your account</h2>
        <p className="text-sm text-muted-foreground">Free forever. Save titles and sync them everywhere.</p>
      </div>

      <div className="space-y-4">
        <AuthField
          id="name"
          label="Name"
          icon={User}
          type="text"
          autoComplete="name"
          placeholder="Your name"
          value={formData.name}
          onChange={(v) => setFormData({ ...formData, name: v.slice(0, 100) })}
        />
        <AuthField
          id="register-email"
          label="Email"
          icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={formData.email}
          onChange={(v) => setFormData({ ...formData, email: v })}
        />
        <AuthField
          id="register-password"
          label="Password"
          icon={Lock}
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          minLength={8}
          placeholder="At least 8 characters"
          value={formData.password}
          onChange={(v) => setFormData({ ...formData, password: v })}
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
          hint={
            <ul className="flex gap-4 pt-1 text-xs">
              {checks.map((c) => (
                <li key={c.label} className={cn("flex items-center gap-1.5 transition-colors", c.ok ? "text-foreground" : "text-muted-foreground")}>
                  <span className={cn("grid size-4 place-items-center rounded-full border transition-colors", c.ok ? "border-transparent bg-brand text-primary-foreground" : "border-white/15")}>
                    {c.ok && <Check className="size-3" />}
                  </span>
                  {c.label}
                </li>
              ))}
            </ul>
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
        {loading ? "Creating account…" : "Create account"}
        {!loading && <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />}
      </Button>

      {onSwitch && (
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <button type="button" onClick={onSwitch} className="font-medium text-foreground underline-offset-4 hover:underline">
            Sign in
          </button>
        </p>
      )}
    </form>
  )
}
