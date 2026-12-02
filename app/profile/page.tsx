"use client"

import type React from "react"
import { useState, useSyncExternalStore } from "react"
import Link from "next/link"
import NextImage from "next/image"
import { tmdbImage } from "@/lib/genres"
import { Aurora } from "@/components/aurora"
import { Calendar, Camera, Globe, Heart, KeyRound, Loader2, LogOut, Mail, Pencil, User, X } from "lucide-react"
import { MainNav } from "@/components/main-nav"
import { RequireAuth } from "@/components/require-auth"
import { SiteFooter } from "@/components/site-footer"
import { Spinner } from "@/components/ui/spinner"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { profileStore, favoritesStore, type UserProfile as LocalUserProfile } from "@/lib/favorites-store"
import { DEFAULT_PREFERENCES, updateUserDocument, updateUserPreferences, type UserPreferences } from "@/lib/firebase"
import countries from "@/data/countries.json"
import { toast } from "@/hooks/use-toast"
import { useCurrentUser } from "@/hooks/use-current-user"
import { cn } from "@/lib/utils"

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"]
const MAX_BYTES = 5 * 1024 * 1024

const PREFERENCE_ITEMS: { key: keyof UserPreferences; label: string; description: string }[] = [
  { key: "emailNotification", label: "Email updates", description: "New releases and picks for you" },
  { key: "pushNotification", label: "Push notifications", description: "Alerts on this device" },
  { key: "autoPlayNextEp", label: "Autoplay trailers", description: "Start trailers automatically" },
  { key: "hqQuality", label: "High-quality images", description: "Sharper posters and backdrops" },
]

const flag = (code?: string) =>
  code && /^[A-Z]{2}$/.test(code) ? String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0))) : ""

const subscribeFavorites = (onChange: () => void) => {
  window.addEventListener("favorites-changed", onChange)
  return () => window.removeEventListener("favorites-changed", onChange)
}

