import { notFound } from 'next/navigation'
import { getAnimeDetails } from '@/lib/anilist-actions'
import { getTmdbAnimeDetails } from '@/lib/anime-catalog'
import { parseAnimeSlug } from '@/lib/anime-ref'
import { MainNav } from '@/components/main-nav'
import { RequireAuth } from '@/components/require-auth'
import { AnimeDetailClient } from '@/components/anime-detail-client'

export default async function AnimeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  // "21" is an AniList id; "tv-123" / "movie-123" is a TMDB anime that AniList doesn't have
  const ref = parseAnimeSlug(id)
  if (!ref) notFound()
  const anime = ref.source === 'anilist' ? await getAnimeDetails(ref.id) : await getTmdbAnimeDetails(ref.kind, ref.id)
  if (!anime) notFound()
  return (
    <RequireAuth>
      <div className="min-h-screen bg-background">
        <MainNav />
        <AnimeDetailClient anime={anime} />
      </div>
    </RequireAuth>
  )
}
