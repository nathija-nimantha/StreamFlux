// Firebase client SDK wrapper (Auth, Firestore, Storage).
//
// The NEXT_PUBLIC_FIREBASE_* web config is public by design: access control is enforced by
// the Firestore and Storage security rules in firestore.rules / storage.rules, which only let
// a signed-in user read and write their own documents and avatar.

import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app"
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword as firebaseUpdatePassword,
  updateProfile,
  type Auth,
  type User,
} from "firebase/auth"
import {
  doc,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Firestore,
  type Timestamp,
} from "firebase/firestore"
import { getDownloadURL, getStorage, ref, uploadBytes, type FirebaseStorage } from "firebase/storage"

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
}

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId)

export const LOCAL_USER_KEY = "streamflux_user"

export interface UserPreferences {
  emailNotification: boolean
  pushNotification: boolean
  autoPlayNextEp: boolean
  hqQuality: boolean
}

export interface UserDocument {
  fullName?: string
  email?: string
  avatar?: string
  country?: string | null
  birthday?: string | null
  preferences?: UserPreferences
  createdAt?: Timestamp
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  emailNotification: true,
  pushNotification: false,
  autoPlayNextEp: true,
  hqQuality: true,
}

let app: FirebaseApp | undefined

function getFirebaseApp(): FirebaseApp {
  if (!isFirebaseConfigured) {
    throw new Error("Sign-in is not available right now. Please try again later.")
  }
  if (!app) app = getApps().length ? getApp() : initializeApp(firebaseConfig)
  return app
}

export function getFirebaseAuth(): Auth {
  return getAuth(getFirebaseApp())
}

export function getDb(): Firestore {
  return getFirestore(getFirebaseApp())
}

function getFirebaseStorage(): FirebaseStorage {
  return getStorage(getFirebaseApp())
}

/** Subscribe to auth state. Calls back with null immediately when Firebase isn't configured. */
export function onAuthChange(callback: (user: User | null) => void): () => void {
  if (!isFirebaseConfigured || typeof window === "undefined") {
    callback(null)
    return () => {}
  }
  return onAuthStateChanged(getFirebaseAuth(), callback)
}

export function getCurrentUser(): User | null {
  if (!isFirebaseConfigured || typeof window === "undefined") return null
  return getFirebaseAuth().currentUser
}

export function loginWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(getFirebaseAuth(), email.trim(), password)
}

export function resetPassword(email: string) {
  return sendPasswordResetEmail(getFirebaseAuth(), email.trim())
}

export async function registerWithEmail(email: string, password: string, displayName?: string) {
  const cred = await createUserWithEmailAndPassword(getFirebaseAuth(), email.trim(), password)
  if (displayName) {
    await updateProfile(cred.user, { displayName }).catch(() => {})
  }
  return cred
}

function userDoc(uid: string) {
  return doc(getDb(), "users", uid)
}

export async function createUserDocument(uid: string, data: { fullName: string; email: string }) {
  await setDoc(userDoc(uid), {
    fullName: data.fullName.trim().slice(0, 100),
    email: data.email.trim(),
    avatar: "",
    country: null,
    birthday: null,
    preferences: DEFAULT_PREFERENCES,
    createdAt: serverTimestamp(),
  })
}

const UPDATABLE_FIELDS = ["fullName", "avatar", "country", "birthday"] as const

export async function updateUserDocument(uid: string, data: Partial<Pick<UserDocument, (typeof UPDATABLE_FIELDS)[number]>>) {
  // Only forward fields users may change; the security rules enforce the same allowlist
  const update: Record<string, unknown> = {}
  for (const key of UPDATABLE_FIELDS) {
    if (key in data) update[key] = data[key] ?? null
  }
  if (typeof update.fullName === "string") update.fullName = update.fullName.trim().slice(0, 100)
  await setDoc(userDoc(uid), update, { merge: true })
}

export async function updateUserPreferences(uid: string, preferences: UserPreferences) {
  await setDoc(userDoc(uid), { preferences }, { merge: true })
}

export function subscribeToUserDocument(
  uid: string,
  onData: (data: UserDocument | null) => void,
  onError?: (err: Error) => void,
): () => void {
  return onSnapshot(
    userDoc(uid),
    (snap) => onData(snap.exists() ? (snap.data() as UserDocument) : null),
    (err) => onError?.(err),
  )
}

export async function uploadProfileImage(uid: string, image: Blob): Promise<string> {
  const avatarRef = ref(getFirebaseStorage(), `avatars/${uid}/avatar.png`)
  await uploadBytes(avatarRef, image, { contentType: image.type || "image/png", cacheControl: "public, max-age=3600" })
  return getDownloadURL(avatarRef)
}

export async function updatePassword(newPassword: string) {
  const user = getFirebaseAuth().currentUser
  if (!user) throw Object.assign(new Error("Not signed in"), { code: "auth/requires-recent-login" })
  if (newPassword.length < 8) throw new Error("Password must be at least 8 characters.")
  await firebaseUpdatePassword(user, newPassword)
}

/** Sign out and remove everything this app cached in the browser for the user. */
export async function signOutAndClear() {
  if (isFirebaseConfigured) await signOut(getFirebaseAuth())
  if (typeof window !== "undefined") {
    for (const key of [LOCAL_USER_KEY, "streamflux_favorites", "streamflux_profile"]) {
      localStorage.removeItem(key)
    }
    window.dispatchEvent(new Event("favorites-changed"))
  }
}