export default function ProfilePage() {
  const { user, profile: remoteProfile, profileLoading } = useCurrentUser()
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState<LocalUserProfile>(() => profileStore.getProfile())
  const [newPassword, setNewPassword] = useState("")
  const favoriteCount = useSyncExternalStore(subscribeFavorites, () => favoritesStore.getFavorites().length, () => 0)
  // A string snapshot keeps useSyncExternalStore stable (a new array each read would loop)
  const posterKey = useSyncExternalStore(
    subscribeFavorites,
    () =>
      favoritesStore
        .getFavorites()
        .filter((f) => f.poster_path)
        .slice(0, 12)
        .map((f) => f.poster_path)
        .join("|"),
    () => "",
  )
  const bannerPosters = posterKey ? posterKey.split("|") : []
  const [tempAvatarBlob, setTempAvatarBlob] = useState<Blob | null>(null)
  const [settings, setSettings] = useState<UserPreferences>(DEFAULT_PREFERENCES)
  const [countryQuery, setCountryQuery] = useState("")

  // Country can only be set once: lock it as soon as a saved value exists
  const countryLocked = !!remoteProfile?.country

  // Copy the saved profile into the editable form whenever a new snapshot arrives.
  // Done during render (React's "adjust state when a prop changes" pattern), not in an effect.
  const [syncedFrom, setSyncedFrom] = useState<{ remote: typeof remoteProfile; user: typeof user } | null>(null)
  if (!syncedFrom || syncedFrom.remote !== remoteProfile || syncedFrom.user !== user) {
    setSyncedFrom({ remote: remoteProfile, user })
    if (remoteProfile) {
      setProfile({
        name: remoteProfile.fullName ?? user?.displayName ?? "",
        email: remoteProfile.email ?? user?.email ?? "",
        avatar: remoteProfile.avatar ?? "",
        memberSince: remoteProfile.createdAt?.toDate ? remoteProfile.createdAt.toDate() : new Date(user?.metadata.creationTime ?? 0),
        country: remoteProfile.country ?? undefined,
        birthday: remoteProfile.birthday ?? undefined,
      })
      if (remoteProfile.preferences) setSettings({ ...DEFAULT_PREFERENCES, ...remoteProfile.preferences })
    } else if (user) {
      setProfile((p) => ({
        ...p,
        name: p.name || user.displayName || "",
        email: user.email ?? p.email,
        memberSince: new Date(user.metadata.creationTime ?? 0),
      }))
    }
  }

  if (profileLoading) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <Spinner className="size-8 text-muted-foreground" />
      </div>
    )
  }

  const initials = (profile.name || profile.email || "SF")
    .split(/[\s@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("")

  const cancelEdit = () => {
    setIsEditing(false)
    setNewPassword("")
    setTempAvatarBlob(null)
    if (remoteProfile) {
      setProfile((p) => ({
        ...p,
        name: remoteProfile.fullName ?? p.name,
        avatar: remoteProfile.avatar ?? "",
        country: remoteProfile.country ?? undefined,
        birthday: remoteProfile.birthday ?? undefined,
      }))
    }
  }

  const handleSave = async () => {
    if (!user) return
    if (newPassword && newPassword.length < 8) {
      toast({ title: "Password too short", description: "Use at least 8 characters." })
      return
    }
    setSaving(true)
    try {
      let avatarUrl: string | undefined
      if (tempAvatarBlob) {
        try {
          const { uploadProfileImage } = await import("@/lib/firebase")
          avatarUrl = await uploadProfileImage(user.uid, tempAvatarBlob)
          setProfile((p) => ({ ...p, avatar: avatarUrl ?? p.avatar }))
          setTempAvatarBlob(null)
        } catch (uploadErr) {
          console.error("Failed to upload avatar", uploadErr)
          toast({ title: "Couldn't upload your photo", description: "Your other changes will still be saved." })
        }
      }

      const updateData: Parameters<typeof updateUserDocument>[1] = {
        fullName: profile.name,
        birthday: profile.birthday || null,
        country: profile.country || null,
      }
      if (avatarUrl) updateData.avatar = avatarUrl
      await updateUserDocument(user.uid, updateData)

      const local: Partial<LocalUserProfile> = { ...profile }
      if (avatarUrl) local.avatar = avatarUrl
      else if (local.avatar?.startsWith("data:")) local.avatar = ""
      profileStore.updateProfile(local)

      if (newPassword) {
        try {
          await (await import("@/lib/firebase")).updatePassword(newPassword)
          toast({ title: "Password updated" })
        } catch (pwErr: unknown) {
          const code = (pwErr as { code?: string })?.code
          toast(
            code === "auth/requires-recent-login"
              ? { title: "Please sign in again", description: "For security, sign out and back in before changing your password." }
              : { title: "Couldn't update password", description: "Please try again." },
          )
        }
        setNewPassword("")
      }

      toast({ title: "Profile saved" })
      setIsEditing(false)
    } catch (e) {
      console.error("Failed to save profile", e)
      toast({ title: "Couldn't save your profile", description: "Please check your connection and try again." })
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast({ title: "Unsupported image", description: "Please choose a PNG, JPEG, WebP or GIF image." })
      e.target.value = ""
      return
    }
    if (file.size > MAX_BYTES) {
      toast({ title: "Image too large", description: "Please choose an image under 5 MB." })
      e.target.value = ""
      return
    }
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      // Center-crop to a square and downscale to 512px so uploads stay small
      const size = Math.min(img.width, img.height)
      const out = Math.min(size, 512)
      const canvas = document.createElement("canvas")
      canvas.width = out
      canvas.height = out
      const ctx = canvas.getContext("2d")
      if (ctx) {
        ctx.drawImage(img, (img.width - size) / 2, (img.height - size) / 2, size, size, 0, 0, out, out)
        setProfile((p) => ({ ...p, avatar: canvas.toDataURL("image/png") }))
        canvas.toBlob((b) => b && setTempAvatarBlob(b), "image/png")
      }
      URL.revokeObjectURL(url)
    }
    img.src = url
  }

  const updatePreference = async (key: keyof UserPreferences, checked: boolean) => {
    const previous = settings
    const next = { ...settings, [key]: checked }
    setSettings(next)
    if (!user) return
    try {
      await updateUserPreferences(user.uid, next)
    } catch {
      setSettings(previous)
      toast({ title: "Couldn't update preferences", description: "Please try again." })
    }
  }

  const signOut = async () => {
    try {
      const { signOutAndClear } = await import("@/lib/firebase")
      await signOutAndClear()
      window.location.href = "/"
    } catch {
      toast({ title: "Couldn't sign out", description: "Please try again." })
    }
  }

  const memberSince = new Date(profile.memberSince)
  const countryName = countries.find((c) => c.code === profile.country)?.name

  return (
    <RequireAuth>
      <div className="min-h-screen bg-background">
        <MainNav />

        <main className="relative isolate mx-auto max-w-6xl px-4 pt-24 sm:px-6 sm:pt-28 lg:px-8">
          <Aurora subtle className="-inset-x-40 bottom-auto h-[40rem]" />
          {/* Identity card */}
          <section className="relative overflow-hidden rounded-3xl border border-white/[0.06] bg-card/60">
            <div className="grain relative h-36 overflow-hidden bg-[radial-gradient(80%_140%_at_0%_0%,oklch(0.82_0.15_70/0.45),transparent_60%),radial-gradient(70%_140%_at_100%_100%,oklch(0.7_0.2_15/0.45),transparent_60%)] sm:h-52">
              {/* the user's own saved posters, as a faded strip */}
              {bannerPosters.length >= 4 && (
                <div aria-hidden className="absolute -inset-x-10 -top-6 flex -rotate-3 gap-3 opacity-40 [mask-image:linear-gradient(to_bottom,#000_30%,transparent)]">
                  {[...bannerPosters, ...bannerPosters].slice(0, 16).map((src, i) => (
                    <div key={i} className="relative aspect-[2/3] h-56 shrink-0 overflow-hidden rounded-xl">
                      <NextImage src={tmdbImage(src, "w185")} alt="" fill sizes="150px" className="object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-col gap-6 px-6 pb-6 sm:flex-row sm:items-end sm:px-8 sm:pb-8">
              <div className="group relative -mt-14 w-fit sm:-mt-16">
                <Avatar className="size-28 border-4 border-card sm:size-32">
                  <AvatarImage src={profile.avatar || undefined} alt={profile.name} className="object-cover" />
                  <AvatarFallback className="bg-brand-gradient text-3xl font-semibold text-primary-foreground">{initials}</AvatarFallback>
                </Avatar>
                {isEditing && (
                  <label className="absolute inset-1 grid cursor-pointer place-items-center rounded-full bg-black/60 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                    <Camera className="size-6" />
                    <span className="sr-only">Change photo</span>
                    <input type="file" accept={ALLOWED_TYPES.join(",")} onChange={handleAvatarChange} className="sr-only" />
                  </label>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand">Your profile</p>
                <h1 className="mt-1 truncate text-3xl font-semibold tracking-[-0.035em] sm:text-[2.6rem]">{profile.name || "Welcome"}</h1>
                <p className="truncate text-muted-foreground">{profile.email}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <Chip>
                    Member since{" "}
                    {Number.isFinite(memberSince.getTime()) && memberSince.getFullYear() > 1970
                      ? memberSince.toLocaleDateString("en-US", { month: "short", year: "numeric" })
                      : "—"}
                  </Chip>
                  <Link href="/favorites">
                    <Chip>
                      <Heart className="size-3 fill-brand-2 text-brand-2" /> {favoriteCount} in My List
                    </Chip>
                  </Link>
                  {countryName && (
                    <Chip>
                      {flag(profile.country)} {countryName}
                    </Chip>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                {isEditing ? (
                  <>
                    <Button variant="outline" onClick={cancelEdit} disabled={saving} className="rounded-full border-white/15 bg-white/[0.04]">
                      <X className="size-4" /> Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={saving} className="rounded-full px-5">
                      {saving && <Loader2 className="size-4 animate-spin" />}
                      {saving ? "Saving…" : "Save changes"}
                    </Button>
                  </>
                ) : (
                  <Button variant="outline" onClick={() => setIsEditing(true)} className="rounded-full border-white/15 bg-white/[0.04] px-5">
                    <Pencil className="size-4" /> Edit profile
                  </Button>
                )}
              </div>
            </div>
          </section>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
            <div className="space-y-6">
              <Card title="Personal information" description={isEditing ? "Update how you appear on StreamFlux." : undefined}>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Full name" htmlFor="profile-name" icon={User}>
                    <input
                      id="profile-name"
                      value={profile.name}
                      maxLength={100}
                      disabled={!isEditing}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Email" htmlFor="profile-email" icon={Mail}>
                    <input id="profile-email" value={profile.email} disabled className={inputCls} />
                  </Field>
                  <Field label="Birthday" htmlFor="profile-birthday" icon={Calendar}>
                    <input
                      id="profile-birthday"
                      type="date"
                      value={profile.birthday || ""}
                      max={new Date().toISOString().slice(0, 10)}
                      disabled={!isEditing}
                      onChange={(e) => setProfile({ ...profile, birthday: e.target.value })}
                      className={cn(inputCls, "[color-scheme:dark]")}
                    />
                  </Field>
                  <Field
                    label="Country"
                    htmlFor="profile-country"
                    icon={Globe}
                    hint={countryLocked ? "Country can only be set once." : isEditing ? "Choose carefully, this can only be set once." : undefined}
                  >
                    <Select
                      value={profile.country || ""}
                      onValueChange={(value) => setProfile({ ...profile, country: value })}
                      disabled={!isEditing || countryLocked}
                    >
                      <SelectTrigger id="profile-country" className={cn(inputCls, "w-full justify-between")}>
                        <SelectValue placeholder="Select your country" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-white/10">
                        <div className="p-2">
                          <input
                            value={countryQuery}
                            onChange={(e) => setCountryQuery(e.target.value)}
                            onKeyDown={(e) => e.stopPropagation()}
                            placeholder="Search countries…"
                            className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 text-sm outline-none focus:border-white/25"
                          />
                        </div>
                        <div className="max-h-56 overflow-auto">
                          {countries
                            .filter(
                              (c) =>
                                c.name.toLowerCase().includes(countryQuery.toLowerCase()) ||
                                c.code.toLowerCase().includes(countryQuery.toLowerCase()),
                            )
                            .map((c) => (
                              <SelectItem key={c.code} value={c.code}>
                                {flag(c.code)} {c.name}
                              </SelectItem>
                            ))}
                        </div>
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
              </Card>

              <Card title="Security" description="Change the password you use to sign in.">
                {isEditing ? (
                  <Field
                    label="New password"
                    htmlFor="profile-password"
                    icon={KeyRound}
                    hint="Leave blank to keep your current password. At least 8 characters."
                  >
                    <input
                      id="profile-password"
                      type="password"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className={inputCls}
                    />
                  </Field>
                ) : (
                  <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                    <div className="flex items-center gap-3 text-sm">
                      <KeyRound className="size-4 text-muted-foreground" /> Password
                      <span className="tracking-widest text-muted-foreground">••••••••</span>
                    </div>
                    <button type="button" onClick={() => setIsEditing(true)} className="text-sm font-medium text-muted-foreground hover:text-foreground">
                      Change
                    </button>
                  </div>
                )}
              </Card>
            </div>

            <div className="space-y-6">
              <Card title="Preferences">
                <ul className="-my-2 divide-y divide-white/[0.06]">
                  {PREFERENCE_ITEMS.map((p) => (
                    <li key={p.key} className="flex items-center justify-between gap-4 py-3.5">
                      <div>
                        <Label htmlFor={`pref-${p.key}`} className="text-sm font-medium">
                          {p.label}
                        </Label>
                        <p className="mt-0.5 text-xs text-muted-foreground">{p.description}</p>
                      </div>
                      <Switch id={`pref-${p.key}`} checked={settings[p.key]} onCheckedChange={(c) => updatePreference(p.key, c)} />
                    </li>
                  ))}
                </ul>
              </Card>

              <Card title="Account">
                <p className="mb-4 text-sm text-muted-foreground">Sign out of StreamFlux on this device. Your list stays saved to your account.</p>
                <Button
                  variant="outline"
                  onClick={signOut}
                  className="w-full rounded-xl border-destructive/30 bg-destructive/10 text-destructive-foreground hover:bg-destructive/20"
                >
                  <LogOut className="size-4" /> Sign out
                </Button>
              </Card>
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    </RequireAuth>
  )
}

const inputCls =
  "h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-10 pr-3 text-sm outline-none transition-all focus:border-white/25 focus:bg-white/[0.06] disabled:cursor-default disabled:border-transparent disabled:bg-white/[0.02] disabled:text-foreground/80"

function Card({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/[0.06] bg-card/50 p-6 sm:p-7">
      <div className="mb-5">
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  )
}

function Field({
  label,
  htmlFor,
  icon: Icon,
  hint,
  children,
}: {
  label: string
  htmlFor: string
  icon: React.ComponentType<{ className?: string }>
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor} className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </Label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
        {children}
      </div>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-foreground/80">
      {children}
    </span>
  )
}
