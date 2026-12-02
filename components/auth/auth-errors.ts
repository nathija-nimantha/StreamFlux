// Maps Firebase Auth error codes to user-facing messages.
// Raw Firebase messages expose internal details (project config, error codes)
// and some codes reveal whether an account exists, so never show them directly.
const MESSAGES: Record<string, string> = {
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/missing-password": "Please enter your password.",
  "auth/weak-password": "Password must be at least 8 characters.",
  "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
  "auth/network-request-failed": "Network error. Check your connection and try again.",
  "auth/user-disabled": "This account has been disabled.",
}

const SIGN_IN_FALLBACK = "Invalid email or password."
const SIGN_UP_FALLBACK = "Could not create the account. Please check your details and try again."

export function authErrorMessage(err: unknown, mode: "signin" | "signup"): string {
  const code = typeof err === "object" && err && "code" in err ? String((err as { code: unknown }).code) : ""
  return MESSAGES[code] ?? (mode === "signin" ? SIGN_IN_FALLBACK : SIGN_UP_FALLBACK)
}
