import type React from "react"
import type { Metadata, Viewport } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Instrument_Serif } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import "./globals.css"
import { Toaster } from "@/components/ui/toaster"

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://streamflux-dusky.vercel.app"),
  title: {
    default: "StreamFlux — Movies & anime, beautifully discovered",
    template: "%s · StreamFlux",
  },
  description:
    "Discover trending movies and anime, watch trailers, and keep a synced watchlist. Powered by TMDB and AniList.",
  openGraph: {
    title: "StreamFlux — Movies & anime, beautifully discovered",
    description: "Trending movies and anime, trailers and a synced watchlist in one cinematic app.",
    siteName: "StreamFlux",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
}

export const viewport: Viewport = {
  themeColor: "#0b0c12",
  colorScheme: "dark",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`dark ${GeistSans.variable} ${GeistMono.variable} ${instrumentSerif.variable}`}>
      <body className="font-sans min-h-dvh">
        <Suspense fallback={null}>{children}</Suspense>
        <Toaster />
        <Analytics />
      </body>
    </html>
  )
}
